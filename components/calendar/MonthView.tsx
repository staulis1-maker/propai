"use client"

import type { Appointment } from "@/types/calendar"
import { APPT_TYPE_COLORS } from "@/types/calendar"
import { isSameDay } from "@/lib/calendar/scheduling"

const DAYS_ES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

interface Props {
  date:         Date
  appointments: Appointment[]
  onDayClick:   (date: Date) => void
  onApptClick:  (a: Appointment) => void
}

function getMonthGrid(date: Date): (Date | null)[] {
  const year  = date.getFullYear()
  const month = date.getMonth()
  const first = new Date(year, month, 1)
  const last  = new Date(year, month + 1, 0)

  // Mon-based offset (0=Mon ... 6=Sun)
  let startOffset = first.getDay() - 1
  if (startOffset < 0) startOffset = 6

  const cells: (Date | null)[] = Array(startOffset).fill(null)
  for (let d = 1; d <= last.getDate(); d++) {
    cells.push(new Date(year, month, d))
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function MonthView({ date, appointments, onDayClick, onApptClick }: Props) {
  const cells = getMonthGrid(date)
  const today = new Date()

  return (
    <div>
      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS_ES.map((d) => (
          <div
            key={d}
            className="text-center py-2 text-[10px] uppercase tracking-widest font-semibold"
            style={{ color: "var(--text-4)" }}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-px" style={{ background: "var(--border)" }}>
        {cells.map((cell, i) => {
          if (!cell) {
            return <div key={i} style={{ background: "var(--bg)", minHeight: 100 }} />
          }

          const isToday   = isSameDay(cell, today)
          const isMonth   = cell.getMonth() === date.getMonth()
          const dayAppts  = appointments.filter((a) => isSameDay(new Date(a.startAt), cell))
          const visible   = dayAppts.slice(0, 3)
          const overflow  = dayAppts.length - 3

          return (
            <div
              key={i}
              className="p-1.5 cursor-pointer transition-colors"
              style={{
                background: isToday ? "var(--gold-subtle)" : "var(--bg)",
                minHeight:  100,
              }}
              onClick={() => onDayClick(cell)}
            >
              {/* Day number */}
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold mb-1 mx-auto"
                style={{
                  background: isToday ? "var(--gold)" : "transparent",
                  color:      isToday ? "#111009" : isMonth ? "var(--text-2)" : "var(--text-4)",
                }}
              >
                {cell.getDate()}
              </div>

              {/* Appointment pills */}
              <div className="space-y-0.5">
                {visible.map((a) => {
                  const color = a.color ?? APPT_TYPE_COLORS[a.type]
                  return (
                    <button
                      key={a.id}
                      onClick={(e) => { e.stopPropagation(); onApptClick(a) }}
                      className="w-full text-left text-[10px] px-1.5 py-0.5 rounded truncate block"
                      style={{ background: `${color}20`, color, border: `1px solid ${color}25` }}
                    >
                      {a.title}
                    </button>
                  )
                })}
                {overflow > 0 && (
                  <p className="text-[9px] pl-1" style={{ color: "var(--text-4)" }}>
                    +{overflow} más
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
