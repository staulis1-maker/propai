import type { Listing } from "@/types/listing"
import type { PropertyScore, PropertyScoreBreakdown, ScoreGrade } from "@/types/intelligence"
import { GRADE_LABELS } from "@/types/intelligence"
import { getMarketContext } from "./marketContext"

// ── Commercial appeal (0–35) ─────────────────────────────────────
// Measures location quality, price positioning, and type demand.
function commercialScore(listing: Listing): number {
  let score = 0
  const market = getMarketContext(listing.commune)

  // Location tier
  const tierPoints: Record<string, number> = {
    premium: 15, mid: 10, emerging: 8, popular: 5,
  }
  score += tierPoints[market.tier] ?? 5

  // Property type × operation demand
  const typePoints: Record<string, number> = {
    "departamento-venta":    8,
    "departamento-arriendo": 7,
    "casa-venta":            9,
    "casa-arriendo":         6,
    "oficina-arriendo":      5,
    "local-arriendo":        4,
    "terreno-venta":         6,
    "bodega-arriendo":       3,
    "estacionamiento-arriendo": 2,
  }
  score += typePoints[`${listing.propertyType}-${listing.operation}`] ?? 4

  // Price/m² positioning vs commune average
  if (listing.squareMeters > 0) {
    const pricePerM2 = listing.price / listing.squareMeters
    const avgPriceM2 = market.avgPriceM2
    const ratio = pricePerM2 / avgPriceM2
    if (ratio >= 0.85 && ratio <= 1.15) score += 8  // competitive range
    else if (ratio < 0.85)              score += 6   // below market (bargain)
    else if (ratio <= 1.30)             score += 4   // somewhat above
    else                                score += 2   // well above (harder to sell)
  } else {
    score += 5  // no m² data
  }

  return Math.min(35, score)
}

// ── Content quality (0–30) ──────────────────────────────────────
// Measures how well the AI content was generated and populated.
function contentScore(listing: Listing): number {
  let score = 0

  const descLength = (listing.generatedDescription ?? "").length
  if (descLength > 800)      score += 15
  else if (descLength > 500) score += 12
  else if (descLength > 200) score += 8
  else if (descLength > 50)  score += 4

  const hlCount = (listing.generatedHighlights ?? []).length
  if (hlCount >= 5)      score += 8
  else if (hlCount >= 4) score += 6
  else if (hlCount >= 3) score += 4
  else if (hlCount >= 1) score += 2

  if (listing.generatedCta && listing.generatedCta.length > 20) score += 4
  if (listing.generatedSocial) score += 3

  return Math.min(30, score)
}

// ── Completeness (0–20) ──────────────────────────────────────────
// Measures how much of the property data was provided.
function completenessScore(listing: Listing): number {
  let score = 0

  if (listing.address && listing.address.trim().length > 3) score += 5
  if (listing.amenities && listing.amenities.length > 0)    score += 5
  if (listing.basicDescription && listing.basicDescription.length > 30) score += 3
  if (listing.bedrooms > 0)      score += 3
  if (listing.bathrooms > 0)     score += 2
  if (listing.squareMeters > 0)  score += 2

  return Math.min(20, score)
}

// ── Marketing potential (0–15) ───────────────────────────────────
// Measures differentiation and premium appeal.
function marketingScore(listing: Listing): number {
  let score = 0
  const amenities = (listing.amenities ?? []).map((a) => a.toLowerCase())

  const premiumAmenities = [
    "piscina",    "pileta",
    "terraza",    "balcón",     "balcon",
    "gimnasio",   "gym",
    "quincho",    "jardín",     "jardin",
    "concierge",  "conserjería", "conserje",
    "vista",      "panorámica", "panoramica",
    "bodega",
  ]

  let premiumCount = 0
  for (const amenity of amenities) {
    if (premiumAmenities.some((pa) => amenity.includes(pa))) {
      premiumCount++
    }
  }

  if (premiumCount >= 4)      score += 12
  else if (premiumCount >= 3) score += 9
  else if (premiumCount >= 2) score += 7
  else if (premiumCount >= 1) score += 4

  // Parking adds marketability
  if (listing.parking >= 2) score += 3
  else if (listing.parking === 1) score += 1

  return Math.min(15, score)
}

// ── Grade from total score ───────────────────────────────────────
function gradeFromScore(score: number): ScoreGrade {
  if (score >= 85) return "S"
  if (score >= 70) return "A"
  if (score >= 55) return "B"
  if (score >= 40) return "C"
  return "D"
}

// ── Main scoring function ────────────────────────────────────────
export function computePropertyScore(listing: Listing): PropertyScore {
  const breakdown: PropertyScoreBreakdown = {
    commercial:   commercialScore(listing),
    content:      contentScore(listing),
    completeness: completenessScore(listing),
    marketing:    marketingScore(listing),
  }

  const total = breakdown.commercial + breakdown.content + breakdown.completeness + breakdown.marketing
  const grade = gradeFromScore(total)

  return {
    total,
    breakdown,
    grade,
    label: GRADE_LABELS[grade],
  }
}

// ── Score gap analysis ───────────────────────────────────────────
// Returns the weakest dimension as a percentage of its max.
export function getWeakestDimension(breakdown: PropertyScoreBreakdown): {
  key: keyof PropertyScoreBreakdown
  label: string
  score: number
  max: number
  pct: number
} {
  const dimensions = [
    { key: "commercial"   as const, label: "Atractivo comercial", max: 35 },
    { key: "content"      as const, label: "Calidad del contenido", max: 30 },
    { key: "completeness" as const, label: "Completitud de datos", max: 20 },
    { key: "marketing"    as const, label: "Potencial de marketing", max: 15 },
  ]

  return dimensions
    .map((d) => ({ ...d, score: breakdown[d.key], pct: breakdown[d.key] / d.max }))
    .sort((a, b) => a.pct - b.pct)[0]
}
