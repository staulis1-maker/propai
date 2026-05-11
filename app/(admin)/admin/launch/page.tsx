"use client"

import { useEffect, useState } from "react"

interface HealthChecks {
  supabase_url:       boolean
  supabase_anon:      boolean
  supabase_service:   boolean
  anthropic:          boolean
  super_admin_emails: boolean
}

interface HealthResponse {
  status:    "ok" | "degraded"
  env:       string
  checks:    HealthChecks
  missing?:  string[]
  timestamp: string
}

// ─── Checklist data ──────────────────────────────────────────────────────────

type CheckStatus = "ok" | "warn" | "manual" | "unknown"

interface CheckItem {
  label:     string
  detail?:   string
  status:    CheckStatus
  link?:     string
}

interface CheckGroup {
  title: string
  items: CheckItem[]
}

function buildChecklist(health: HealthResponse | null): CheckGroup[] {
  const ch = health?.checks

  const envOk = (key: keyof HealthChecks) =>
    ch ? (ch[key] ? "ok" : "warn") as CheckStatus : "unknown" as CheckStatus

  return [
    {
      title: "Variables de entorno",
      items: [
        { label: "NEXT_PUBLIC_SUPABASE_URL",    status: envOk("supabase_url"),       detail: "URL del proyecto Supabase" },
        { label: "NEXT_PUBLIC_SUPABASE_ANON_KEY", status: envOk("supabase_anon"),    detail: "Clave pública de Supabase" },
        { label: "SUPABASE_SERVICE_ROLE_KEY",   status: envOk("supabase_service"),   detail: "Clave de servicio (server-only)" },
        { label: "ANTHROPIC_API_KEY",           status: envOk("anthropic"),          detail: "Claude API key para Alma AI" },
        { label: "SUPER_ADMIN_EMAILS",          status: envOk("super_admin_emails"), detail: "Emails con acceso al panel /admin" },
      ],
    },
    {
      title: "Base de datos Supabase",
      items: [
        { label: "Schema principal aplicado",                status: "manual", detail: "supabase-schema.sql" },
        { label: "Schema workspaces aplicado",               status: "manual", detail: "supabase-workspaces-schema.sql" },
        { label: "Schema admin aplicado",                    status: "manual", detail: "supabase-admin-schema.sql" },
        { label: "Schema billing aplicado",                  status: "manual", detail: "supabase-billing-schema.sql" },
        { label: "Production hardening aplicado",            status: "manual", detail: "supabase-production-hardening.sql" },
        { label: "RLS habilitado en todas las tablas",       status: "manual", detail: "Verificar en Supabase → Database → Tables" },
        { label: "Auth email/password habilitado",           status: "manual", detail: "Supabase → Auth → Providers → Email" },
        { label: "Email templates configurados (español)",   status: "manual", detail: "Supabase → Auth → Email Templates" },
        { label: "Redirect URL configurado en Supabase",     status: "manual", detail: `https://tu-dominio.com/auth/callback` },
      ],
    },
    {
      title: "Vercel deployment",
      items: [
        { label: "Variables de entorno en Vercel",           status: "manual", detail: "Vercel → Settings → Environment Variables" },
        { label: "Dominio personalizado conectado",          status: "manual", detail: "Vercel → Domains" },
        { label: "NEXT_PUBLIC_APP_URL apunta a dominio real",status: "manual", detail: "No debe ser localhost" },
        { label: "Branch 'main' conectado a Vercel",         status: "manual", detail: "Auto-deploy en push a main" },
        { label: "Build exitoso (npm run build)",            status: "manual", detail: "Sin errores TypeScript ni ESLint" },
      ],
    },
    {
      title: "Seguridad",
      items: [
        { label: ".env.local no commiteado a git",           status: "manual", detail: "Verificar .gitignore incluye .env.local" },
        { label: "SUPER_ADMIN_EMAILS es email de producción",status: "manual", detail: "No usar dev@, admin@localhost, etc." },
        { label: "HTTPS forzado (Vercel lo hace automático)", status: "ok",     detail: "Vercel aplica HTTPS por defecto" },
        { label: "Seed endpoint deshabilitado en prod",       status: "manual", detail: "SEED_SECRET no debe estar en env de prod" },
      ],
    },
    {
      title: "QA funcional — beta launch",
      items: [
        { label: "Flujo signup → email confirmación → dashboard",  status: "manual" },
        { label: "Login con Google OAuth funciona",                status: "manual" },
        { label: "Password reset → email → update-password",       status: "manual" },
        { label: "Crear workspace funciona",                       status: "manual" },
        { label: "Generar ficha con Alma AI (< 30 segundos)",      status: "manual" },
        { label: "Crear lead en CRM",                              status: "manual" },
        { label: "Crear cita en calendario",                       status: "manual" },
        { label: "Demo workspace seeded (POST /api/seed)",         status: "manual", detail: "Para demos e inversores" },
        { label: "Mobile UX verificada en iPhone/Android",         status: "manual" },
        { label: "Admin panel accesible para super admin",         status: "manual" },
      ],
    },
  ]
}

