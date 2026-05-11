"use client"

import Link from "next/link"
import type { Appointment } from "@/types/calendar"
import type { Lead } from "@/types/lead"
import type { Task } from "@/types/task"
import { APPT_TYPE_COLORS, APPT_TYPE_LABELS, APPT_STATUS_COLORS } from "@/types/calendar"
import { TASK_TYPE_LABELS } from "@/types/task"
import { formatTime, formatDuration, analyzeDaySchedule } from "@/lib/calendar/scheduling"

interface Props {
  appointments: Appointment[]
  leads:        Lead[]
  tasks:        Task[]
  date?:        Date
  onApptClick:  (a: Appointment) => void
  onNewAppt:    () => void
}

const MONTH_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
const DOW_ES   = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]

export function DailyAgenda({ appointments, leads, tasks, date, onApptClick, onNewAppt }: Props) {
  const today   = date ?? new Date()
  const intel   = analyzeDaySchedule(appointments, leads)
  const pending = tasks.filter((t) => t.status === "pending")

  const now      = new Date()
  const isToday  = today.toDateString() === now.toDateString()
  const dateStr  = `${DOW_ES[today.getDay()]} ${today.getDate()} ${MONTH_ES[today.getMonth()]}`

  const sorted = [...appointments].sort(
    (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
  )
  const past   = sorted.filter((a) => new Date(a.endAt) < now)
  const coming = sorted.filter((a) => new Date(a.endAt) >= now)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
          {isToday ? "Hoy" : "Agenda"}
        </p>
        <p className="text-base font-semibold capitalize mt-0.5" style={{ color: "var(--text-1)" }}>
          {dateStr}
        </p>
      </div>

      {/* Next up */}
      {intel.nextAppt && intel.minutesUntilNext !== null && (
        <div
          className="rounded-xl px-4 py-3 flex items-center gap-3 cursor-pointer"
          style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}
          onClick={() => onApptClick(intel.nextAppt!)}
        >
          <div
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ background: "var(--gold)", animation: "alma-breathe 2s ease-in-out infinite" }}
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: "var(--text-1)" }}>
              {intel.nextAppt.title}
            </p>
            <p className="text-[11px]" style={{ color: "var(--text-3)" }}>
              {formatTime(intel.nextAppt.startAt)} ·{" "}
              {intel.minutesUntilNext <= 60
                ? <span style={{ color: "#ef4444" }}>En {intel.minutesUntilNext}min</span>
                : `En ${Math.round(intel.minutesUntilNext / 60)}h`}
            </p>
          </div>
        </div>
      )}

      {/* Upcoming appointments */}
      <div>
        <p className="text-[10px] uppercase tracking-widest mb-2 font-semibold" style={{ color: "var(--text-4)" }}>
          Citas {isToday ? "del día" : ""}
        </p>
        {coming.length === 0 && past.length === 0 ? (
          <button
            onClick={onNewAppt}
            className="w-full rounded-xl py-6 text-center border-dashed transition-colors"
            style={{ border: "1.5px dashed var(--border-2)", color: "var(--text-4)" }}
          >
            <p className="text-sm mb-1">Sin citas agendadas</p>
            <p className="text-xs" style={{ color: "var(--gold)" }}>+ Crear cita →</p>
          </button>
        ) : (
          <div className="space-y-2">
            {coming.map((a) => {
              const color   = a.color ?? APPT_TYPE_COLORS[a.type]
              const sColor  = APPT_STATUS_COLORS[a.status]
              const isPast  = new Date(a.startAt) < now && new Date(a.endAt) >= now
              return (
                <button
                  key={a.id}
                  onClick={() => onApptClick(a)}
                  className="w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-xl transition-all hover:translate-y-[-1px]"
                  style={{
                    background: isPast ? `${color}22` : "var(--surface)",
                    border:     `1px solid ${isPast ? `${color}40` : "var(--border)"}`,
                  }}
                >
                  <div className="w-1 self-stretch rounded-full shrink-0 mt-0.5" style={{ background: color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>
                      {a.title}
                      {isPast && <span className="ml-1 text-[10px]" style={{ color }}>EN CURSO</span>}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>
                      {formatTime(a.startAt)} · {formatDuration(a.durationMin)}
                      {a.location && ` · ${a.location}`}
                    </p>
                    {(a.leadName || a.listingTitle) && (
                      <p className="text-xs mt-0.5 truncate" style={{ color: "var(--text-4)" }}>
                        {a.leadName}{a.leadName && a.listingTitle && " · "}{a.listingTitle}
                      </p>
                    )}
                  </div>
                  <span
                    className="text-[9px] px-1.5 py-0.5 rounded shrink-0"
                    style={{ background: `${sColor}15`, color: sColor }}
                  >
                    {APPT_TYPE_LABELS[a.type]}
                  </span>
                </button>
              )
            })}

            {/* Past — collapsed */}
            {past.length > 0 && (
              <div className="pt-1" style={{ borderTop: "1px solid var(--border)" }}>
                <p className="text-[10px] mb-2" style={{ color: "var(--text-4)" }}>Anteriores ({past.length})</p>
                {past.slice(0, 2).map((a) => {
                  const color = a.color ?? APPT_TYPE_COLORS[a.type]
                  return (
                    <button
                      key={a.id}
                      onClick={() => onApptClick(a)}
                      className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg mb-1"
                      style={{ opacity: 0.55 }}
                    >
                      <div className="w-1 h-4 rounded-full shrink-0" style={{ background: color }} />
                      <p className="text-xs truncate flex-1" style={{ color: "var(--text-3)", textDecoration: "line-through" }}>
                        {a.title}
                      </p>
                      <span className="text-[10px]" style={{ color: "var(--text-4)" }}>
                        {formatTime(a.startAt)}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pending tasks */}
      {pending.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)" }}>
              Tareas pendientes
            </p>
            <Link href="/leads" className="text-[10px]" style={{ color: "var(--gold)" }}>Ver →</Link>
          </div>
          <div className="space-y-1.5">
            {pending.slice(0, 4).map((task) => {
              const dueDate  = new Date(task.dueAt)
              const overdue  = dueDate < now
              const isToday2 = dueDate.toDateString() === now.toDateString()
              return (
                <div
                  key={task.id}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg"
                  style={{
                    background: overdue ? "#ef444408" : "var(--surface)",
                    border:     `1px solid ${overdue ? "#ef444425" : "var(--border)"}`,
                  }}
                >
                  <div
                    className="w-3.5 h-3.5 rounded-full border-2 shrink-0"
                    style={{ borderColor: overdue ? "#ef4444" : "var(--text-4)" }}
                  />
                  <p className="text-xs flex-1 truncate" style={{ color: "var(--text-2)" }}>
                    {task.title}
                  </p>
                  <span
                    className="text-[10px] shrink-0"
                    style={{ color: overdue ? "#ef4444" : isToday2 ? "var(--gold)" : "var(--text-4)" }}
                  >
                    {overdue ? "Vencida" : isToday2 ? "Hoy" : dueDate.toLocaleDateString("es-CL", { day: "numeric", month: "short" })}
                  </span>
                </div>
              )
            })}
            {pending.length > 4 && (
              <Link href="/leads" className="block text-center text-xs py-1" style={{ color: "var(--text-4)" }}>
                +{pending.length - 4} tareas más →
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Alma insights summary */}
      {intel.insights.length > 0 && (
        <div
          className="rounded-xl p-3"
          style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1 h-1 rounded-full" style={{ background: "var(--gold)" }} />
            <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--gold)" }}>
              Alma sugiere
            </p>
          </div>
          <p className="text-xs" style={{ color: "var(--text-2)" }}>
            {intel.insights[0].message}
          </p>
          {intel.insights[0].action && (
            <Link href={intel.insights[0].action.href} className="text-[10px] mt-1 inline-block" style={{ color: "var(--gold)" }}>
              {intel.insights[0].action.label} →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
