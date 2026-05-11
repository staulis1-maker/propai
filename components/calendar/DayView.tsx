"use client"

import type { Appointment } from "@/types/calendar"
import { APPT_TYPE_COLORS } from "@/types/calendar"
import { formatTime, isSameDay } from "@/lib/calendar/scheduling"

const HOUR_HEIGHT = 64   // px per hour
const START_HOUR  = 7    // 7am
const END_HOUR    = 21   // 9pm

interface Props {
  date:         Date
  appointments: Appointment[]
  onSlotClick:  (iso: string) => void
  onApptClick:  (a: Appointment) => void
  onDrop?:      (apptId: string, newStartIso: string) => void
}

function hourToY(hour: number, minute = 0): number {
  return (hour - START_HOUR + minute / 60) * HOUR_HEIGHT
}

function apptStyle(a: Appointment, color: string): React.CSSProperties {
  const start = new Date(a.startAt)
  const top   = hourToY(start.getHours(), start.getMinutes())
  const h     = (a.durationMin / 60) * HOUR_HEIGHT
  return {
    position:   "absolute",
    top:        Math.max(0, top),
    height:     Math.max(24, h - 4),
    left:       4,
    right:      4,
    background: `${color}20`,
    border:     `1px solid ${color}40`,
    borderLeft: `3px solid ${color}`,
    borderRadius: 8,
    overflow:   "hidden",
    cursor:     "pointer",
    zIndex:     10,
  }
}

const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i)

export function DayView({ date, appointments, onSlotClick, onApptClick, onDrop }: Props) {
  const dayAppts = appointments.filter((a) => isSameDay(new Date(a.startAt), date))
  const now      = new Date()
  const isToday  = isSameDay(date, now)
  const nowY     = isToday ? hourToY(now.getHours(), now.getMinutes()) : null
  const totalH   = HOURS.length * HOUR_HEIGHT

  function handleGridClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect  = e.currentTarget.getBoundingClientRect()
    const y     = e.clientY - rect.top
    const hour  = Math.floor(y / HOUR_HEIGHT) + START_HOUR
    const min   = Math.round((y % HOUR_HEIGHT) / HOUR_HEIGHT * 60 / 15) * 15
    const d     = new Date(date)
    d.setHours(hour, min, 0, 0)
    onSlotClick(d.toISOString())
  }

  function handleDragOver(e: React.DragEvent) { e.preventDefault() }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    const id   = e.dataTransfer.getData("appointmentId")
    if (!id || !onDrop) return
    const rect = e.currentTarget.getBoundingClientRect()
    const y    = e.clientY - rect.top
    const hour = Math.floor(y / HOUR_HEIGHT) + START_HOUR
    const min  = Math.round((y % HOUR_HEIGHT) / HOUR_HEIGHT * 60 / 15) * 15
    const d    = new Date(date)
    d.setHours(hour, min, 0, 0)
    onDrop(id, d.toISOString())
  }

  return (
    <div className="relative overflow-y-auto" style={{ maxHeight: "calc(100vh - 280px)" }}>
      <div
        className="relative"
        style={{ height: totalH, minWidth: 300 }}
        onClick={handleGridClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Hour lines */}
        {HOURS.map((h) => (
          <div
            key={h}
            className="absolute left-0 right-0 flex items-start"
            style={{ top: (h - START_HOUR) * HOUR_HEIGHT }}
          >
            <span
              className="text-[10px] shrink-0 pr-2 select-none"
              style={{ width: 44, color: "var(--text-4)", lineHeight: `${HOUR_HEIGHT}px` }}
            >
              {h}:00
            </span>
            <div className="flex-1 border-t" style={{ borderColor: "var(--border)" }} />
          </div>
        ))}

        {/* Now indicator */}
        {nowY !== null && nowY > 0 && (
          <div
            className="absolute left-11 right-0 flex items-center z-20 pointer-events-none"
            style={{ top: nowY }}
          >
            <div className="w-2 h-2 rounded-full shrink-0" style={{ background: "#ef4444", marginLeft: -4 }} />
            <div className="flex-1 border-t border-dashed" style={{ borderColor: "#ef4444" }} />
          </div>
        )}

        {/* Appointments */}
        <div className="absolute inset-0 ml-11 pointer-events-none">
          {dayAppts.map((a) => {
            const color = a.color ?? APPT_TYPE_COLORS[a.type]
            return (
              <div
                key={a.id}
                style={apptStyle(a, color)}
                className="pointer-events-auto"
                onClick={(e) => { e.stopPropagation(); onApptClick(a) }}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("appointmentId", a.id)}
              >
                <p className="text-xs font-medium px-2 pt-1 truncate" style={{ color }}>
                  {a.title}
                </p>
                {a.durationMin >= 30 && (
                  <p className="text-[10px] px-2 truncate" style={{ color: `${color}aa` }}>
                    {formatTime(a.startAt)}
                    {a.leadName ? ` · ${a.leadName}` : ""}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
