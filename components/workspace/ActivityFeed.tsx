"use client"

import type { ActivityEvent } from "@/types/workspace"
import { ACTION_LABELS } from "@/types/workspace"
import { timeAgo } from "@/services/activity"

const ACTION_ICONS: Record<string, string> = {
  created_lead:    "👤",
  updated_lead:    "✏️",
  deleted_lead:    "🗑",
  created_listing: "🏠",
  updated_listing: "📝",
  sent_message:    "💬",
  created_task:    "✅",
  completed_task:  "🎯",
  invited_member:  "📨",
  accepted_invite: "🤝",
  removed_member:  "👋",
  assigned_lead:   "🔗",
  assigned_listing:"🔗",
}

interface Props {
  events: ActivityEvent[]
  loading?: boolean
}

export function ActivityFeed({ events, loading }: Props) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-start gap-3 animate-pulse">
            <div className="w-7 h-7 rounded-full shrink-0" style={{ background: "var(--border)" }} />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 rounded" style={{ background: "var(--border)", width: "70%" }} />
              <div className="h-2.5 rounded" style={{ background: "var(--border)", width: "40%" }} />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (events.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm" style={{ color: "var(--text-4)" }}>No hay actividad reciente</p>
      </div>
    )
  }

  return (
    <div className="space-y-0">
      {events.map((event, i) => {
        const initial = (event.actorName ?? "?")[0].toUpperCase()
        const isLast  = i === events.length - 1

        return (
          <div key={event.id} className="flex items-start gap-3">
            {/* Timeline line */}
            <div className="flex flex-col items-center shrink-0">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold"
                style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-2)" }}
              >
                {initial}
              </div>
              {!isLast && (
                <div className="w-px flex-1 mt-1 mb-1" style={{ background: "var(--border)", minHeight: 16 }} />
              )}
            </div>

            {/* Content */}
            <div className={`flex-1 pb-4 ${isLast ? "" : ""}`}>
              <p className="text-sm" style={{ color: "var(--text-2)" }}>
                <span className="font-medium" style={{ color: "var(--text-1)" }}>
                  {event.actorName ?? "Alguien"}
                </span>{" "}
                <span>{ACTION_LABELS[event.action] ?? event.action}</span>
                {event.entityLabel && (
                  <span style={{ color: "var(--text-1)" }}> {event.entityLabel}</span>
                )}
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: "var(--text-4)" }}>
                {timeAgo(event.createdAt)}
              </p>
            </div>

            {/* Icon */}
            <span className="text-base shrink-0 mt-1.5" aria-hidden>
              {ACTION_ICONS[event.action] ?? "•"}
            </span>
          </div>
        )
      })}
    </div>
  )
}
