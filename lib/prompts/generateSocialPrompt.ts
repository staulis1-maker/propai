import type { PropertyFormData } from "@/types/property"
import type { GeneratedContent } from "@/types/listing"

function formatPrice(price: number, currency: "CLP" | "UF"): string {
  if (currency === "UF") return `${price.toLocaleString("es-CL")} UF`
  return `$${price.toLocaleString("es-CL")} CLP`
}

const AMENITY_LABELS: Record<string, string> = {
  piscina:      "piscina",
  gimnasio:     "gimnasio",
  quincho:      "quincho",
  terraza:      "terraza",
  jardin:       "jardín privado",
  bodega:       "bodega",
  conserjeria:  "conserjería 24h",
  ascensor:     "ascensor",
  sala_eventos: "sala de eventos",
  juegos_ninos: "juegos infantiles",
}

export function generateSocialPrompt(
  data: PropertyFormData,
  main: Pick<GeneratedContent, "title" | "description" | "highlights">
): string {
  const price    = formatPrice(data.price, data.currency)
  const type     = data.type === "departamento" ? "departamento" : data.type
  const op       = data.operation === "venta" ? "en venta" : "en arriendo"
  const amenities = data.amenities.map((a) => AMENITY_LABELS[a] ?? a).join(", ") || "sin amenities adicionales"

  return `Eres Alma, la IA de marketing inmobiliario de PropAI. Ya generaste la ficha principal de esta propiedad. Ahora genera versiones adaptadas para cada plataforma de marketing.

PROPIEDAD:
${type} ${op} | ${data.commune} | ${price}
${data.squareMeters} m² · ${data.bedrooms} dorm · ${data.bathrooms} baños · ${data.parkingSpots} est.
Amenities: ${amenities}

FICHA PRINCIPAL (mantén consistencia):
Título: "${main.title}"
Descripción: "${main.description.slice(0, 200)}..."
Highlights: ${main.highlights.slice(0, 3).map((h) => `"${h}"`).join(", ")}

INSTRUCCIONES POR PLATAFORMA:

instagram: Caption visual-first. Empieza con el elemento más aspiracional (vista, amenity premium, ubicación). Máximo 3 emojis relevantes. Termina con 5-7 hashtags inmobiliarios chilenos relevantes en una línea nueva. 80-110 palabras.

facebook: Post de Facebook optimizado para link preview. Primera oración es un gancho (pregunta o afirmación impactante). Información clave de forma natural. Cierre con CTA claro. Sin hashtags. 100-130 palabras.

linkedin: Post profesional con ángulo de inversión o mercado. Datos precisos (m², precio UF, ubicación). Tono analítico. Máximo 1 emoji. Ideal para inversores o profesionales. 100-130 palabras.

whatsapp: Mensaje personal para compartir por WhatsApp. Tono cálido y directo como si lo enviara el corredor a un contacto. Muy conciso. Incluye precio, tipo, sector y contacto implícito. 40-60 palabras.

adCopy: Texto para anuncio en Facebook Ads o Google Ads. Primera línea: headline de máx 40 chars. Segunda línea: descripción de 2 oraciones con los 2 atributos más relevantes + precio. Sin emojis. Directo y orientado a conversión.

emailSubject: Asunto de email. Máximo 50 caracteres. Intrigante pero no clickbait. Incluye un dato concreto (precio o m²). Sin exclamaciones.

emailBody: Cuerpo del email profesional. Saludo breve, párrafo 1 con propuesta de valor, párrafo 2 con características clave y precio, cierre con CTA para agendar visita. Entre 130-160 palabras.

Responde ÚNICAMENTE con JSON válido. Sin markdown, sin texto adicional:

{
  "instagram": "...",
  "facebook": "...",
  "linkedin": "...",
  "whatsapp": "...",
  "adCopy": "...",
  "emailSubject": "...",
  "emailBody": "..."
}`
}
