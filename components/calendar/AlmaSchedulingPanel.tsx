"use client"

import Link from "next/link"
import type { SchedulingInsight, Appointment } from "@/types/calendar"
import { formatTime, formatDuration } from "@/lib/calendar/scheduling"
import { APPT_TYPE_COLORS, APPT_TYPE_LABELS } from "@/types/calendar"

const URGENCY_COLORS = { high: "#ef4444", medium: "#f59e0b", low: "#6b7280" } as const
const TYPE_ICONS: Record<string, string> = {
  conflict:   "⚡",
  gap:        "→",
  suggestion: "✦",
  overdue:    "⚠",
}

interface Props {
  insights:    SchedulingInsight[]
  nextAppt:    Appointment | null
  minutesUntil: number | null
  todayTotal:  number
  freeSlots:   Array<{ startHour: number; endHour: number }>
  onNewAppt:   (startHour?: number) => void
}

export function AlmaSchedulingPanel({
  insights, nextAppt, minutesUntil, todayTotal, freeSlots, onNewAppt,
}: Props) {
  return (
    <div className="space-y-4">
      {/* Alma header */}
      <div className="flex items-center gap-2">
        <div
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
        />
        <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--gold)", letterSpacing: "0.14em" }}>
          ALMA — Agenda inteligente
        </p>
      </div>

      {/* Next appointment */}
      {nextAppt ? (
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}
        >
          <p className="text-[10px] uppercase tracking-widest mb-2" style={{ color: "var(--text-4)" }}>
            Próxima cita
          </p>
          <p className="text-sm font-semibold mb-0.5" style={{ color: "var(--text-1)" }}>
            {nextAppt.title}
          </p>
          <p className="text-xs" style={{ color: "var(--text-3)" }}>
            {formatTime(nextAppt.startAt)} · {formatDuration(nextAppt.durationMin)}
            {nextAppt.location && ` · ${nextAppt.location}`}
          </p>
          {nextAppt.leadName && (
            <p className="text-xs mt-0.5" style={{ color: "var(--text-4)" }}>{nextAppt.leadName}</p>
          )}
          {minutesUntil !== null && minutesUntil > 0 && (
            <div
              className="mt-2 text-xs px-2 py-1 rounded-md inline-block"
              style={{
                background: minutesUntil <= 30 ? "#ef444420" : "var(--surface)",
                color:      minutesUntil <= 30 ? "#ef4444"   : "var(--text-3)",
              }}
            >
              {minutesUntil <= 60
                ? `En ${minutesUntil} minutos`
                : `En ${Math.round(minutesUntil / 60)}h ${minutesUntil % 60}min`}
            </div>
          )}
        </div>
      ) : (
        <div
          className="rounded-xl p-4 text-center"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <p className="text-xs" style={{ color: "var(--text-4)" }}>
            {todayTotal === 0 ? "Agenda libre hoy" : "Sin más citas hoy"}
          </p>
        </div>
      )}

      {/* Day summary */}
      <div
        className="rounded-xl p-3 flex items-center justify-between"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <div>
          <p className="text-lg font-bold" style={{ color: "var(--text-1)" }}>{todayTotal}</p>
          <p className="text-[10px]" style={{ color: "var(--text-4)" }}>cita{todayTotal !== 1 ? "s" : ""} hoy</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p className="text-lg font-bold" style={{ color: "var(--text-1)" }}>{freeSlots.length}</p>
          <p className="text-[10px]" style={{ color: "var(--text-4)" }}>slot{freeSlots.length !== 1 ? "s" : ""} libre{freeSlots.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      {/* Free slots */}
      {freeSlots.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-widest mb-2 font-semibold" style={{ color: "var(--text-4)" }}>
            Horarios libres hoy
          </p>
          <div className="space-y-1.5">
            {freeSlots.slice(0, 3).map((slot, i) => (
              <button
                key={i}
                onClick={() => onNewAppt(slot.startHour)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-all hover:translate-y-[-1px]"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--gold)" }} />
                <span className="text-xs flex-1" style={{ color: "var(--text-2)" }}>
                  {slot.startHour}:00 – {slot.endHour}:00
                </span>
                <span className="text-[10px]" style={{ color: "var(--gold)" }}>+ Agendar</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Insights */}
      {insights.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-widest mb-2 font-semibold" style={{ color: "var(--text-4)" }}>
            Alertas Alma
          </p>
          <div className="space-y-2">
            {insights.map((ins) => {
              const urgColor = URGENCY_COLORS[ins.urgency]
              return (
                <div
                  key={ins.id}
                  className="rounded-xl p-3"
                  style={{
                    background: `${urgColor}08`,
                    border:     `1px solid ${urgColor}20`,
                  }}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm shrink-0">{TYPE_ICONS[ins.type]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs" style={{ color: "var(--text-2)" }}>{ins.message}</p>
                      {ins.action && (
                        <Link
                          href={ins.action.href}
                          className="text-[10px] mt-1 inline-block"
                          style={{ color: urgColor }}
                        >
                          {ins.action.label} →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Quick create */}
      <button
        onClick={() => onNewAppt()}
        className="w-full py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
        style={{ background: "var(--gold)", color: "#111009" }}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Nueva cita
      </button>

      {/* External calendar hint */}
      <div
        className="rounded-xl p-3"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <p className="text-[10px] uppercase tracking-widest mb-1 font-semibold" style={{ color: "var(--text-4)" }}>
          Próximamente
        </p>
        <p className="text-xs" style={{ color: "var(--text-4)" }}>
          Sincronización con Google Calendar, Outlook y Apple Calendar
        </p>
      </div>
    </div>
  )
}
