export type ConversationChannel = "whatsapp" | "email" | "phone" | "in_person" | "other"
export type ConversationStatus  = "active" | "pending_reply" | "closed" | "archived"
export type MessageDirection    = "inbound" | "outbound"
export type MessageStatus       = "draft" | "sent" | "delivered" | "read" | "failed"

export interface Conversation {
  id:             string
  userId:         string
  leadId:         string
  channel:        ConversationChannel
  status:         ConversationStatus
  subject:        string | null
  lastMessageAt:  string | null
  messageCount:   number
  createdAt:      string
  updatedAt:      string

  // Joined (populated when fetching with lead)
  leadName?:  string
  leadPhone?: string
  leadEmail?: string
}

export interface Message {
  id:             string
  conversationId: string
  userId:         string
  direction:      MessageDirection
  content:        string
  channel:        ConversationChannel
  status:         MessageStatus
  externalId:     string | null
  isAiGenerated:  boolean
  createdAt:      string
}

export interface LeadMemoryEntry {
  id:        string
  leadId:    string
  userId:    string
  key:       string
  value:     Record<string, unknown>
  source:    "manual" | "ai_extracted" | "system"
  createdAt: string
}

export const CHANNEL_LABELS: Record<ConversationChannel, string> = {
  whatsapp:    "WhatsApp",
  email:       "Email",
  phone:       "Llamada",
  in_person:   "Presencial",
  other:       "Otro",
}

export const CHANNEL_ICONS: Record<ConversationChannel, string> = {
  whatsapp:  "💬",
  email:     "✉️",
  phone:     "📞",
  in_person: "🤝",
  other:     "•",
}

export const STATUS_LABELS: Record<ConversationStatus, string> = {
  active:        "Activa",
  pending_reply: "Sin responder",
  closed:        "Cerrada",
  archived:      "Archivada",
}
