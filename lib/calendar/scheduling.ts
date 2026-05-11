import type { Appointment, SchedulingInsight } from "@/types/calendar"
import type { Lead } from "@/types/lead"
import { APPT_TYPE_LABELS } from "@/types/calendar"

// ─── Conflict detection ───────────────────────────────────────

export function detectConflicts(appointments: Appointment[]): SchedulingInsight[] {
  const insights: SchedulingInsight[] = []
  const active = appointments.filter((a) =>
    a.status === "scheduled" || a.status === "confirmed"
  )

  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      const a = active[i]
      const b = active[j]
      const aStart = new Date(a.startAt).getTime()
      const aEnd   = new Date(a.endAt).getTime()
      const bStart = new Date(b.startAt).getTime()
      const bEnd   = new Date(b.endAt).getTime()

      if (aStart < bEnd && aEnd > bStart) {
        insights.push({
          id:      `conflict-${a.id}-${b.id}`,
          type:    "conflict",
          urgency: "high",
          message: `Conflicto: "${a.title}" se superpone con "${b.title}"`,
          action:  { label: "Ver agenda", href: "/calendar" },
        })
      }
    }
  }

  return insights
}

// ─── Gap detection (leads without upcoming appointment) ───────

export function detectFollowUpGaps(
  leads: Lead[],
  appointments: Appointment[]
): SchedulingInsight[] {
  const insights: SchedulingInsight[] = []
  const now        = Date.now()
  const future     = appointments.filter((a) => new Date(a.startAt).getTime() > now)
  const leadWithAppt = new Set(future.map((a) => a.leadId).filter(Boolean))

  const PIPELINE_WITH_URGENCY: Lead["status"][] = ["negotiation", "visiting"]
  const STALE_DAYS = { negotiation: 2, visiting: 3, contacted: 5, new: 7 }

  leads
    .filter((l) => l.status !== "closed" && !leadWithAppt.has(l.id))
    .forEach((lead) => {
      const lastContact = lead.lastContactAt ? new Date(lead.lastContactAt).getTime() : new Date(lead.createdAt).getTime()
      const daysSince   = Math.floor((now - lastContact) / 86400000)
      const threshold   = STALE_DAYS[lead.status as keyof typeof STALE_DAYS] ?? 7

      if (daysSince >= threshold) {
        const isUrgent = PIPELINE_WITH_URGENCY.includes(lead.status)
        insights.push({
          id:       `gap-${lead.id}`,
          type:     "gap",
          urgency:  isUrgent ? "high" : "medium",
          message:  `${lead.name} lleva ${daysSince}d sin cita agendada (${lead.status === "negotiation" ? "en negociación" : lead.status === "visiting" ? "visitando" : "sin contacto"})`,
          leadId:   lead.id,
          leadName: lead.name,
          action:   { label: "Agendar cita", href: "/calendar" },
        })
      }
    })

  return insights.sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 }
    return order[a.urgency] - order[b.urgency]
  }).slice(0, 5)
}

// ─── Optimal time suggestions ─────────────────────────────────

export function suggestOptimalSlots(
  appointments: Appointment[],
  targetDate: Date = new Date()
): Array<{ hour: number; label: string }> {
  const date    = new Date(targetDate)
  date.setHours(0, 0, 0, 0)
  const dayEnd  = new Date(date)
  dayEnd.setHours(23, 59, 59)

  const dayAppts = appointments.filter((a) => {
    const s = new Date(a.startAt)
    return s >= date && s <= dayEnd
  })

  const busyHours = new Set<number>()
  dayAppts.forEach((a) => {
    const s = new Date(a.startAt).getHours()
    const e = new Date(a.endAt).getHours()
    for (let h = s; h <= e; h++) busyHours.add(h)
  })

  const PREFERRED = [9, 10, 11, 15, 16, 17]  // real estate sweet spots
  return PREFERRED
    .filter((h) => !busyHours.has(h))
    .slice(0, 3)
    .map((h) => ({
      hour:  h,
      label: `${h}:00 ${h < 12 ? "AM" : "PM"}`,
    }))
}

// ─── Today's schedule intelligence ───────────────────────────

