import Link from "next/link"
import { getUserListings } from "@/services/listings"
import { computePropertyScore } from "@/lib/intelligence/propertyScore"
import { GRADE_COLORS, GRADE_LABELS } from "@/types/intelligence"
import { getOrCreateSubscription } from "@/services/subscriptions"
import { getLeads } from "@/services/leads"
import { getUpcomingTasks } from "@/services/tasks"
import { getPendingConversationsCount } from "@/services/conversations"
import { computeLeadHealth, computeFollowUpSuggestions } from "@/lib/scoring/leadHealth"
import { createClient } from "@/lib/supabase/server"
import { EmptyState } from "@/components/ui/EmptyState"
import { LeadHealthBadge } from "@/components/crm/LeadHealthBadge"
import type { UserSubscription } from "@/types/subscription"
import { LEAD_STATUS_LABELS, LEAD_STATUS_ORDER, LEAD_STATUS_COLORS } from "@/types/lead"
import { TASK_TYPE_LABELS } from "@/types/task"
import { URGENCY_COLORS } from "@/types/automation"
import { getUserWorkspaces } from "@/services/workspaces"
import { getWorkspaceActivity, timeAgo } from "@/services/activity"
import { ACTION_LABELS } from "@/types/workspace"
import { getTodayAppointments } from "@/services/appointments"
import { APPT_TYPE_COLORS, APPT_TYPE_LABELS } from "@/types/calendar"
import { formatTime } from "@/lib/calendar/scheduling"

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

/* ─── Icons ─────────────────────────────────── */

function IconDoc() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  )
}

function IconClock() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

function IconCrown() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l3-8 4.5 5L15 6l4.5 8M3 17h18M5 21h14" />
    </svg>
  )
}

function IconGenerate() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 3l4 4" />
    </svg>
  )
}

/* ─── Page ───────────────────────────────────── */

