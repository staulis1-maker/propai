"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { analyzeDaySchedule } from "@/lib/calendar/scheduling"
import type { Appointment } from "@/types/calendar"
import type { SchedulingInsight } from "@/types/calendar"

const DARK = {
  bg:      "#0E0D0B",
  surface: "#181512",
  border:  "rgba(255,248,230,0.07)",
  text1:   "#EAE3D9",
  text2:   "#9E9388",
  text3:   "#625C55",
  gold:    "#B8956A",
  goldDim: "rgba(184,149,106,0.15)",
}

const URGENCY_COLORS = { high: "#ef4444", medium: "#f59e0b", low: "#6b7280" } as const

export function AlmaMobileAssistant() {
  const [open,       setOpen]       = useState(false)
  const [insights,   setInsights]   = useState<SchedulingInsight[]>([])
  const [nextAppt,   setNextAppt]   = useState<Appointment | null>(null)
  const [minutesUntil, setMinutesUntil] = useState<number | null>(null)
  const [loaded,     setLoaded]     = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const now  = new Date()
        const from = new Date(now); from.setHours(0, 0, 0, 0)
        const to   = new Date(now); to.setHours(23, 59, 59, 999)
        const res  = await fetch(
          `/api/appointments?from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}`
        )
        if (!res.ok) return
        const data = await res.json()
        const appts: Appointment[] = data.appointments ?? []
        const intel = analyzeDaySchedule(appts, [])
        setInsights(intel.insights)
        setNextAppt(intel.nextAppt)
        setMinutesUntil(intel.minutesUntilNext)
      } finally {
        setLoaded(true)
      }
    }
    load()
  }, [])

  // No insights and no next appt — don't show widget
  if (loaded && insights.length === 0 && !nextAppt) return null

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: "rgba(0,0,0,0.5)" }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* Insight sheet */}
      {open && (
        <div
          className="fixed left-0 right-0 z-50 rounded-t-2xl md:hidden"
          style={{
            bottom:     "calc(56px + env(safe-area-inset-bottom, 0px))",
            background: DARK.bg,
            border:     `1px solid ${DARK.border}`,
            borderBottom: "none",
            animation:  "slide-up 0.22s ease-out",
            maxHeight:  "70vh",
            overflowY:  "auto",
          }}
        >
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-8 h-1 rounded-full" style={{ background: DARK.border }} />
          </div>

          {/* Header */}
          <div className="px-5 pt-2 pb-3 flex items-center gap-2">
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: DARK.gold, animation: "alma-breathe 3s ease-in-out infinite" }}
            />
            <span className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: DARK.gold, letterSpacing: "0.14em" }}>
              ALMA — Agenda inteligente
            </span>
          </div>

          <div className="px-4 pb-5 space-y-3">
            {/* Next appointment */}
            {nextAppt && (
              <div
                className="rounded-xl p-4"
                style={{ background: `${DARK.gold}10`, border: `1px solid ${DARK.gold}25` }}
              >
                <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: DARK.text3 }}>
                  Próxima cita
                </p>
                <p className="text-sm font-semibold" style={{ color: DARK.text1 }}>{nextAppt.title}</p>
                {nextAppt.leadName && (
                  <p className="text-xs mt-0.5" style={{ color: DARK.text2 }}>{nextAppt.leadName}</p>
                )}
                {minutesUntil !== null && minutesUntil > 0 && (
                  <div
                    className="mt-2 text-xs px-2.5 py-1 rounded-lg inline-block"
                    style={{
                      background: minutesUntil <= 30 ? "#ef444418" : `${DARK.gold}12`,
                      color:      minutesUntil <= 30 ? "#ef4444"   : DARK.gold,
                    }}
                  >
                    {minutesUntil <= 60
                      ? `En ${minutesUntil} minutos`
                      : `En ${Math.round(minutesUntil / 60)}h ${minutesUntil % 60}min`}
                  </div>
                )}
              </div>
            )}

            {/* Insights */}
            {insights.map((ins) => {
              const urgColor = URGENCY_COLORS[ins.urgency]
              return (
                <div
                  key={ins.id}
                  className="rounded-xl p-3.5"
                  style={{
                    background: `${urgColor}08`,
                    border:     `1px solid ${urgColor}22`,
                  }}
                >
                  <p className="text-xs" style={{ color: DARK.text2 }}>{ins.message}</p>
                  {ins.action && (
                    <Link
                      href={ins.action.href}
                      onClick={() => setOpen(false)}
                      className="text-[11px] mt-1.5 inline-block font-medium"
                      style={{ color: urgColor }}
                    >
                      {ins.action.label} →
                    </Link>
                  )}
                </div>
              )
            })}

            {/* Quick link to full calendar */}
            <Link
              href="/calendar"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-medium"
              style={{ background: `${DARK.gold}15`, color: DARK.gold, border: `1px solid ${DARK.gold}25` }}
            >
              Ver agenda completa →
            </Link>
          </div>
        </div>
      )}

      {/* Floating pill — mobile only */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed z-30 md:hidden flex items-center gap-1.5 px-3 py-2 rounded-full transition-all active:scale-95"
        style={{
          left:       "16px",
          bottom:     `calc(72px + env(safe-area-inset-bottom, 0px))`,
          background: open ? DARK.surface : `${DARK.gold}18`,
          border:     `1px solid ${DARK.gold}35`,
          backdropFilter: "blur(8px)",
        }}
      >
        <div
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ background: DARK.gold, animation: "alma-breathe 3s ease-in-out infinite" }}
        />
        <span className="text-[9px] font-semibold tracking-widest" style={{ color: DARK.gold, letterSpacing: "0.14em" }}>
          ALMA
        </span>
        {insights.length > 0 && (
          <span
            className="w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center"
            style={{ background: insights[0].urgency === "high" ? "#ef4444" : DARK.gold, color: "#111009" }}
          >
            {insights.length}
          </span>
        )}
      </button>
    </>
  )
}
