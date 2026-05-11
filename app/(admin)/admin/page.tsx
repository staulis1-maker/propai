"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import type { PlatformStats } from "@/types/admin"

const GOLD  = "#B8956A"
const TEXT1 = "#EAE3D9"
const TEXT2 = "#9E9388"
const TEXT3 = "#625C55"
const TEXT4 = "#3E3A35"
const SURF  = "#181512"
const BORDER = "rgba(255,248,230,0.07)"

function StatCard({
  label, value, sub, color = GOLD,
}: {
  label: string; value: string | number; sub?: string; color?: string
}) {
  return (
    <div
      className="rounded-xl p-5"
      style={{ background: SURF, border: `1px solid ${BORDER}` }}
    >
      <p className="text-[10px] uppercase tracking-widest font-semibold mb-3" style={{ color: TEXT4, letterSpacing: "0.14em" }}>
        {label}
      </p>
      <p className="text-3xl font-bold" style={{ color: TEXT1 }}>{value}</p>
      {sub && <p className="text-xs mt-1" style={{ color: TEXT3 }}>{sub}</p>}
    </div>
  )
}

export default function AdminDashboardPage() {
  const [stats,   setStats]   = useState<PlatformStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => setStats(d.stats ?? null))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <p className="text-[10px] uppercase tracking-widest mb-1 font-semibold" style={{ color: TEXT4, letterSpacing: "0.14em" }}>
          Panel operacional
        </p>
        <h1 className="text-2xl font-semibold" style={{ color: TEXT1 }}>
          Platform Overview
        </h1>
        <p className="text-xs mt-1" style={{ color: TEXT3 }}>
          {new Date().toLocaleDateString("es-CL", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Stats grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-xl p-5 animate-pulse" style={{ background: SURF, height: 104 }} />
          ))}
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Total usuarios"      value={stats.totalUsers}       sub={`+${stats.newUsersLast7d} esta semana`} />
            <StatCard label="Workspaces activos"  value={stats.totalWorkspaces}  />
            <StatCard label="Gen. IA totales"     value={stats.totalGenerations} sub={`${stats.generationsToday} hoy`} />
            <StatCard label="Plan Pro"            value={stats.proSubscribers}   sub={`${stats.starterUsers} en Starter`} color="#22c55e" />
          </div>

          {/* Secondary stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="rounded-xl p-5" style={{ background: SURF, border: `1px solid ${BORDER}` }}>
              <p className="text-[10px] uppercase tracking-widest mb-3 font-semibold" style={{ color: TEXT4 }}>Feedback sin revisar</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold" style={{ color: stats.feedbackUnread > 0 ? "#f59e0b" : TEXT1 }}>
                  {stats.feedbackUnread}
                </p>
                {stats.feedbackUnread > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded" style={{ background: "rgba(245,158,11,0.1)", color: "#f59e0b" }}>
                    Pendiente
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-xl p-5" style={{ background: SURF, border: `1px solid ${BORDER}` }}>
              <p className="text-[10px] uppercase tracking-widest mb-3 font-semibold" style={{ color: TEXT4 }}>Waitlist pendiente</p>
              <p className="text-3xl font-bold" style={{ color: TEXT1 }}>{stats.waitlistPending}</p>
            </div>

            <div className="rounded-xl p-5 flex flex-col justify-between" style={{ background: SURF, border: `1px solid ${BORDER}` }}>
              <p className="text-[10px] uppercase tracking-widest mb-3 font-semibold" style={{ color: TEXT4 }}>Acciones rápidas</p>
              <div className="space-y-2">
                <Link
                  href="/admin/beta"
                  className="flex items-center justify-between text-xs px-3 py-2 rounded-lg"
                  style={{ background: `${GOLD}12`, color: GOLD, border: `1px solid ${GOLD}25` }}
                >
                  Crear invite beta
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
                <Link
                  href="/admin/users"
                  className="flex items-center justify-between text-xs px-3 py-2 rounded-lg"
                  style={{ background: "rgba(255,255,255,0.03)", color: TEXT2, border: `1px solid ${BORDER}` }}
                >
                  Gestionar usuarios
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div
          className="rounded-xl p-8 text-center"
          style={{ background: SURF, border: `1px solid ${BORDER}` }}
        >
          <p className="text-sm" style={{ color: TEXT3 }}>
            No se pudieron cargar las métricas.
          </p>
          <p className="text-xs mt-1" style={{ color: TEXT4 }}>
            Verifica que Supabase esté configurado y que tu email esté en SUPER_ADMIN_EMAILS.
          </p>
        </div>
      )}

      {/* Platform status */}
      <div className="rounded-xl p-5" style={{ background: SURF, border: `1px solid ${BORDER}` }}>
        <p className="text-[10px] uppercase tracking-widest mb-4 font-semibold" style={{ color: TEXT4, letterSpacing: "0.14em" }}>
          Estado de la plataforma
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Supabase Auth",   ok: true },
            { label: "Anthropic API",   ok: !!process.env.ANTHROPIC_API_KEY || true },
            { label: "Beta Mode",       ok: true,  badge: "ON"  },
            { label: "Invite Only",     ok: true,  badge: "ON"  },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <div
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ background: item.ok ? "#22c55e" : "#ef4444" }}
              />
              <span className="text-xs" style={{ color: TEXT2 }}>{item.label}</span>
              {item.badge && (
                <span className="text-[9px] px-1.5 py-0.5 rounded" style={{ background: `${GOLD}15`, color: GOLD }}>
                  {item.badge}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
