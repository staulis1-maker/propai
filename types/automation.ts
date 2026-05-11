// ── Lead Health Scoring ──────────────────────────────────────────

export type LeadHealthStatus = "hot" | "warm" | "cold" | "at_risk"

export interface LeadHealthBreakdown {
  recency:    number  // 0-40 pts — days since last contact
  engagement: number  // 0-30 pts — conversations, notes, data quality
  pipeline:   number  // 0-20 pts — stage in funnel
  clarity:    number  // 0-10 pts — contact + budget info completeness
}

export interface LeadHealth {
  score:          number  // 0-100
  status:         LeadHealthStatus
  breakdown:      LeadHealthBreakdown
  recommendation: string
  lastUpdated:    string  // ISO
}

export const HEALTH_STATUS_LABELS: Record<LeadHealthStatus, string> = {
  hot:     "Caliente",
  warm:    "Activo",
  cold:    "Frío",
  at_risk: "En riesgo",
}

export const HEALTH_STATUS_COLORS: Record<LeadHealthStatus, string> = {
  hot:     "#ef4444",
  warm:    "#f59e0b",
  cold:    "#3b82f6",
  at_risk: "#6b7280",
}

// ── Follow-up Suggestions ────────────────────────────────────────

export type FollowUpUrgency = "critical" | "high" | "medium" | "low"
export type FollowUpAction  = "whatsapp" | "call" | "email" | "visit" | "none"

export interface FollowUpSuggestion {
  id:              string
  reason:          string       // Human-readable reason
  urgency:         FollowUpUrgency
  action:          FollowUpAction
  daysWithoutContact: number
  messageHint?:    string      // Optional hint for message generation
}

export const URGENCY_LABELS: Record<FollowUpUrgency, string> = {
  critical: "Crítico",
  high:     "Alta prioridad",
  medium:   "Prioridad media",
  low:      "Baja prioridad",
}

export const URGENCY_COLORS: Record<FollowUpUrgency, string> = {
  critical: "#ef4444",
  high:     "#f59e0b",
  medium:   "#3b82f6",
  low:      "#6b7280",
}

// ── Message Generation Request ───────────────────────────────────

export type FollowUpMessageTone = "warm" | "professional" | "urgent" | "casual"
export type FollowUpMessageType =
  | "first_contact"
  | "follow_up"
  | "post_visit"
  | "re_engagement"
  | "reminder"
  | "closing"

export interface GenerateFollowUpRequest {
  leadId:      string
  reason:      string
  type:        FollowUpMessageType
  tone:        FollowUpMessageTone
  daysElapsed: number
}

export interface GenerateFollowUpResponse {
  message:     string
  type:        FollowUpMessageType
  channel:     "whatsapp"
  wordCount:   number
}

// ── Automation Architecture (future) ────────────────────────────
// These types define the contract for future automation triggers.
// No automation is active yet — this is the extensible scaffold.

export type AutomationTriggerType =
  | "time_since_contact"
  | "pipeline_stage_change"
  | "lead_created"
  | "message_received"
  | "task_overdue"
  | "weekly_digest"

export type AutomationActionType =
  | "create_task"
  | "send_whatsapp"
  | "send_email"
  | "update_lead_status"
  | "notify_user"

export interface AutomationTrigger {
  type:    AutomationTriggerType
  config:  Record<string, unknown>  // e.g. { days: 7 }
}

export interface AutomationAction {
  type:    AutomationActionType
  config:  Record<string, unknown>
}

export interface AutomationRule {
  id:       string
  name:     string
  enabled:  boolean
  trigger:  AutomationTrigger
  actions:  AutomationAction[]
  cooldown: number  // hours between triggers for same lead
}
