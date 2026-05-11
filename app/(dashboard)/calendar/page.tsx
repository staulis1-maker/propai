"use client"

import { useState, useEffect, useCallback } from "react"
import type { Appointment, CalendarView } from "@/types/calendar"
import type { Lead } from "@/types/lead"
import { DayView }               from "@/components/calendar/DayView"
import { WeekView }              from "@/components/calendar/WeekView"
import { MonthView }             from "@/components/calendar/MonthView"
import { AlmaSchedulingPanel }   from "@/components/calendar/AlmaSchedulingPanel"
import { AppointmentModal }      from "@/components/calendar/AppointmentModal"
import { analyzeDaySchedule, getWeekRange, startOfWeek, isSameDay } from "@/lib/calendar/scheduling"

const MONTH_ES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]

const VIEW_LABELS: Record<CalendarView, string> = {
  day:   "Día",
  week:  "Semana",
  month: "Mes",
}

function buildRange(view: CalendarView, date: Date): { from: string; to: string } {
  if (view === "day") {
    const from = new Date(date); from.setHours(0, 0, 0, 0)
    const to   = new Date(date); to.setHours(23, 59, 59, 999)
    return { from: from.toISOString(), to: to.toISOString() }
  }
  if (view === "week") {
    return getWeekRange(date)
  }
  // month
  const from = new Date(date.getFullYear(), date.getMonth(), 1)
  const to   = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
  return { from: from.toISOString(), to: to.toISOString() }
}

function navigate(view: CalendarView, date: Date, dir: -1 | 1): Date {
  const d = new Date(date)
  if (view === "day")   { d.setDate(d.getDate() + dir); return d }
  if (view === "week")  { d.setDate(d.getDate() + dir * 7); return d }
  d.setMonth(d.getMonth() + dir)
  return d
}

function headerLabel(view: CalendarView, date: Date): string {
  if (view === "day") {
    return `${date.getDate()} ${MONTH_ES[date.getMonth()]} ${date.getFullYear()}`
  }
  if (view === "week") {
    const mon = startOfWeek(date)
    const sun = new Date(mon); sun.setDate(sun.getDate() + 6)
    if (mon.getMonth() === sun.getMonth()) {
      return `${mon.getDate()}–${sun.getDate()} ${MONTH_ES[mon.getMonth()]} ${mon.getFullYear()}`
    }
    return `${mon.getDate()} ${MONTH_ES[mon.getMonth()]} – ${sun.getDate()} ${MONTH_ES[sun.getMonth()]} ${sun.getFullYear()}`
  }
  return `${MONTH_ES[date.getMonth()]} ${date.getFullYear()}`
}

