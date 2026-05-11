import type { Listing } from "@/types/listing"
import type { MarketContext } from "@/types/intelligence"

export function generateIntelligencePrompt(listing: Listing, market: MarketContext): string {
  const pricePerM2 = listing.squareMeters > 0
    ? Math.round(listing.price / listing.squareMeters)
    : null

  const pricingNote = pricePerM2
    ? `Precio/m²: ${pricePerM2} UF (promedio zona: ${market.avgPriceM2} UF/m²)`
    : "Precio por m² no disponible"

  return `Eres Alma, una IA especializada en real estate chileno. Analiza esta propiedad y entrega inteligencia estratégica para el corredor.

DATOS DE LA PROPIEDAD:
- Tipo: ${listing.propertyType} en ${listing.operation}
- Precio: ${listing.price.toLocaleString("es-CL")} ${listing.currency}
- ${pricingNote}
- Superficie: ${listing.squareMeters}m² · ${listing.bedrooms}D${listing.bathrooms}B · ${listing.parking}P
- Comuna: ${listing.commune}
- Amenidades: ${listing.amenities.join(", ") || "ninguna registrada"}
- Descripción base: ${listing.basicDescription || "no ingresada"}

CONTEXTO DE MERCADO (${listing.commune}):
- Segmento: ${market.tier}
- Demanda: ${market.demandLevel}
- Precio promedio/m²: ${market.avgPriceM2} UF
- Tendencia: ${market.priceTrend}
- Días promedio en mercado: ${market.avgDaysOnMarket}
- Competencia: ${market.competitionLevel}
- Perfil comprador principal: ${market.topBuyerProfile}

INSTRUCCIONES:
Devuelve un objeto JSON con análisis estratégico real, específico, accionable.
NO uses frases genéricas. Cada insight debe ser específico a ESTA propiedad en ESTA zona.
Usa tu conocimiento del mercado inmobiliario chileno 2024.

Formato exacto (solo JSON, sin markdown, sin texto adicional):
{
  "insights": [
    { "id": "unique_id", "type": "strength|opportunity|warning|competitive", "message": "...", "priority": "high|medium|low" }
  ],
  "recommendations": [
    { "id": "unique_id", "action": "acción específica (imperativo)", "reason": "por qué importa", "impact": "high|medium|low" }
  ],
  "buyerProfile": "descripción del comprador ideal para ESTA propiedad específica (2-3 oraciones)",
  "priceAnalysis": "análisis honesto del precio vs mercado con datos concretos (2-3 oraciones)",
  "marketingAngle": "el ángulo de marketing más efectivo para esta propiedad (1-2 oraciones, específico)"
}

Genera exactamente 4-5 insights y 3-4 recommendations. Sé directo, conciso y accionable.`
}
