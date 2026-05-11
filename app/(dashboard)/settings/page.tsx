import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getOrCreateSubscription } from "@/services/subscriptions"
import { Badge } from "@/components/ui/Badge"
import { PLANS } from "@/types/subscription"
import type { UserSubscription } from "@/types/subscription"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

const MOCK_SUB: UserSubscription = {
  id: "mock", userId: "dev", plan: "starter", status: "active",
  monthlyLimit: 10, usedThisMonth: 0,
  currentPeriodStart: new Date().toISOString(),
  currentPeriodEnd: new Date(Date.now() + 30 * 86400000).toISOString(),
  createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
}

/* ─── Sub-components ─────────────────────────────────────────── */

function SettingRow({ label, description, children }: {
  label: string; description?: string; children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-4 last:border-0"
      style={{ borderBottom: "1px solid var(--border)" }}>
      <div className="min-w-0">
        <p className="text-sm" style={{ color: "var(--text-1)" }}>{label}</p>
        {description && <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)", background: "var(--surface)" }}>
      <div className="px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
        <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--text-3)", letterSpacing: "0.15em" }}>
          {title}
        </p>
      </div>
      <div className="px-5">{children}</div>
    </div>
  )
}

/* ─── Page ───────────────────────────────────────────────────── */

export default async function SettingsPage() {
  let subscription: UserSubscription = MOCK_SUB
  let userEmail = "dev@propai.cl"
  let authProvider = "Google"

  if (SUPABASE_CONFIGURED) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      userEmail = user.email ?? userEmail
      authProvider = user.app_metadata?.provider === "google" ? "Google" : "Email"
      subscription = await getOrCreateSubscription(supabase, user.id)
    }
  }

  const plan = PLANS[subscription.plan]
  const pct = Math.min(100, (subscription.usedThisMonth / subscription.monthlyLimit) * 100)
  const remaining = subscription.monthlyLimit - subscription.usedThisMonth
  const resetDate = new Date(subscription.currentPeriodEnd).toLocaleDateString("es-CL", {
    day: "numeric", month: "long",
  })

  return (
    <div className="max-w-2xl mx-auto px-8 py-10">

      <div className="mb-8">
        <p className="text-[10px] uppercase tracking-widest font-medium mb-1" style={{ color: "var(--text-3)", letterSpacing: "0.15em" }}>
          Cuenta
        </p>
        <h2 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
          Configuración
        </h2>
      </div>

      <div className="space-y-4">

        {/* ── Plan ─────────────────────────────────────────────── */}
        <SectionCard title="Plan y uso">
          <SettingRow label="Plan actual" description={`${plan.displayName} — ${plan.monthlyLimit} fichas por mes`}>
            <div className="flex items-center gap-3">
              <Badge variant="gold">{plan.displayName}</Badge>
              {subscription.plan === "starter" && (
                <Link href="#upgrade" className="text-xs transition-colors" style={{ color: "var(--gold)" }}>
                  Actualizar →
                </Link>
              )}
            </div>
          </SettingRow>

          <SettingRow
            label="Uso este mes"
            description={`Se reinicia el ${resetDate}`}
          >
            <div className="flex items-center gap-3">
              <div className="w-24 h-1.5 rounded-full" style={{ background: "var(--border-2)" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${pct}%`,
                    background: pct >= 90 ? "#ef4444" : "var(--gold)",
                    boxShadow: pct >= 90 ? "none" : "0 0 6px rgba(201,169,110,0.4)",
                  }}
                />
              </div>
              <span className="text-sm font-medium tabular-nums" style={{ color: "var(--text-1)" }}>
                {subscription.usedThisMonth}
                <span style={{ color: "var(--text-3)" }}>/{subscription.monthlyLimit}</span>
              </span>
            </div>
          </SettingRow>

          <SettingRow label="Créditos restantes" description="Este período de facturación">
            <span
              className="text-sm font-semibold tabular-nums"
              style={{ color: remaining === 0 ? "#ef4444" : "var(--text-1)" }}
            >
              {remaining}
            </span>
          </SettingRow>
        </SectionCard>

        {/* ── Upgrade CTA ─────────────────────────────────────── */}
        {subscription.plan === "starter" && (
          <div
            id="upgrade"
            className="rounded-xl p-6"
            style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}
          >
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-1)" }}>
                  Pasa a Pro y genera sin límites
                </p>
                <p className="text-xs leading-relaxed mb-3" style={{ color: "var(--text-3)" }}>
                  100 fichas al mes, export PDF y soporte prioritario.
                </p>
                <ul className="space-y-1.5">
                  {PLANS.pro.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs" style={{ color: "var(--text-2)" }}>
                      <svg className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--gold)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-2xl font-bold mb-0.5" style={{ color: "var(--gold)" }}>
                  $19.990
                </p>
                <p className="text-xs mb-4" style={{ color: "var(--text-3)" }}>CLP / mes</p>
                <button
                  className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg text-sm font-semibold transition-colors cursor-not-allowed"
                  style={{ background: "var(--gold)", color: "#0a0a09", opacity: 0.7 }}
                  disabled
                  title="Próximamente"
                >
                  Próximamente
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Cuenta ──────────────────────────────────────────── */}
        <SectionCard title="Cuenta">
          <SettingRow label="Email">
            <span className="text-xs" style={{ color: "var(--text-2)" }}>{userEmail}</span>
          </SettingRow>
          <SettingRow label="Proveedor de autenticación">
            <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-2)" }}>
              {authProvider === "Google" && (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              )}
              {authProvider}
            </div>
          </SettingRow>
          <SettingRow label="Zona horaria">
            <span className="text-xs" style={{ color: "var(--text-3)" }}>America/Santiago</span>
          </SettingRow>
        </SectionCard>

        {/* ── Próximamente ─────────────────────────────────────── */}
        <SectionCard title="Próximamente">
          <SettingRow label="Facturación" description="Historial de pagos y facturas">
            <Badge>Próximamente</Badge>
          </SettingRow>
          <SettingRow label="API Access" description="Accede a PropAI desde tu propio sistema">
            <Badge>Próximamente</Badge>
          </SettingRow>
          <SettingRow label="Integraciones" description="Portal Inmobiliario, Yapo, Portal Terra">
            <Badge>Próximamente</Badge>
          </SettingRow>
        </SectionCard>

      </div>
    </div>
  )
}
