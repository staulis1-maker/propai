import type { Lead } from "@/types/lead"
import type { Conversation } from "@/types/conversation"
import type { Task } from "@/types/task"
import type {
  LeadHealth, LeadHealthStatus, LeadHealthBreakdown, FollowUpSuggestion, FollowUpUrgency
} from "@/types/automation"

function daysSince(dateStr: string | null): number {
  if (!dateStr) return 9999
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24))
}

// ── Recency score (0–40) ─────────────────────────────────────────
// Measures how recently the broker contacted the lead.
function recencyScore(lead: Lead, conversations: Conversation[]): number {
  const lastConvAt = conversations
    .map((c) => c.lastMessageAt)
    .filter(Boolean)
    .sort()
    .at(-1) ?? null

  const lastContact = lastConvAt ?? lead.lastContactAt
  const days = daysSince(lastContact)

  if (days === 0)  return 40
  if (days <= 1)   return 38
  if (days <= 3)   return 32
  if (days <= 7)   return 22
  if (days <= 14)  return 12
  if (days <= 30)  return 5
  return 0
}

// ── Engagement score (0–30) ──────────────────────────────────────
// Measures depth of relationship and data quality.
function engagementScore(lead: Lead, conversations: Conversation[]): number {
  let score = 0
  if (conversations.length > 0)  score += 10
  if (conversations.length > 2)  score += 5
  if (lead.notes.length > 20)    score += 5
  if (lead.budgetMin || lead.budgetMax) score += 5
  if (lead.interestType)         score += 5
  return score
}

// ── Pipeline score (0–20) ────────────────────────────────────────
// Measures how far into the funnel the lead is.
function pipelineScore(lead: Lead): number {
  const scores: Record<Lead["status"], number> = {
    new:         5,
    contacted:   10,
    visiting:    15,
    negotiation: 20,
    closed:      0,
  }
  return scores[lead.status]
}

// ── Clarity score (0–10) ─────────────────────────────────────────
// Measures how complete the lead profile is.
function clarityScore(lead: Lead): number {
  let score = 0
  if (lead.email)                score += 2
  if (lead.phone)                score += 2
  if (lead.budgetMin || lead.budgetMax) score += 3
  if (lead.interestCommune)      score += 3
  return score
}

// ── Health status from score ─────────────────────────────────────
function statusFromScore(score: number): LeadHealthStatus {
  if (score >= 75) return "hot"
  if (score >= 50) return "warm"
  if (score >= 25) return "cold"
  return "at_risk"
}

const RECOMMENDATIONS: Record<LeadHealthStatus, string> = {
  hot:     "Lead muy activo — mantén el momentum con contacto frecuente.",
  warm:    "Buen ritmo. Un seguimiento esta semana puede avanzar el cierre.",
  cold:    "Sin contacto reciente. Alma sugiere reactivar con mensaje personalizado.",
  at_risk: "Lead en riesgo de perderse. Contacto urgente recomendado.",
}

// ── Main scoring function ────────────────────────────────────────
export function computeLeadHealth(
  lead: Lead,
  conversations: Conversation[] = [],
  _tasks: Task[] = []
): LeadHealth {
  if (lead.status === "closed") {
    return {
      score: 100,
      status: "hot",
      breakdown: { recency: 40, engagement: 30, pipeline: 20, clarity: 10 },
      recommendation: "Lead cerrado exitosamente.",
      lastUpdated: new Date().toISOString(),
    }
  }

  const breakdown: LeadHealthBreakdown = {
    recency:    recencyScore(lead, conversations),
    engagement: engagementScore(lead, conversations),
    pipeline:   pipelineScore(lead),
    clarity:    clarityScore(lead),
  }

  const score  = breakdown.recency + breakdown.engagement + breakdown.pipeline + breakdown.clarity
  const status = statusFromScore(score)

  return {
    score,
    status,
    breakdown,
    recommendation: RECOMMENDATIONS[status],
    lastUpdated: new Date().toISOString(),
  }
}

// ── Follow-up suggestion engine ──────────────────────────────────
export function computeFollowUpSuggestions(
  lead: Lead,
  conversations: Conversation[]
): FollowUpSuggestion[] {
  if (lead.status === "closed") return []

  const suggestions: FollowUpSuggestion[] = []
  const lastConvAt = conversations.map((c) => c.lastMessageAt).filter(Boolean).sort().at(-1) ?? null
  const lastContact = lastConvAt ?? lead.lastContactAt
  const days = daysSince(lastContact)

  // Never contacted
  if (!lead.lastContactAt && conversations.length === 0) {
    suggestions.push({
      id:                 "never_contacted",
      reason:             "Lead nuevo sin primer contacto.",
      urgency:            "high",
      action:             "whatsapp",
      daysWithoutContact: 0,
      messageHint:        "Saluda y preséntate. Menciona que viste su consulta y estás disponible para ayudar.",
    })
  }

  // Negotiation stalling
  if (lead.status === "negotiation" && days >= 2) {
    suggestions.push({
      id:                 "negotiation_stall",
      reason:             `${days}d en negociación sin avance. El momentum es clave en esta etapa.`,
      urgency:            days >= 5 ? "critical" : "high",
      action:             "call",
      daysWithoutContact: days,
      messageHint:        "Pregunta si tiene dudas sobre la oferta. Ofrece una llamada corta para resolver.",
    })
  }

  // General staleness
  if (days >= 14 && lead.status !== "negotiation") {
    suggestions.push({
      id:                 "long_silence",
      reason:             `${days} días sin contacto. Lead puede estar evaluando otras opciones.`,
      urgency:            days >= 21 ? "critical" : "high",
      action:             "whatsapp",
      daysWithoutContact: days,
      messageHint:        "Reengagement cordial. Comparte una propiedad nueva que coincida con su perfil.",
    })
  } else if (days >= 7 && !suggestions.find((s) => s.id === "negotiation_stall")) {
    suggestions.push({
      id:                 "weekly_followup",
      reason:             `${days} días desde el último contacto.`,
      urgency:            "medium",
      action:             "whatsapp",
      daysWithoutContact: days,
      messageHint:        "Seguimiento natural. Pregunta si sigue buscando y si quieres mostrarle algo nuevo.",
    })
  }

  // Post-visit
  if (lead.status === "visiting" && days >= 3) {
    suggestions.push({
      id:                 "post_visit",
      reason:             `Lead en etapa "Visitando" con ${days}d sin respuesta.`,
      urgency:            "medium",
      action:             "whatsapp",
      daysWithoutContact: days,
      messageHint:        "Pregunta qué le pareció la propiedad. ¿Tiene dudas? ¿Le gustaría ver otra opción?",
    })
  }

  // Sort by urgency
  const urgencyOrder: Record<FollowUpUrgency, number> = { critical: 0, high: 1, medium: 2, low: 3 }
  return suggestions.sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]).slice(0, 3)
}
