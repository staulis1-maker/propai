export type BetaInviteStatus = "pending" | "used" | "expired" | "cancelled"
export type FeedbackType    = "bug" | "feature" | "general"
export type FeedbackStatus  = "new" | "reviewed" | "resolved"
export type WaitlistStatus  = "pending" | "approved" | "rejected" | "invited"

export interface AdminUser {
  id:            string
  email:         string
  displayName:   string | null
  plan:          string
  planStatus:    string
  usedThisMonth: number
  monthlyLimit:  number
  createdAt:     string
  lastSignIn:    string | null
}

export interface PlatformStats {
  totalUsers:       number
  newUsersLast7d:   number
  totalWorkspaces:  number
  totalGenerations: number
  proSubscribers:   number
  starterUsers:     number
  generationsToday: number
  feedbackUnread:   number
  waitlistPending:  number
}

export interface BetaInvite {
  id:             string
  token:          string
  email:          string | null
  notes:          string | null
  status:         BetaInviteStatus
  createdBy:      string | null
  createdAt:      string
  expiresAt:      string
  usedAt:         string | null
  usedByUserId:   string | null
}

export interface WaitlistEntry {
  id:          string
  email:       string
  name:        string | null
  company:     string | null
  reason:      string | null
  status:      WaitlistStatus
  priority:    number
  createdAt:   string
  reviewedAt:  string | null
}

export interface FeedbackEntry {
  id:        string
  userId:    string | null
  userEmail: string | null
  type:      FeedbackType
  rating:    number | null
  message:   string
  page:      string | null
  status:    FeedbackStatus
  createdAt: string
}

export const FEEDBACK_TYPE_LABELS: Record<FeedbackType, string> = {
  bug:     "Bug",
  feature: "Sugerencia",
  general: "General",
}

export const FEEDBACK_TYPE_COLORS: Record<FeedbackType, string> = {
  bug:     "#ef4444",
  feature: "#3b82f6",
  general: "#6b7280",
}

export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
  new:      "Nuevo",
  reviewed: "Revisado",
  resolved: "Resuelto",
}