export interface DayIntelligence {
  totalAppts:      number
  nextAppt:        Appointment | null
  minutesUntilNext: number | null
  busyHours:       number[]
  freeSlots:       Array<{ startHour: number; endHour: number }>
  insights:        SchedulingInsight[]
}

export function analyzeDaySchedule(
  appointments: Appointment[],
  leads: Lead[]
): DayIntelligence {
  const now   = Date.now()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayEnd = new Date(today)
  todayEnd.setHours(23, 59, 59)

  const todayAppts = appointments
    .filter((a) => {
      const s = new Date(a.startAt)
      return s >= today && s <= todayEnd
    })
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())

  const nextAppt = todayAppts.find((a) => new Date(a.startAt).getTime() > now) ?? null
  const minutesUntilNext = nextAppt
    ? Math.round((new Date(nextAppt.startAt).getTime() - now) / 60000)
    : null

  const busyHours: number[] = []
  todayAppts.forEach((a) => {
    const s = new Date(a.startAt).getHours()
    const e = new Date(a.endAt).getHours()
    for (let h = s; h < e; h++) {
      if (!busyHours.includes(h)) busyHours.push(h)
    }
  })

  // Free slots between 8am-8pm
  const freeSlots: Array<{ startHour: number; endHour: number }> = []
  let freeStart: number | null = null
  for (let h = 8; h <= 20; h++) {
    if (!busyHours.includes(h)) {
      if (freeStart === null) freeStart = h
    } else {
      if (freeStart !== null && h - freeStart >= 1) {
        freeSlots.push({ startHour: freeStart, endHour: h })
      }
      freeStart = null
    }
  }
  if (freeStart !== null) freeSlots.push({ startHour: freeStart, endHour: 20 })

  const conflicts = detectConflicts(todayAppts)
  const gaps      = detectFollowUpGaps(leads, appointments).slice(0, 2)

  return {
    totalAppts: todayAppts.length,
    nextAppt,
    minutesUntilNext,
    busyHours,
    freeSlots,
    insights: [...conflicts, ...gaps].slice(0, 4),
  }
}

// ─── Time formatting helpers ──────────────────────────────────

export function formatTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false })
}

export function formatDuration(minutes: number): string {
  if (minutes < 60)  return `${minutes}min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}min` : `${h}h`
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth()    === b.getMonth() &&
    a.getDate()     === b.getDate()
  )
}

export function startOfWeek(date: Date): Date {
  const d   = new Date(date)
  const day = d.getDay()               // 0=Sun
  const mon = day === 0 ? -6 : 1 - day // shift to Monday
  d.setDate(d.getDate() + mon)
  d.setHours(0, 0, 0, 0)
  return d
}

export function getDayRange(date: Date): { from: string; to: string } {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  const end = new Date(date)
  end.setHours(23, 59, 59, 999)
  return { from: start.toISOString(), to: end.toISOString() }
}

export function getWeekRange(date: Date): { from: string; to: string } {
  const mon = startOfWeek(date)
  const sun = new Date(mon)
  sun.setDate(sun.getDate() + 6)
  sun.setHours(23, 59, 59, 999)
  return { from: mon.toISOString(), to: sun.toISOString() }
}

export function getMonthRange(date: Date): { from: string; to: string } {
  const start = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0)
  const end   = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59)
  return { from: start.toISOString(), to: end.toISOString() }
}

// External calendar adapter interface (scaffold for future integrations)
export interface CalendarAdapter {
  name:     string
  isActive: boolean
  push(appointment: Appointment): Promise<string>       // returns externalId
  update(externalId: string, appointment: Appointment): Promise<void>
  remove(externalId: string): Promise<void>
  pull(from: Date, to: Date): Promise<Appointment[]>
}

// MockCalendarAdapter — used until real integrations are connected
export class MockCalendarAdapter implements CalendarAdapter {
  name     = "Mock"
  isActive = false

  async push(appt: Appointment): Promise<string> {
    return `mock-${appt.id}-${Date.now()}`
  }
  async update(): Promise<void> { /* noop */ }
  async remove(): Promise<void> { /* noop */ }
  async pull():   Promise<Appointment[]> { return [] }
}

// Future adapters (uncomment and implement when ready):
// export class GoogleCalendarAdapter implements CalendarAdapter { ... }
// export class OutlookAdapter implements CalendarAdapter { ... }