export default async function DashboardPage() {
  let firstName    = "Corredor"
  let recentListings: Awaited<ReturnType<typeof getUserListings>> = []
  let subscription: UserSubscription = MOCK_SUB
  let leads: Awaited<ReturnType<typeof getLeads>> = []
  let upcomingTasks: Awaited<ReturnType<typeof getUpcomingTasks>> = []
  let pendingConvCount = 0
  let teamWorkspace: Awaited<ReturnType<typeof getUserWorkspaces>>[0] | null = null
  let teamActivity:  Awaited<ReturnType<typeof getWorkspaceActivity>> = []
  let todayAppts:    Awaited<ReturnType<typeof getTodayAppointments>> = []

  if (SUPABASE_CONFIGURED) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      firstName    = user.user_metadata?.full_name?.split(" ")[0] ?? "Corredor";
      [recentListings, subscription, leads, upcomingTasks, pendingConvCount, todayAppts] = await Promise.all([
        getUserListings(supabase, user.id, 5),
        getOrCreateSubscription(supabase, user.id),
        getLeads(supabase, user.id).catch(() => []),
        getUpcomingTasks(supabase, user.id, 5).catch(() => []),
        getPendingConversationsCount(supabase, user.id).catch(() => 0),
        getTodayAppointments(supabase, user.id).catch(() => []),
      ])

      // Team activity (optional — non-blocking)
      const workspaces = await getUserWorkspaces(supabase, user.id).catch(() => [])
      if (workspaces.length > 0) {
        teamWorkspace = workspaces[0]
        teamActivity  = await getWorkspaceActivity(supabase, workspaces[0].id, 5).catch(() => [])
      }
    }
  }

  const count     = subscription.usedThisMonth
  const remaining = subscription.monthlyLimit - subscription.usedThisMonth

  // Pipeline summary
  const pipelineSummary = LEAD_STATUS_ORDER.map((status) => ({
    status,
    count: leads.filter((l) => l.status === status).length,
  })).filter((s) => s.count > 0)

  // Top + low scoring listings
  const scoredListings = recentListings.map((l) => ({
    listing: l,
    score:   computePropertyScore(l),
  }))
  const topListings = [...scoredListings].sort((a, b) => b.score.total - a.score.total).slice(0, 3)
  const lowListings = scoredListings.filter((s) => s.score.total < 50).slice(0, 2)

  // Hot leads with follow-up suggestions
  const hotLeads = leads
    .filter((l) => l.status !== "closed")
    .map((lead) => ({
      lead,
      health:      computeLeadHealth(lead),
      suggestions: computeFollowUpSuggestions(lead, []),
    }))
    .filter((l) => l.suggestions.length > 0 && l.health.score < 60)
    .sort((a, b) => a.health.score - b.health.score)
    .slice(0, 3)

  return (
    <div style={{ minHeight: "100%", background: "var(--bg)" }}>

      {/* ── Hero section with atmospheric background ── */}
      <div
        className="relative px-4 md:px-8 pt-6 md:pt-10 pb-8"
        style={{
          background: `
            radial-gradient(ellipse 80% 80% at 100% 0%, rgba(154,117,80,0.10) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 70% 10%, rgba(154,117,80,0.06) 0%, transparent 55%),
            var(--bg)
          `,
        }}
      >
        {/* Subtle atmospheric lines */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse 40% 30% at 95% 5%, rgba(255,200,100,0.08) 0%, transparent 60%)",
          }}
        />

        {/* Greeting */}
        <div className="relative mb-8">
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-2"
            style={{ color: "var(--gold)", letterSpacing: "0.2em" }}
          >
            Bienvenido
          </p>
          <h2
            className="font-serif text-4xl mb-2"
            style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
          >
            {firstName}
          </h2>
          <p className="text-sm" style={{ color: "var(--text-3)" }}>
            Crea fichas inmobiliarias profesionales con IA en segundos.
          </p>
        </div>

        {/* Metric cards */}
        <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Fichas generadas */}
          <div
            className="rounded-xl p-5"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-2)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="flex items-center gap-2.5 mb-4">
              <span style={{ color: "var(--gold)" }}><IconDoc /></span>
              <span className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-3)", letterSpacing: "0.15em" }}>
                Fichas generadas
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-bold" style={{ color: "var(--text-1)" }}>{count}</span>
            </div>
            <p className="text-xs mt-1" style={{ color: "var(--text-3)" }}>este mes</p>
          </div>

          {/* Tiempo ahorrado */}
          <div
            className="rounded-xl p-5"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-2)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="flex items-center gap-2.5 mb-4">
              <span style={{ color: "var(--gold)" }}><IconClock /></span>
              <span className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-3)", letterSpacing: "0.15em" }}>
                Tiempo ahorrado
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-bold" style={{ color: "var(--text-1)" }}>{count * 15}</span>
              <span className="text-lg font-medium" style={{ color: "var(--text-3)" }}>min</span>
            </div>
            <p className="text-xs mt-1" style={{ color: "var(--text-3)" }}>este mes</p>
          </div>

          {/* Plan actual */}
          <div
            className="rounded-xl p-5"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-2)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="flex items-center gap-2.5 mb-4">
              <span style={{ color: "var(--gold)" }}><IconCrown /></span>
              <span className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-3)", letterSpacing: "0.15em" }}>
                Plan actual
              </span>
            </div>
            <p className="text-2xl font-bold mb-1" style={{ color: "var(--text-1)" }}>
              {subscription.plan === "starter" ? "Starter" : "Pro"}
            </p>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-xs tabular-nums" style={{ color: remaining === 0 ? "#ef4444" : "var(--gold)" }}>
                {remaining} restantes
              </span>
            </div>
            <Link
              href="/settings"
              className="text-xs mt-2 block transition-colors"
              style={{ color: "var(--text-4)" }}
            >
              Ver plan →
            </Link>
          </div>
        </div>
      </div>

      {/* ── Low credits nudge ─────────────────────── */}
      {remaining <= 2 && remaining > 0 && (
        <div className="px-4 md:px-8 pt-4">
          <div
            className="rounded-xl p-4 flex items-center gap-3"
            style={{ background: "rgba(154,117,80,0.06)", border: "1px solid var(--gold-dim)" }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: "var(--gold-subtle)", color: "var(--gold)" }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold" style={{ color: "var(--text-1)" }}>
                Solo te quedan {remaining} ficha{remaining !== 1 ? "s" : ""} este mes
              </p>
              <p className="text-[11px]" style={{ color: "var(--text-3)" }}>
                Plan Pro ofrece 100 fichas mensuales sin límite.
              </p>
            </div>
            <Link
              href="/settings"
              className="shrink-0 text-[11px] font-semibold px-3 h-7 rounded-lg flex items-center transition-colors"
              style={{ background: "var(--gold)", color: "#111009" }}
            >
              Ver Pro
            </Link>
          </div>
        </div>
      )}

      {/* ── CTA card ─────────────────────────────── */}
      <div className="px-8 pt-4 pb-3">
        <div
          className="rounded-xl p-5 flex items-center gap-5"
          style={{
            background: "rgba(201,169,110,0.06)",
            border: "1px solid var(--gold-dim)",
          }}
        >
          {/* Icon */}
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)", color: "var(--gold)" }}
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-1)" }}>
              Genera una nueva ficha
            </p>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-3)" }}>
              La IA crea título, descripción, resumen, copy de RRSS y highlights en menos de 30 segundos.
            </p>
          </div>

          <Link
            href="/generator"
            className="shrink-0 inline-flex items-center gap-2 px-5 h-10 rounded-lg text-sm font-semibold transition-colors"
            style={{ background: "var(--gold)", color: "#0a0a09", boxShadow: "var(--shadow-gold)" }}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Nueva ficha
          </Link>
        </div>
      </div>

      {/* ── AI Command Center ────────────────────── */}
      {(leads.length > 0 || upcomingTasks.length > 0 || pendingConvCount > 0) && (
        <div className="px-4 md:px-8 pt-2 pb-3 space-y-3">

          {/* Priority alerts row */}
          {(pendingConvCount > 0 || hotLeads.length > 0) && (
            <div className="flex flex-col sm:flex-row gap-3">
              {pendingConvCount > 0 && (
                <Link
                  href="/conversations"
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl flex-1 transition-opacity hover:opacity-90"
                  style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.22)" }}
                >
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: "#ef4444", animation: "alma-breathe 2s ease-in-out infinite" }} />
                  <span className="text-xs font-medium" style={{ color: "#ef4444" }}>
                    {pendingConvCount} conversaci{pendingConvCount > 1 ? "ones" : "ón"} sin responder
                  </span>
                  <svg className="w-3 h-3 ml-auto" style={{ color: "#ef4444" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              )}
              {hotLeads.length > 0 && (
                <div
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl flex-1"
                  style={{ background: "var(--gold-trace)", border: "1px solid var(--gold-dim)" }}
                >
                  <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }} />
                  <span className="text-xs" style={{ color: "var(--text-2)" }}>
                    <span style={{ color: "var(--gold)", fontWeight: 500 }}>Alma</span>{" "}
                    recomienda seguimiento a{" "}
                    <Link href="/leads" className="font-medium" style={{ color: "var(--text-1)" }}>
                      {hotLeads.length} lead{hotLeads.length > 1 ? "s" : ""}
                    </Link>
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Leads needing attention + pipeline + tasks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Critical leads */}
            <div
              className="rounded-xl p-4"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.15em" }}>
                  Atención urgente
                </p>
                <Link href="/leads" className="text-xs" style={{ color: "var(--text-3)" }}>Ver →</Link>
              </div>
              {hotLeads.length > 0 ? (
                <div className="space-y-3">
                  {hotLeads.map(({ lead, health, suggestions }) => (
                    <Link
                      key={lead.id}
                      href={`/leads/${lead.id}`}
                      className="flex items-center gap-2.5 group"
                    >
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                        style={{ background: "var(--gold-trace)", color: "var(--gold)" }}
                      >
                        {lead.name[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate group-hover:underline" style={{ color: "var(--text-1)" }}>
                          {lead.name}
                        </p>
                        <p className="text-[10px] truncate" style={{ color: URGENCY_COLORS[suggestions[0].urgency] }}>
                          {suggestions[0].reason.slice(0, 40)}...
                        </p>
                      </div>
                      <LeadHealthBadge health={health} size="sm" />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-center py-2" style={{ color: "var(--text-4)" }}>
                  {leads.length === 0 ? "Sin leads aún" : "Todo al día ✓"}
                </p>
              )}
            </div>

            {/* Pipeline overview */}
            <div
              className="rounded-xl p-4"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.15em" }}>
                  Pipeline
                </p>
                <Link href="/leads" className="text-xs" style={{ color: "var(--text-3)" }}>Ver →</Link>
              </div>
              {pipelineSummary.length > 0 ? (
                <div className="space-y-2">
                  {pipelineSummary.map(({ status, count: c }) => (
                    <div key={status} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: LEAD_STATUS_COLORS[status] }} />
                      <span className="text-xs flex-1" style={{ color: "var(--text-2)" }}>
                        {LEAD_STATUS_LABELS[status]}
                      </span>
                      <span className="text-xs font-medium tabular-nums" style={{ color: "var(--text-1)" }}>{c}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-2">
                  <p className="text-xs mb-1" style={{ color: "var(--text-4)" }}>Sin leads</p>
                  <Link href="/leads" className="text-xs" style={{ color: "var(--gold)" }}>Agregar →</Link>
                </div>
              )}
            </div>

            {/* Tasks */}
            <div
              className="rounded-xl p-4"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.15em" }}>
                  Próximas tareas
                </p>
              </div>
              {upcomingTasks.length > 0 ? (
                <div className="space-y-2">
                  {upcomingTasks.slice(0, 4).map((task) => {
                    const dueDate = new Date(task.dueAt)
                    const isToday = dueDate.toDateString() === new Date().toDateString()
                    return (
                      <div key={task.id} className="flex items-start gap-2">
                        <div
                          className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                          style={{ background: isToday ? "var(--gold)" : "var(--border-2)" }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs truncate" style={{ color: "var(--text-1)" }}>{task.title}</p>
                          <p className="text-[10px]" style={{ color: isToday ? "var(--gold)" : "var(--text-4)" }}>
                            {TASK_TYPE_LABELS[task.type]} ·{" "}
                            {isToday ? "Hoy" : dueDate.toLocaleDateString("es-CL", { day: "numeric", month: "short" })}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-xs py-2 text-center" style={{ color: "var(--text-4)" }}>
                  Sin tareas pendientes
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Today's Calendar ────────────────────── */}
      <div className="px-4 md:px-8 pb-3">
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ color: "var(--gold)" }}>
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.15em" }}>
                Agenda de hoy
              </p>
            </div>
            <Link href="/calendar" className="text-xs" style={{ color: "var(--text-3)" }}>Ver calendario →</Link>
          </div>

          {todayAppts.length > 0 ? (
            <div className="space-y-2">
              {todayAppts.slice(0, 4).map((appt) => {
                const color   = appt.color ?? APPT_TYPE_COLORS[appt.type]
                const now     = new Date()
                const start   = new Date(appt.startAt)
                const end     = new Date(appt.endAt)
                const ongoing = start <= now && end >= now
                const past    = end < now
                return (
                  <Link
                    key={appt.id}
                    href="/calendar"
                    className="flex items-center gap-2.5"
                    style={{ opacity: past ? 0.5 : 1 }}
                  >
                    <div className="w-0.5 h-8 rounded-full shrink-0" style={{ background: color }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate" style={{ color: "var(--text-1)", textDecoration: past ? "line-through" : "none" }}>
                        {appt.title}
                        {ongoing && <span className="ml-1.5 text-[9px] font-semibold" style={{ color }}>EN CURSO</span>}
                      </p>
                      <p className="text-[10px]" style={{ color: "var(--text-4)" }}>
                        {formatTime(appt.startAt)}{appt.leadName ? ` · ${appt.leadName}` : ""}
                      </p>
                    </div>
                    <span
                      className="text-[9px] px-1.5 py-0.5 rounded shrink-0"
                      style={{ background: `${color}15`, color }}
                    >
                      {APPT_TYPE_LABELS[appt.type]}
                    </span>
                  </Link>
                )
              })}
              {todayAppts.length > 4 && (
                <Link href="/calendar" className="text-[10px] block text-center" style={{ color: "var(--text-4)" }}>
                  +{todayAppts.length - 4} citas más →
                </Link>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <p className="text-xs" style={{ color: "var(--text-4)" }}>Sin citas agendadas hoy</p>
              <Link
                href="/calendar"
                className="text-xs px-3 py-1.5 rounded-lg"
                style={{ background: "var(--gold-subtle)", color: "var(--gold)", border: "1px solid var(--gold-dim)" }}
              >
                + Agendar
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ── Property Intelligence ────────────────── */}
      {topListings.length > 0 && (
        <div className="px-4 md:px-8 pb-3">
          <div
            className="rounded-xl p-4"
            style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full" style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }} />
                <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.15em" }}>
                  Score de publicaciones
                </p>
              </div>
              <Link href="/history" className="text-xs" style={{ color: "var(--text-3)" }}>Ver todas →</Link>
            </div>
            <div className="space-y-2.5">
              {topListings.map(({ listing, score }) => {
                const color = GRADE_COLORS[score.grade]
                return (
                  <div key={listing.id} className="flex items-center gap-3">
                    {/* Score ring mini */}
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold"
                      style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}
                    >
                      {score.grade}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate" style={{ color: "var(--text-1)" }}>
                        {listing.generatedTitle || `${listing.propertyType} en ${listing.commune}`}
                      </p>
                      <p className="text-[10px]" style={{ color: "var(--text-4)" }}>
                        {listing.commune} · {score.total}/100 — {GRADE_LABELS[score.grade]}
                      </p>
                    </div>
                    {/* Score bar */}
                    <div className="w-16 h-1 rounded-full shrink-0" style={{ background: "var(--border-2)" }}>
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${score.total}%`, background: color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Low score alert */}
            {lowListings.length > 0 && (
              <div
                className="mt-4 pt-3 flex items-start gap-2"
                style={{ borderTop: "1px solid var(--border)" }}
              >
                <div className="w-1.5 h-1.5 rounded-full mt-1 shrink-0" style={{ background: "#f59e0b" }} />
                <p className="text-xs" style={{ color: "var(--text-3)" }}>
                  <span style={{ color: "var(--text-1)", fontWeight: 500 }}>Alma</span>{" "}
                  detectó {lowListings.length} publicaci{lowListings.length > 1 ? "ones" : "ón"} con score bajo —{" "}
                  abre la ficha y genera el{" "}
                  <span style={{ color: "var(--gold)" }}>análisis de inteligencia</span> para mejorarlas.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Team Activity ───────────────────────── */}
      {teamWorkspace && teamActivity.length > 0 && (
        <div className="px-4 md:px-8 pb-3">
          <div
            className="rounded-xl p-4"
            style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full" style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }} />
                <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.15em" }}>
                  {teamWorkspace.name}
                </p>
              </div>
              <Link href="/team?tab=activity" className="text-xs" style={{ color: "var(--text-3)" }}>Ver actividad →</Link>
            </div>
            <div className="space-y-2.5">
              {teamActivity.slice(0, 4).map((event) => {
                const initial = (event.actorName ?? "?")[0].toUpperCase()
                return (
                  <div key={event.id} className="flex items-center gap-2.5">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                      style={{ background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text-3)" }}
                    >
                      {initial}
                    </div>
                    <p className="flex-1 text-xs truncate" style={{ color: "var(--text-2)" }}>
                      <span className="font-medium" style={{ color: "var(--text-1)" }}>{event.actorName ?? "Alguien"}</span>
                      {" "}{ACTION_LABELS[event.action] ?? event.action}
                      {event.entityLabel && <span style={{ color: "var(--text-1)" }}> {event.entityLabel}</span>}
                    </p>
                    <span className="text-[10px] shrink-0" style={{ color: "var(--text-4)" }}>
                      {timeAgo(event.createdAt)}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Recent / Empty state ─────────────────── */}
      <div className="px-4 md:px-8 pb-8">
        {recentListings.length > 0 ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.15em" }}>
                Recientes
              </p>
              <Link href="/history" className="text-xs transition-colors" style={{ color: "var(--text-3)" }}>
                Ver todo →
              </Link>
            </div>
            <div
              className="rounded-xl overflow-hidden divide-y"
              style={{ border: "1px solid var(--border)", background: "var(--surface)", borderColor: "var(--border)" }}
            >
              {recentListings.map((listing) => (
                <div
                  key={listing.id}
                  className="px-5 py-3.5 flex items-center gap-4 transition-colors"
                  style={{ borderColor: "var(--border)" }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate" style={{ color: "var(--text-1)" }}>{listing.generatedTitle}</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>
                      {listing.commune} · {listing.propertyType}
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center gap-3">
                    <span
                      className="text-xs px-2 py-0.5 rounded capitalize"
                      style={{ background: "var(--gold-subtle)", color: "var(--gold)", border: "1px solid var(--gold-dim)" }}
                    >
                      {listing.operation}
                    </span>
                    <span className="text-xs" style={{ color: "var(--text-3)" }}>
                      {new Date(listing.createdAt).toLocaleDateString("es-CL", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState
            title="Aún no has generado fichas"
            description="Alma genera título, descripción, copy para portales y redes en menos de 30 segundos."
            action={{ label: "Generar primera ficha", href: "/generator" }}
          />
        )}
      </div>

    </div>
  )
}
