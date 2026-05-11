import type { Listing } from "@/types/listing"
import type { StrategicInsight, PropertyRecommendation, InsightPriority } from "@/types/intelligence"
import { computePropertyScore, getWeakestDimension } from "./propertyScore"
import { getMarketContext } from "./marketContext"

// ── Rule-based strategic insights ───────────────────────────────
// These fire instantly without any API call.
// They complement (and seed context for) the full AI analysis.

export function computeRuleBasedInsights(listing: Listing): StrategicInsight[] {
  const insights: StrategicInsight[] = []
  const amenities = (listing.amenities ?? []).map((a) => a.toLowerCase())
  const market    = getMarketContext(listing.commune)
  const pricePerM2 = listing.squareMeters > 0 ? listing.price / listing.squareMeters : null

  // ── Strengths ──────────────────────────────────────────────────

  if (market.tier === "premium") {
    insights.push({
      id: "premium_location", type: "strength", priority: "high",
      message: `${listing.commune} es zona premium de alta demanda. Esto eleva automáticamente el perfil del listado.`,
    })
  }

  const hasPiscina   = amenities.some((a) => a.includes("piscina") || a.includes("pileta"))
  const hasTerraza   = amenities.some((a) => a.includes("terraza") || a.includes("balc"))
  const hasGimnasio  = amenities.some((a) => a.includes("gimnasio") || a.includes("gym"))
  const hasQuincho   = amenities.some((a) => a.includes("quincho"))
  const hasConcierge = amenities.some((a) => a.includes("concierge") || a.includes("conserjería") || a.includes("conserje"))

  if (hasPiscina && hasTerraza) {
    insights.push({
      id: "pool_terrace", type: "strength", priority: "high",
      message: "La combinación piscina + terraza es un diferenciador visual fuerte — estas propiedades reciben 30-40% más consultas.",
    })
  } else if (hasPiscina) {
    insights.push({
      id: "pool", type: "strength", priority: "medium",
      message: "La piscina es un atributo de alta atención en fotografías y redes. Prioritizar como imagen principal.",
    })
  } else if (hasTerraza) {
    insights.push({
      id: "terrace", type: "strength", priority: "medium",
      message: "La terraza o balcón aumenta percepción de espacio y estilo de vida — destacar en título si es posible.",
    })
  }

  if (hasConcierge && market.tier === "premium") {
    insights.push({
      id: "concierge_premium", type: "strength", priority: "medium",
      message: "La conserjería en zona premium es un atributo de seguridad y estatus valorado por el segmento objetivo.",
    })
  }

  if (listing.parking >= 2) {
    insights.push({
      id: "parking_2", type: "strength", priority: "low",
      message: `${listing.parking} estacionamientos es una ventaja significativa — muchas propiedades en ${listing.commune} ofrecen solo uno.`,
    })
  }

  // ── Opportunities ──────────────────────────────────────────────

  if (market.tier === "emerging") {
    insights.push({
      id: "emerging_market", type: "opportunity", priority: "high",
      message: `${listing.commune} es zona en alza con tendencia ${market.priceTrend}. Destacar la plusvalía proyectada en el copy.`,
    })
  }

  if (pricePerM2 && pricePerM2 < market.avgPriceM2 * 0.9) {
    insights.push({
      id: "below_avg_price", type: "opportunity", priority: "high",
      message: `El precio por m² (${Math.round(pricePerM2)} UF/m²) está por debajo del promedio de ${listing.commune} (${market.avgPriceM2} UF/m²). Destacarlo como oportunidad de valor.`,
    })
  }

  if (hasQuincho) {
    insights.push({
      id: "quincho", type: "opportunity", priority: "low",
      message: "El quincho apela fuertemente al segmento familiar chileno. Mencionarlo en el lead del copy.",
    })
  }

  if (listing.operation === "arriendo" && (market.tier === "premium" || market.tier === "mid")) {
    const rentabilidad = pricePerM2
      ? Math.round((listing.price * 12) / (listing.price * 100) * 100 * 100) / 100
      : null

    insights.push({
      id: "rental_demand", type: "opportunity", priority: "medium",
      message: `Alta demanda de arriendo en ${listing.commune} — tiempo promedio de ocupación: ${market.avgDaysOnMarket} días.`,
    })
  }

  // ── Warnings ───────────────────────────────────────────────────

  if (market.competitionLevel === "alta") {
    insights.push({
      id: "high_competition", type: "warning", priority: "medium",
      message: `Alta competencia en ${listing.commune}. El copy debe ser específico y diferenciador — evitar lenguaje genérico.`,
    })
  }

  if (pricePerM2 && pricePerM2 > market.avgPriceM2 * 1.2) {
    insights.push({
      id: "above_avg_price", type: "warning", priority: "high",
      message: `El precio por m² es ~${Math.round((pricePerM2 / market.avgPriceM2 - 1) * 100)}% sobre el promedio. Justificar con diferenciadores concretos en el copy.`,
    })
  }

  if (amenities.length === 0) {
    insights.push({
      id: "no_amenities", type: "warning", priority: "medium",
      message: "Sin amenidades registradas. Agregar aunque sea una (parking, bodega, lavandería) mejora el score de marketing un 15%.",
    })
  }

  // ── Competitive ────────────────────────────────────────────────

  if (market.avgDaysOnMarket <= 45) {
    insights.push({
      id: "fast_market", type: "competitive", priority: "low",
      message: `Propiedades similares en ${listing.commune} se venden en ~${market.avgDaysOnMarket} días. La velocidad de respuesta a consultas es crítica.`,
    })
  }

  // Sort: high priority first, max 6 insights
  const priorityOrder: Record<InsightPriority, number> = { high: 0, medium: 1, low: 2 }
  return insights
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
    .slice(0, 6)
}

