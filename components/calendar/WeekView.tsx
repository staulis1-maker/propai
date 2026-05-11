"use client"

import type { Appointment } from "@/types/calendar"
import { APPT_TYPE_COLORS } from "@/types/calendar"
import { formatTime, isSameDay, startOfWeek } from "@/lib/calendar/scheduling"

const HOUR_HEIGHT = 56
const START_HOUR  = 7
const END_HOUR    = 21

const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i)
const DAYS_ES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

interface Props {
  date:         Date
  appointments: Appointment[]
  onSlotClick:  (iso: string) => void
  onApptClick:  (a: Appointment) => void
  onDrop?:      (apptId: string, newStartIso: string) => void
}

function getWeekDays(date: Date): Date[] {
  const mon = startOfWeek(date)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(mon)
    d.setDate(d.getDate() + i)
    return d
  })
}

export function WeekView({ date, appointments, onSlotClick, onApptClick, onDrop }: Props) {
  const days     = getWeekDays(date)
  const today    = new Date()
  const totalH   = HOURS.length * HOUR_HEIGHT

  function slotClick(day: Date, y: number) {
    const hour = Math.floor(y / HOUR_HEIGHT) + START_HOUR
    const min  = Math.round((y % HOUR_HEIGHT) / HOUR_HEIGHT * 60 / 15) * 15
    const d    = new Date(day)
    d.setHours(hour, min, 0, 0)
    onSlotClick(d.toISOString())
  }

  function handleDrop(e: React.DragEvent, day: Date) {
    e.preventDefault()
    const id = e.dataTransfer.getData("appointmentId")
    if (!id || !onDrop) return
    const rect = e.currentTarget.getBoundingClientRect()
    slotClick(day, e.clientY - rect.top)
  }

  const now  = new Date()
  const nowY = isSameDay(now, today) ? ((now.getHours() - START_HOUR + now.getMinutes() / 60) * HOUR_HEIGHT) : null

  return (
    <div className="overflow-auto" style={{ maxHeight: "calc(100vh - 280px)" }}>
      <div className="flex" style={{ minWidth: 640 }}>
        {/* Hour gutter */}
        <div className="shrink-0" style={{ width: 44 }}>
          <div style={{ height: 40 }} />
          {HOURS.map((h) => (
            <div
              key={h}
              style={{ height: HOUR_HEIGHT, color: "var(--text-4)" }}
              className="text-[10px] pr-2 flex items-start justify-end select-none"
            >
              {h}:00
            </div>
          ))}
        </div>

        {/* Days columns */}
        {days.map((day, di) => {
          const isToday   = isSameDay(day, today)
          const dayAppts  = appointments.filter((a) => isSameDay(new Date(a.startAt), day))

          return (
            <div key={di} className="flex-1 min-w-0" style={{ borderLeft: "1px solid var(--border)" }}>
              {/* Day header */}
              <div
                className="h-10 flex flex-col items-center justify-center sticky top-0 z-10"
                style={{ background: "var(--bg)", borderBottom: "1px solid var(--border)" }}
              >
                <p className="text-[10px] uppercase" style={{ color: "var(--text-4)" }}>{DAYS_ES[di]}</p>
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
                  style={{
                    background: isToday ? "var(--gold)" : "transparent",
                    color:      isToday ? "#111009" : "var(--text-2)",
                  }}
                >
                  {day.getDate()}
                </div>
              </div>

              {/* Time grid */}
              <div
                className="relative"
                style={{ height: totalH, cursor: "pointer" }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  slotClick(day, e.clientY - rect.top)
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop(e, day)}
              >
                {HOURS.map((h) => (
                  <div
                    key={h}
                    className="absolute left-0 right-0 border-t"
                    style={{ top: (h - START_HOUR) * HOUR_HEIGHT, borderColor: "var(--border)" }}
                  />
                ))}

                {/* Now indicator */}
                {isToday && nowY !== null && (
                  <div
                    className="absolute left-0 right-0 border-t border-dashed z-20 pointer-events-none"
                    style={{ top: nowY, borderColor: "#ef4444" }}
                  />
                )}

                {/* Appointments */}
                {dayAppts.map((a) => {
                  const color = a.color ?? APPT_TYPE_COLORS[a.type]
                  const top   = ((new Date(a.startAt).getHours() - START_HOUR + new Date(a.startAt).getMinutes() / 60) * HOUR_HEIGHT)
                  const h     = (a.durationMin / 60) * HOUR_HEIGHT

                  return (
                    <div
                      key={a.id}
                      className="absolute mx-0.5 rounded overflow-hidden"
                      style={{
                        top:        Math.max(0, top),
                        height:     Math.max(18, h - 2),
                        left:       2,
                        right:      2,
                        background: `${color}20`,
                        border:     `1px solid ${color}40`,
                        borderLeft: `2px solid ${color}`,
                        cursor:     "pointer",
                        zIndex:     5,
                      }}
                      onClick={(e) => { e.stopPropagation(); onApptClick(a) }}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData("appointmentId", a.id)}
                    >
                      <p
                        className="text-[10px] font-medium px-1 pt-0.5 leading-tight truncate"
                        style={{ color }}
                      >
                        {a.title}
                      </p>
                      {a.durationMin >= 30 && (
                        <p className="text-[9px] px-1 truncate" style={{ color: `${color}99` }}>
                          {formatTime(a.startAt)}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