// ─── Status badge ────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: CheckStatus }) {
  const CONFIG = {
    ok:      { label: "OK",      bg: "rgba(34,197,94,0.1)",  color: "#22c55e",  border: "rgba(34,197,94,0.2)" },
    warn:    { label: "FALTA",   bg: "rgba(239,68,68,0.1)",  color: "#ef4444",  border: "rgba(239,68,68,0.2)" },
    manual:  { label: "MANUAL",  bg: "rgba(184,149,106,0.1)",color: "#B8956A",  border: "rgba(184,149,106,0.2)" },
    unknown: { label: "—",       bg: "rgba(255,255,255,0.04)",color: "#3E3A35", border: "rgba(255,255,255,0.06)" },
  }
  const c = CONFIG[status]
  return (
    <span
      className="text-[9px] px-1.5 py-0.5 rounded uppercase tracking-widest font-semibold"
      style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}
    >
      {c.label}
    </span>
  )
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function AdminLaunchPage() {
  const [health,  setHealth]  = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setHealth(d))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const groups = buildChecklist(health)

  const totalEnvChecks = 5
  const passedEnvChecks = health
    ? Object.values(health.checks).filter(Boolean).length
    : 0
  const envScore = Math.round((passedEnvChecks / totalEnvChecks) * 100)

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold mb-0.5" style={{ color: "#EAE3D9" }}>Launch Readiness</h1>
          <p className="text-xs" style={{ color: "#625C55" }}>
            Checklist de producción para beta privada
          </p>
        </div>
        <button
          onClick={() => {
            setLoading(true)
            fetch("/api/health").then(r => r.json()).then(setHealth).catch(() => {}).finally(() => setLoading(false))
          }}
          className="text-xs px-3 py-1.5 rounded-lg"
          style={{ background: "rgba(184,149,106,0.1)", color: "#B8956A" }}
        >
          {loading ? "Verificando…" : "Verificar ahora"}
        </button>
      </div>

      {/* Env health summary */}
      {health && (
        <div
          className="rounded-xl p-4 mb-6 flex items-center gap-4"
          style={{
            background: envScore === 100 ? "rgba(34,197,94,0.06)" : "rgba(239,68,68,0.06)",
            border:     `1px solid ${envScore === 100 ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)"}`,
          }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: envScore === 100 ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
              color:      envScore === 100 ? "#22c55e" : "#ef4444",
            }}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              {envScore === 100
                ? <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                : <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />}
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: "#EAE3D9" }}>
              {envScore === 100
                ? "Variables de entorno completas — listo para deploy"
                : `Faltan ${totalEnvChecks - passedEnvChecks} de ${totalEnvChecks} variables de entorno`}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "#625C55" }}>
              Entorno: {health.env} · Verificado: {new Date(health.timestamp).toLocaleTimeString("es-CL")}
            </p>
          </div>
        </div>
      )}

      {/* Checklist groups */}
      <div className="space-y-6">
        {groups.map((group) => (
          <div key={group.title}>
            <h2 className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "#3E3A35", letterSpacing: "0.14em" }}>
              {group.title}
            </h2>
            <div className="space-y-1.5">
              {group.items.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl px-4 py-3 flex items-center gap-3"
                  style={{ background: "rgba(255,248,230,0.03)", border: "1px solid rgba(255,248,230,0.06)" }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium" style={{ color: "#EAE3D9" }}>{item.label}</p>
                    {item.detail && (
                      <p className="text-[10px] mt-0.5" style={{ color: "#3E3A35" }}>{item.detail}</p>
                    )}
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-8 flex items-center gap-4 flex-wrap">
        <p className="text-[10px] uppercase tracking-widest mr-2" style={{ color: "#3E3A35" }}>Leyenda:</p>
        {[
          { status: "ok" as CheckStatus,     label: "Verificado automáticamente" },
          { status: "warn" as CheckStatus,   label: "Falta configurar" },
          { status: "manual" as CheckStatus, label: "Verificación manual requerida" },
        ].map((l) => (
          <div key={l.status} className="flex items-center gap-1.5">
            <StatusBadge status={l.status} />
            <span className="text-[10px]" style={{ color: "#3E3A35" }}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
