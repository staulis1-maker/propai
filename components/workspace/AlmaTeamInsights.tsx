"use client"

import { useMemo } from "react"
import type { WorkspaceMember, ActivityEvent } from "@/types/workspace"

interface Props {
  members: WorkspaceMember[]
  events:  ActivityEvent[]
}

interface Insight {
  id:      string
  type:    "opportunity" | "warning" | "strength"
  message: string
}

function computeTeamInsights(members: WorkspaceMember[], events: ActivityEvent[]): Insight[] {
  const insights: Insight[] = []

  // Activity in last 7 days
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000
  const recentEvents = events.filter((e) => new Date(e.createdAt).getTime() > cutoff)

  // Active members (had activity in last 7 days)
  const activeUserIds = new Set(recentEvents.map((e) => e.userId))
  const inactiveMembers = members.filter((m) => !activeUserIds.has(m.userId) && m.role !== "owner")

  if (inactiveMembers.length > 0) {
    const names = inactiveMembers.slice(0, 2).map((m) => m.displayName ?? m.email ?? "un miembro").join(", ")
    insights.push({
      id:      "inactive",
      type:    "warning",
      message: `${names}${inactiveMembers.length > 2 ? ` y ${inactiveMembers.length - 2} más` : ""} sin actividad esta semana`,
    })
  }

  // Lead creation rate
  const leadsCreated = recentEvents.filter((e) => e.action === "created_lead").length
  if (leadsCreated > 5) {
    insights.push({ id: "leads_high", type: "strength",     message: `El equipo generó ${leadsCreated} nuevos leads esta semana` })
  } else if (leadsCreated === 0 && members.length > 1) {
    insights.push({ id: "leads_low",  type: "opportunity",  message: "Sin leads nuevos esta semana — ¿el equipo necesita apoyo?" })
  }

  // Messages engagement
  const messages = recentEvents.filter((e) => e.action === "sent_message").length
  if (messages > 10) {
    insights.push({ id: "msgs_high", type: "strength", message: `Alta comunicación: ${messages} mensajes enviados esta semana` })
  }

  // Listings
  const listings = recentEvents.filter((e) => e.action === "created_listing").length
  if (listings > 3) {
    insights.push({ id: "listings_high", type: "strength", message: `Producción activa: ${listings} fichas generadas esta semana` })
  }

  // Team size suggestion
  if (members.length === 1) {
    insights.push({
      id:      "solo",
      type:    "opportunity",
      message: "Invita a tu equipo para compartir leads, fichas y conversaciones",
    })
  }

  return insights.slice(0, 4)
}

const TYPE_COLORS = { strength: "#22c55e", opportunity: "#c9a96e", warning: "#f59e0b" } as const
const TYPE_ICONS  = {
  strength:    "↑",
  opportunity: "→",
  warning:     "⚠",
} as const

export function AlmaTeamInsights({ members, events }: Props) {
  const insights = useMemo(() => computeTeamInsights(members, events), [members.length, events.length])

  if (insights.length === 0) return null

  return (
    <div
      className="rounded-[--radius-lg] p-4"
      style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
        />
        <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--gold)", letterSpacing: "0.14em" }}>
          ALMA — Insights del equipo
        </p>
      </div>

      <div className="space-y-2.5">
        {insights.map((insight) => {
          const color = TYPE_COLORS[insight.type]
          const icon  = TYPE_ICONS[insight.type]
          return (
            <div key={insight.id} className="flex items-start gap-2.5">
              <span className="text-sm font-bold shrink-0 mt-0.5" style={{ color }}>{icon}</span>
              <p className="text-sm" style={{ color: "var(--text-2)" }}>{insight.message}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
