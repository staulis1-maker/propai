"use client"

import type { Appointment } from "@/types/calendar"
import { APPT_TYPE_COLORS, APPT_TYPE_LABELS, APPT_STATUS_COLORS } from "@/types/calendar"
import { formatTime, formatDuration } from "@/lib/calendar/scheduling"

interface Props {
  appointment: Appointment
  compact?:    boolean
  onClick?:    (a: Appointment) => void
  style?:      React.CSSProperties
  draggable?:  boolean
  onDragStart?: (e: React.DragEvent, a: Appointment) => void
}

const TYPE_ICONS: Record<string, string> = {
  visit:    "🏠",
  meeting:  "🤝",
  call:     "📞",
  followup: "💬",
  task:     "✅",
  block:    "🔒",
}

export function AppointmentCard({ appointment: a, compact, onClick, style, draggable, onDragStart }: Props) {
  const color     = a.color ?? APPT_TYPE_COLORS[a.type]
  const statusClr = APPT_STATUS_COLORS[a.status]
  const cancelled = a.status === "cancelled"
  const completed = a.status === "completed"

  if (compact) {
    return (
      <button
        draggable={draggable}
        onDragStart={onDragStart ? (e) => onDragStart(e, a) : undefined}
        onClick={() => onClick?.(a)}
        className="w-full text-left px-2 py-1 rounded-md text-xs truncate transition-opacity"
        style={{
          background: `${color}22`,
          color,
          border:     `1px solid ${color}30`,
          opacity:    cancelled || completed ? 0.5 : 1,
          textDecoration: cancelled ? "line-through" : "none",
          ...style,
        }}
      >
        <span className="mr-1">{TYPE_ICONS[a.type]}</span>
        {formatTime(a.startAt)} {a.title}
      </button>
    )
  }

  return (
    <button
      draggable={draggable}
      onDragStart={onDragStart ? (e) => onDragStart(e, a) : undefined}
      onClick={() => onClick?.(a)}
      className="w-full text-left rounded-xl px-3 py-2.5 transition-all hover:translate-y-[-1px] group"
      style={{
        background: `${color}15`,
        border:     `1px solid ${color}30`,
        opacity:    cancelled ? 0.5 : 1,
        ...style,
      }}
    >
      <div className="flex items-start gap-2">
        <span className="text-base shrink-0 mt-0.5">{TYPE_ICONS[a.type]}</span>
        <div className="flex-1 min-w-0">
          <p
            className="text-sm font-medium truncate"
            style={{
              color,
              textDecoration: cancelled ? "line-through" : "none",
            }}
          >
            {a.title}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-4)" }}>
            {formatTime(a.startAt)}
            {!a.allDay && ` · ${formatDuration(a.durationMin)}`}
            {a.location && ` · ${a.location}`}
          </p>
          {(a.leadName || a.listingTitle) && (
            <p className="text-xs mt-0.5 truncate" style={{ color: "var(--text-3)" }}>
              {a.leadName && <span>{a.leadName}</span>}
              {a.leadName && a.listingTitle && <span style={{ color: "var(--text-4)" }}> · </span>}
              {a.listingTitle && <span style={{ color: "var(--text-4)" }}>{a.listingTitle}</span>}
            </p>
          )}
        </div>
        <span
          className="text-[9px] px-1.5 py-0.5 rounded shrink-0 mt-0.5"
          style={{ background: `${statusClr}15`, color: statusClr }}
        >
          {a.status === "scheduled" ? APPT_TYPE_LABELS[a.type] : a.status}
        </span>
      </div>
    </button>
  )
}
