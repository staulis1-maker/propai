import type { PropertyFormData } from "@/types/property"

const PROPERTY_LABELS: Record<string, string> = {
  casa: "casa",
  departamento: "departamento",
  oficina: "oficina",
  local_comercial: "local comercial",
  terreno: "terreno",
  bodega: "bodega",
}

const AMENITY_LABELS: Record<string, string> = {
  piscina: "piscina",
  gimnasio: "gimnasio",
  quincho: "quincho",
  terraza: "terraza",
  jardin: "jardín privado",
  bodega: "bodega de almacenamiento",
  conserjeria: "conserjería 24 horas",
  ascensor: "ascensor",
  sala_eventos: "sala de eventos",
  juegos_ninos: "área de juegos infantiles",
}

function formatPrice(price: number, currency: "CLP" | "UF"): string {
  if (currency === "UF") return `${price.toLocaleString("es-CL")} UF`
  return `$${price.toLocaleString("es-CL")} CLP`
}

export function generateListingPrompt(data: PropertyFormData): string {
  const type = PROPERTY_LABELS[data.type] ?? data.type
  const op = data.operation === "venta" ? "en venta" : "en arriendo"
  const price = formatPrice(data.price, data.currency)
  const amenities = data.amenities.length > 0
    ? data.amenities.map((a) => AMENITY_LABELS[a] ?? a).join(", ")
    : "sin amenities adicionales"

  return `Eres el redactor inmobiliario más experimentado del mercado chileno. Tu trabajo es crear contenido de marketing que convierta: que haga que el lector quiera llamar, agendar una visita y finalmente comprar o arrendar.

FILOSOFÍA DE ESCRITURA:
- Escribe como lo haría un corredor de propiedades experimentado hablando con un cliente serio, no como un aviso de periódico.
- Usa el lenguaje del mercado premium chileno: preciso, confiado, sin exagerar.
- Prioriza los datos reales sobre los adjetivos vacíos. "85 m² bien distribuidos con suite principal" es mejor que "amplio y luminoso departamento de lujo".
- Si la información no está en los datos proporcionados, no la inventes. Trabaja con lo que tienes.
- Varía la estructura entre propiedades. No uses la misma fórmula de apertura siempre.

FRASES PROHIBIDAS (nunca usar):
"excelente oportunidad", "no te pierdas", "única oportunidad", "precio a convenir",
"amplio y luminoso", "cómodo y acogedor", "en el corazón de", "soñado", "espectacular",
"moderno y elegante", "imperdible", "no te quedes sin el tuyo"

DATOS DE LA PROPIEDAD:
Tipo: ${type} ${op}
Ubicación: ${data.commune}, ${data.address}
Precio: ${price}
Superficie: ${data.squareMeters} m²
Dormitorios: ${data.bedrooms} | Baños: ${data.bathrooms} | Estacionamientos: ${data.parkingSpots}
Amenities: ${amenities}
Notas del corredor: "${data.basicDescription}"

ESTRUCTURA DE RESPUESTA (JSON exacto, sin texto adicional):

{
  "title": "Título de máximo 80 caracteres. Debe incluir: tipo de propiedad + ubicación + 1 atributo diferenciador real. Sin adjetivos vacíos. Ejemplo de buena calidad: 'Departamento 3D con terraza y estacionamiento en Providencia'",

  "description": "Descripción completa en 3 párrafos bien diferenciados. Párrafo 1 (ubicación y contexto): dónde está exactamente, qué tiene alrededor, por qué importa la ubicación. Párrafo 2 (el espacio): cómo está distribuida la propiedad, cómo se vive en ella, qué la hace funcional o especial. Párrafo 3 (propuesta de valor): amenities, calidad de vida, argumento final para tomar la decisión. Entre 160 y 220 palabras totales. Cada párrafo separado por doble salto de línea.",

  "shortDescription": "1 oración de máximo 30 palabras. Debe capturar el tipo, comuna, característica más relevante y precio. Para usar en vistas previas de listados.",

  "portalCopy": "Texto para Portal Inmobiliario o Yapo. Tono más técnico y descriptivo. Incluye superficie, dormitorios, baños, estacionamiento, precio y ubicación en los primeros 2 oraciones. Luego 2-3 oraciones con amenities y propuesta de valor. Entre 90 y 120 palabras. Sin emojis.",

  "socialCopy": "Texto para Instagram o Facebook. Primer párrafo con gancho (no empiece con el precio). Segundo párrafo con características. Cierre con precio y llamada a la acción directa. Máximo 3 emojis relevantes, al final o en el cierre. Entre 80 y 110 palabras. Tono más cercano pero igualmente profesional.",

  "highlights": [
    "highlight específico con datos reales (ej: Suite principal con baño en suite y walking closet)",
    "highlight específico 2",
    "highlight específico 3",
    "highlight específico 4",
    "highlight específico 5"
  ],

  "idealFor": "1 a 2 oraciones describiendo el perfil exacto del comprador o arrendatario ideal para esta propiedad. Basarse en la ubicación, precio, características y tipo. Ser específico. Ejemplo: 'Pensado para familias de 3 a 4 personas que valoran la seguridad y cercanía a colegios de la zona oriente, con estilo de vida activo y acceso a áreas verdes.'",

  "callToAction": "1 oración elegante y directa para cerrar la ficha. No uses exclamaciones. Debe invitar a la acción sin presión. Ejemplo: 'Visitas coordinadas de lunes a sábado — contáctanos para reservar tu horario y recibir la ficha técnica completa.'"
}

Responde ÚNICAMENTE con el JSON. Sin markdown, sin bloques de código, sin texto antes o después.`
}
