export type AppointmentType   = "visit" | "meeting" | "call" | "followup" | "task" | "block"
export type AppointmentStatus = "scheduled" | "confirmed" | "completed" | "cancelled" | "rescheduled" | "no_show"
export type ReminderType      = "pre_appointment" | "follow_up" | "custom" | "task_due"
export type NotifChannel      = "in_app" | "email" | "push" | "sms"

export const APPT_TYPE_LABELS: Record<AppointmentType, string> = {
  visit:    "Visita propiedad",
  meeting:  "Reunión cliente",
  call:     "Llamada",
  followup: "Follow-up",
  task:     "Tarea",
  block:    "Bloqueo",
}

export const APPT_TYPE_COLORS: Record<AppointmentType, string> = {
  visit:    "#c9a96e",   // gold — visits are the core revenue activity
  meeting:  "#3b82f6",   // blue
  call:     "#22c55e",   // green
  followup: "#8b5cf6",   // purple
  task:     "#6b7280",   // gray
  block:    "#374151",   // dark
}

export const APPT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  scheduled:   "Agendado",
  confirmed:   "Confirmado",
  completed:   "Completado",
  cancelled:   "Cancelado",
  rescheduled: "Reagendado",
  no_show:     "No se presentó",
}

export const APPT_STATUS_COLORS: Record<AppointmentStatus, string> = {
  scheduled:   "#c9a96e",
  confirmed:   "#22c55e",
  completed:   "#6b7280",
  cancelled:   "#ef4444",
  rescheduled: "#f59e0b",
  no_show:     "#9ca3af",
}

export interface Appointment {
  id:           string
  userId:       string
  workspaceId:  string | null
  title:        string
  type:         AppointmentType
  status:       AppointmentStatus
  leadId:       string | null
  listingId:    string | null
  assignedTo:   string | null
  startAt:      string
  endAt:        string
  durationMin:  number
  allDay:       boolean
  location:     string | null
  notes:        string | null
  color:        string | null
  isPrivate:    boolean
  createdAt:    string
  updatedAt:    string
  // hydrated
  leadName?:    string
  listingTitle?: string
}

export interface Reminder {
  id:              string
  userId:          string
  appointmentId:   string | null
  leadId:          string | null
  type:            ReminderType
  title:           string
  body:            string | null
  fireAt:          string
  status:          "pending" | "sent" | "dismissed" | "failed"
  channel:         NotifChannel
  minutesBefore:   number | null
  sentAt:          string | null
  dismissedAt:     string | null
  createdAt:       string
}

export interface Notification {
  id:         string
  userId:     string
  reminderId: string | null
  type:       string
  title:      string
  body:       string | null
  actionUrl:  string | null
  icon:       string | null
  read:       boolean
  readAt:     string | null
  createdAt:  string
}

export interface AppointmentFormData {
  title:      string
  type:       AppointmentType
  startAt:    string          // ISO
  endAt:      string          // ISO
  durationMin: number
  allDay:     boolean
  leadId:     string | null
  listingId:  string | null
  location:   string
  notes:      string
  status:     AppointmentStatus
}

// Alma scheduling insights
export interface SchedulingConflict {
  appointmentId: string
  conflictsWith: string
  message:       string
}

export interface SchedulingInsight {
  id:      string
  type:    "conflict" | "gap" | "suggestion" | "overdue"
  urgency: "high" | "medium" | "low"
  message: string
  leadId?: string
  leadName?: string
  action?: { label: string; href: string }
}

// External calendar adapter interface (for future Google/Outlook sync)
export interface CalendarAdapterEvent {
  externalId:  string
  title:       string
  startAt:     string
  endAt:       string
  description?: string
  location?:   string
}

export type CalendarView = "day" | "week" | "month"
