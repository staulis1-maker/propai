export type LeadStatus = "new" | "contacted" | "visiting" | "negotiation" | "closed"

export type LeadSource =
  | "portal_inmobiliario"
  | "yapo"
  | "toctoc"
  | "instagram"
  | "facebook"
  | "referral"
  | "whatsapp"
  | "email"
  | "other"

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new:         "Nuevo",
  contacted:   "Contactado",
  visiting:    "Visitando",
  negotiation: "Negociación",
  closed:      "Cerrado",
}

export const LEAD_STATUS_ORDER: LeadStatus[] = [
  "new",
  "contacted",
  "visiting",
  "negotiation",
  "closed",
]

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = {
  new:         "#6b7280",
  contacted:   "#3b82f6",
  visiting:    "#f59e0b",
  negotiation: "#8b5cf6",
  closed:      "#22c55e",
}

export interface Lead {
  id:      string
  userId:  string

  // Contact
  name:  string
  email: string | null
  phone: string | null

  // Pipeline
  status: LeadStatus

  // Property interest
  interestType:          "buy" | "rent" | null
  interestCommune:       string | null
  budgetMin:             number | null
  budgetMax:             number | null
  currency:              "UF" | "CLP"
  propertyTypeInterest:  string | null

  // Meta
  source:  string | null
  tags:    string[]
  notes:   string

  // Timestamps
  lastContactAt: string | null
  createdAt:     string
  updatedAt:     string
}

export interface LeadNote {
  id:        string
  leadId:    string
  userId:    string
  content:   string
  createdAt: string
}

export interface LeadFormData {
  name:                 string
  email:                string
  phone:                string
  status:               LeadStatus
  interestType:         "buy" | "rent" | ""
  interestCommune:      string
  budgetMin:            string
  budgetMax:            string
  currency:             "UF" | "CLP"
  propertyTypeInterest: string
  source:               string
  notes:                string
}
