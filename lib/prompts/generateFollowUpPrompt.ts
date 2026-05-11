import type { Lead } from "@/types/lead"
import type { Conversation } from "@/types/conversation"
import type { GenerateFollowUpRequest } from "@/types/automation"

function formatBudget(lead: Lead): string {
  if (!lead.budgetMin && !lead.budgetMax) return "no especificado"
  if (lead.budgetMin && lead.budgetMax)
    return `${lead.budgetMin.toLocaleString("es-CL")} – ${lead.budgetMax.toLocaleString("es-CL")} ${lead.currency}`
  return lead.budgetMax
    ? `hasta ${lead.budgetMax.toLocaleString("es-CL")} ${lead.currency}`
    : `desde ${lead.budgetMin!.toLocaleString("es-CL")} ${lead.currency}`
}

const TYPE_INSTRUCTIONS: Record<GenerateFollowUpRequest["type"], string> = {
  first_contact:  "Es el primer mensaje al lead. Saluda, preséntate como su corredor, sé amable y abre la conversación.",
  follow_up:      "Es un seguimiento. Retoma la conversación de forma natural sin sonar a recordatorio corporativo.",
  post_visit:     "El lead acaba de ver una propiedad. Pregunta qué le pareció, si tiene dudas, si necesita ver otra.",
  re_engagement:  "El lead lleva tiempo sin responder. Reactiva con algo de valor: nueva propiedad, info de mercado.",
  reminder:       "Recordatorio gentil sobre algo pendiente: una visita, un documento, una decisión.",
  closing:        "Ayuda a cerrar. Pregunta si está listo para avanzar, resuelve dudas finales.",
}

const TONE_INSTRUCTIONS: Record<GenerateFollowUpRequest["tone"], string> = {
  warm:         "Usa un tono cálido y cercano, como si fuera un amigo de confianza.",
  professional: "Profesional pero humano. No frío, no corporativo.",
  urgent:       "Transmite cierta urgencia sin presionar. Natural, no agresivo.",
  casual:       "Muy casual y relajado, como si fuera un colega.",
}

export function generateFollowUpPrompt(
  lead: Lead,
  request: GenerateFollowUpRequest,
  conversations: Conversation[]
): string {
  const interestType = lead.interestType === "buy" ? "compra" : lead.interestType === "rent" ? "arriendo" : "interés"
  const hasConversations = conversations.length > 0

  return `Eres un corredor de propiedades chileno. Debes escribir un mensaje de WhatsApp para enviar a un cliente.

PERFIL DEL LEAD:
- Nombre: ${lead.name}
- Operación de interés: ${interestType}
- Comuna de interés: ${lead.interestCommune ?? "por definir"}
- Presupuesto: ${formatBudget(lead)}
- Fuente: ${lead.source ?? "desconocida"}
- Estado en pipeline: ${lead.status}
- Días sin contacto: ${request.daysElapsed}
- ¿Tiene historial de conversaciones?: ${hasConversations ? "Sí" : "No"}
${lead.notes ? `- Notas del corredor: ${lead.notes}` : ""}

TIPO DE MENSAJE: ${TYPE_INSTRUCTIONS[request.type]}
TONO: ${TONE_INSTRUCTIONS[request.tone]}
CONTEXTO: ${request.reason}

INSTRUCCIONES:
- Escribe en español chileno natural. Usa "usted" si el tono es profesional, "tú" si es casual.
- Máximo 80 palabras. Sin emojis excepto 1 al final si el tono es warm/casual.
- NO uses frases corporativas como "No dude en contactarme", "Estimado cliente", "Espero su respuesta".
- El mensaje debe sonar como lo escribió un humano real, no un CRM.
- Incluye el nombre del lead al inicio.
- Cierra con una pregunta abierta o siguiente paso claro.

Devuelve SOLO el texto del mensaje. Nada más.`
}