// ── Rule-based recommendations ───────────────────────────────────
export function computeRecommendations(listing: Listing): PropertyRecommendation[] {
  const recommendations: PropertyRecommendation[] = []
  const score   = computePropertyScore(listing)
  const weakest = getWeakestDimension(score.breakdown)
  const amenities = (listing.amenities ?? []).map((a) => a.toLowerCase())

  // Always generate recommendations from score gaps
  if (weakest.pct < 0.6) {
    const actionMap: Record<string, { action: string; reason: string }> = {
      content: {
        action: "Agregar descripción más detallada en el formulario",
        reason: "La calidad del contenido generado mejora con una descripción base más rica.",
      },
      completeness: {
        action: "Completar campos vacíos: dirección, amenidades y m²",
        reason: "Datos incompletos limitan lo que Alma puede generar.",
      },
      marketing: {
        action: "Agregar 2-3 amenidades premium al formulario",
        reason: "Piscina, terraza o gimnasio aumentan el potencial de marketing un 20%.",
      },
      commercial: {
        action: "Revisar la estrategia de precio con el cliente",
        reason: "El precio por m² afecta directamente el atractivo comercial del listado.",
      },
    }
    const action = actionMap[weakest.key]
    if (action) {
      recommendations.push({
        id: `improve_${weakest.key}`,
        ...action,
        impact: "high",
      })
    }
  }

  // Social content not generated
  if (!listing.generatedSocial) {
    recommendations.push({
      id: "generate_social",
      action: "Generar contenido para redes sociales",
      reason: "Las propiedades con copy específico para Instagram y WhatsApp reciben más consultas.",
      impact: "high",
    })
  }

  // Missing address
  if (!listing.address || listing.address.trim().length < 5) {
    recommendations.push({
      id: "add_address",
      action: "Agregar dirección o sector específico",
      reason: "La ubicación exacta aumenta la confianza del comprador y mejora el posicionamiento en portales.",
      impact: "medium",
    })
  }

  // No amenities
  if (amenities.length === 0) {
    recommendations.push({
      id: "add_amenities",
      action: "Registrar amenidades del edificio o propiedad",
      reason: "Incluso amenidades básicas (bodega, estacionamiento, lavandería) mejoran el score de marketing.",
      impact: "medium",
    })
  }

  // Missing bedroom/bathroom for departamento
  if (listing.propertyType === "departamento" && listing.bedrooms === 0) {
    recommendations.push({
      id: "add_rooms",
      action: "Verificar y actualizar dormitorios y baños",
      reason: "La tipología (2D2B, 3D2B) es el filtro más usado en portales inmobiliarios.",
      impact: "medium",
    })
  }

  return recommendations.slice(0, 4)
}
