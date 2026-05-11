"use client"

import type { ActivityEvent, WorkspaceMember } from "@/types/workspace"

interface Props {
  members: WorkspaceMember[]
  events:  ActivityEvent[]
}

interface AgentStats {
  userId:   string
  name:     string
  initial:  string
  leads:    number
  listings: number
  messages: number
  tasks:    number
  total:    number
}

export function TeamAnalytics({ members, events }: Props) {
  // Aggregate activity per member
  const statsMap = new Map<string, AgentStats>()

  members.forEach((m) => {
    statsMap.set(m.userId, {
      userId:   m.userId,
      name:     m.displayName ?? m.email ?? "Miembro",
      initial:  (m.displayName ?? m.email ?? "?")[0].toUpperCase(),
      leads:    0,
      listings: 0,
      messages: 0,
      tasks:    0,
      total:    0,
    })
  })

  events.forEach((e) => {
    const s = statsMap.get(e.userId)
    if (!s) return
    if (e.action === "created_lead" || e.action === "updated_lead") s.leads++
    if (e.action === "created_listing") s.listings++
    if (e.action === "sent_message") s.messages++
    if (e.action === "created_task" || e.action === "completed_task") s.tasks++
    s.total++
  })

  const sorted = [...statsMap.values()].sort((a, b) => b.total - a.total)
  const maxTotal = Math.max(...sorted.map((s) => s.total), 1)

  const METRICS = [
    { key: "leads",    label: "Leads",     color: "#3b82f6" },
    { key: "listings", label: "Fichas",    color: "#c9a96e" },
    { key: "messages", label: "Mensajes",  color: "#22c55e" },
    { key: "tasks",    label: "Tareas",    color: "#8b5cf6" },
  ] as const

  return (
    <div className="space-y-4">
      {/* Summary row */}
      <div className="grid grid-cols-4 gap-3">
        {METRICS.map((m) => {
          const total = sorted.reduce((acc, s) => acc + s[m.key], 0)
          return (
            <div
              key={m.key}
              className="rounded-xl p-3 text-center"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <p className="text-lg font-bold" style={{ color: m.color }}>{total}</p>
              <p className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: "var(--text-4)" }}>
                {m.label}
              </p>
            </div>
          )
        })}
      </div>

      {/* Per-agent leaderboard */}
      <div>
        <p className="text-[10px] uppercase tracking-widest mb-3 font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
          Actividad por agente
        </p>
        <div className="space-y-3">
          {sorted.map((agent, idx) => (
            <div key={agent.userId} className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                {/* Rank badge */}
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                  style={{
                    background: idx === 0 ? "#c9a96e20" : "var(--surface)",
                    color:      idx === 0 ? "#c9a96e"   : "var(--text-4)",
                    border:     `1px solid ${idx === 0 ? "#c9a96e40" : "var(--border)"}`,
                  }}
                >
                  {idx + 1}
                </div>
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                  style={{ background: "var(--gold-dim)", color: "var(--gold)" }}
                >
                  {agent.initial}
                </div>
                <span className="text-sm flex-1 truncate" style={{ color: "var(--text-1)" }}>{agent.name}</span>
                <span className="text-xs font-semibold" style={{ color: "var(--text-3)" }}>
                  {agent.total} acciones
                </span>
              </div>

              {/* Activity bar */}
              <div className="ml-[52px] h-1.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${(agent.total / maxTotal) * 100}%`, background: "var(--gold)" }}
                />
              </div>

              {/* Breakdown pills */}
              {agent.total > 0 && (
                <div className="ml-[52px] flex gap-1.5 flex-wrap">
                  {METRICS.map((m) => {
                    const val = agent[m.key]
                    if (!val) return null
                    return (
                      <span
                        key={m.key}
                        className="text-[10px] px-1.5 py-0.5 rounded-md"
                        style={{ background: `${m.color}15`, color: m.color }}
                      >
                        {val} {m.label.toLowerCase()}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
