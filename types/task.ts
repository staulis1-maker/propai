export type TaskType   = "followup" | "call" | "visit" | "other"
export type TaskStatus = "pending"  | "done" | "cancelled"

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  followup: "Seguimiento",
  call:     "Llamada",
  visit:    "Visita",
  other:    "Otro",
}

export const TASK_TYPE_ICONS: Record<TaskType, string> = {
  followup: "→",
  call:     "📞",
  visit:    "🏠",
  other:    "•",
}

export interface Task {
  id:          string
  userId:      string
  leadId:      string | null
  listingId:   string | null

  title:       string
  description: string
  type:        TaskType
  status:      TaskStatus
  dueAt:       string

  createdAt:   string

  // Joined (optional — populated when fetching with lead)
  leadName?: string
}

export interface TaskFormData {
  title:       string
  description: string
  type:        TaskType
  dueAt:       string  // ISO string
  leadId:      string
  listingId:   string
}