export default function CalendarPage() {
  const [view,         setView]         = useState<CalendarView>("week")
  const [date,         setDate]         = useState(new Date())
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [leads,        setLeads]        = useState<Lead[]>([])
  const [loading,      setLoading]      = useState(true)

  // Modal state
  const [modalOpen,    setModalOpen]    = useState(false)
  const [modalInitial, setModalInitial] = useState<Partial<Appointment> & { startAt?: string } | undefined>()
  const [editingId,    setEditingId]    = useState<string | null>(null)

  // Load appointments for current view range
  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { from, to } = buildRange(view, date)
      const res = await fetch(`/api/appointments?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)
      if (res.ok) {
        const data = await res.json()
        setAppointments(data.appointments ?? [])
      }
    } finally {
      setLoading(false)
    }
  }, [view, date])

  // Load leads once for modal
  useEffect(() => {
    fetch("/api/leads?limit=100")
      .then((r) => r.ok ? r.json() : { leads: [] })
      .then((d) => setLeads(d.leads ?? []))
      .catch(() => {})
  }, [])

  useEffect(() => { load() }, [load])

  // Also load today's appointments for AlmaPanel when in week/month view
  const [todayAppts, setTodayAppts] = useState<Appointment[]>([])
  useEffect(() => {
    const from = new Date(); from.setHours(0, 0, 0, 0)
    const to   = new Date(); to.setHours(23, 59, 59, 999)
    fetch(`/api/appointments?from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}`)
      .then((r) => r.ok ? r.json() : { appointments: [] })
      .then((d) => setTodayAppts(d.appointments ?? []))
      .catch(() => {})
  }, [appointments])

  const intel = analyzeDaySchedule(todayAppts, [])

  function openNew(startAt?: string) {
    setEditingId(null)
    setModalInitial(startAt ? { startAt } : undefined)
    setModalOpen(true)
  }

  function openEdit(appt: Appointment) {
    setEditingId(appt.id)
    setModalInitial(appt)
    setModalOpen(true)
  }

  async function handleSave(data: Record<string, unknown>) {
    if (editingId) {
      await fetch(`/api/appointments/${editingId}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(data),
      })
    } else {
      await fetch("/api/appointments", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(data),
      })
    }
    setModalOpen(false)
    load()
  }

  async function handleDelete() {
    if (!editingId) return
    await fetch(`/api/appointments/${editingId}`, { method: "DELETE" })
    setModalOpen(false)
    load()
  }

  async function handleDrop(apptId: string, newStartIso: string) {
    const appt = appointments.find((a) => a.id === apptId)
    if (!appt) return
    const newEnd = new Date(new Date(newStartIso).getTime() + appt.durationMin * 60000).toISOString()
    await fetch(`/api/appointments/${apptId}/reschedule`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ startAt: newStartIso, endAt: newEnd }),
    })
    load()
  }

  function handleDayClick(d: Date) {
    setDate(d)
    setView("day")
  }

  function handleNewAppt(startHour?: number) {
    if (startHour !== undefined) {
      const d = new Date(date)
      d.setHours(startHour, 0, 0, 0)
      openNew(d.toISOString())
    } else {
      openNew()
    }
  }

  const isToday = isSameDay(date, new Date())

  return (
    <div className="flex h-full" style={{ background: "var(--bg)" }}>

      {/* ── Main content ─────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header / toolbar */}
        <div
          className="flex items-center gap-3 px-6 py-4 shrink-0"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          {/* Date navigation */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setDate((d) => navigate(view, d, -1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-3)" }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => setDate(new Date())}
              className="px-3 h-8 rounded-lg text-xs font-medium transition-colors"
              style={{
                background: isToday ? "var(--gold-subtle)" : "var(--surface)",
                border:     `1px solid ${isToday ? "var(--gold-dim)" : "var(--border)"}`,
                color:      isToday ? "var(--gold)" : "var(--text-3)",
              }}
            >
              Hoy
            </button>
            <button
              onClick={() => setDate((d) => navigate(view, d, 1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-3)" }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Period label */}
          <h1 className="text-base font-semibold flex-1" style={{ color: "var(--text-1)" }}>
            {headerLabel(view, date)}
            {loading && <span className="ml-2 text-xs font-normal" style={{ color: "var(--text-4)" }}>...</span>}
          </h1>

          {/* View switcher */}
          <div
            className="flex rounded-lg overflow-hidden"
            style={{ border: "1px solid var(--border)" }}
          >
            {(["day", "week", "month"] as CalendarView[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className="px-3 h-8 text-xs font-medium transition-colors"
                style={{
                  background: view === v ? "var(--gold)" : "var(--surface)",
                  color:      view === v ? "#111009"     : "var(--text-3)",
                  borderLeft: v !== "day" ? "1px solid var(--border)" : "none",
                }}
              >
                {VIEW_LABELS[v]}
              </button>
            ))}
          </div>

          {/* New appointment */}
          <button
            onClick={() => openNew()}
            className="flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-medium transition-opacity hover:opacity-90"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Nueva cita
          </button>
        </div>

        {/* Calendar views */}
        <div className="flex-1 overflow-hidden px-6 py-4">
          {view === "day" && (
            <DayView
              date={date}
              appointments={appointments}
              onSlotClick={(iso) => openNew(iso)}
              onApptClick={openEdit}
              onDrop={handleDrop}
            />
          )}
          {view === "week" && (
            <WeekView
              date={date}
              appointments={appointments}
              onSlotClick={(iso) => openNew(iso)}
              onApptClick={openEdit}
              onDrop={handleDrop}
            />
          )}
          {view === "month" && (
            <MonthView
              date={date}
              appointments={appointments}
              onDayClick={handleDayClick}
              onApptClick={openEdit}
            />
          )}
        </div>
      </div>

      {/* ── Alma sidebar ─────────────────────────── */}
      <div
        className="w-72 shrink-0 overflow-y-auto p-5"
        style={{
          borderLeft:  "1px solid var(--border)",
          background:  "var(--bg)",
          height:      "100%",
        }}
      >
        <AlmaSchedulingPanel
          insights={intel.insights}
          nextAppt={intel.nextAppt}
          minutesUntil={intel.minutesUntilNext}
          todayTotal={intel.totalAppts}
          freeSlots={intel.freeSlots}
          onNewAppt={handleNewAppt}
        />
      </div>

      {/* Appointment modal */}
      <AppointmentModal
        open={modalOpen}
        initial={modalInitial}
        leads={leads}
        onSave={handleSave}
        onDelete={editingId ? handleDelete : undefined}
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}
