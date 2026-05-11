import type { Listing } from "@/types/listing"
import type { ListingMedia } from "@/types/publication"
import type { OptimizationCheck, OptimizationReport } from "@/types/publication"
import { computePropertyScore } from "@/lib/intelligence/propertyScore"

export function computeOptimizationReport(
  listing: Listing,
  media: ListingMedia[]
): OptimizationReport {
  const checks: OptimizationCheck[] = []

  // ── Content checks ─────────────────────────────────────────
  checks.push({
    id:     "title",
    label:  "Título generado",
    passed: !!listing.generatedTitle && listing.generatedTitle.length > 20,
    impact: "high",
    hint:   listing.generatedTitle ? null : "Genera el título desde el generador de fichas",
  })

  checks.push({
    id:     "description",
    label:  "Descripción completa (>200 caracteres)",
    passed: listing.generatedDescription.length > 200,
    impact: "high",
    hint:   listing.generatedDescription.length < 200
      ? `Descripción actual: ${listing.generatedDescription.length} caracteres — amplía con detalles del inmueble`
      : null,
  })

  checks.push({
    id:     "portal_copy",
    label:  "Copy para portal listo",
    passed: listing.generatedPortalCopy.length > 100,
    impact: "high",
    hint:   !listing.generatedPortalCopy ? "Genera el contenido del portal en la pestaña Ficha" : null,
  })

  checks.push({
    id:     "highlights",
    label:  "Highlights definidos (≥3)",
    passed: listing.generatedHighlights.length >= 3,
    impact: "medium",
    hint:   listing.generatedHighlights.length < 3
      ? `Solo ${listing.generatedHighlights.length} highlight(s) — los listados con 3+ tienen más clicks`
      : null,
  })

  checks.push({
    id:     "cta",
    label:  "Call to Action incluido",
    passed: !!listing.generatedCta,
    impact: "medium",
    hint:   !listing.generatedCta ? "El CTA ayuda a convertir visitas en contactos" : null,
  })

  // ── Property data checks ────────────────────────────────────
  checks.push({
    id:     "address",
    label:  "Dirección o ubicación especificada",
    passed: !!listing.address && listing.address.length > 3,
    impact: "high",
    hint:   !listing.address ? "Los portales requieren dirección para aparecer en búsquedas por mapa" : null,
  })

  checks.push({
    id:     "price",
    label:  "Precio definido",
    passed: listing.price > 0,
    impact: "high",
    hint:   listing.price === 0 ? "Sin precio el listing no aparece en filtros de precio" : null,
  })

  checks.push({
    id:     "rooms",
    label:  "Dormitorios y baños especificados",
    passed: listing.bedrooms > 0 || listing.propertyType === "terreno",
    impact: "medium",
    hint:   listing.bedrooms === 0 && listing.propertyType !== "terreno"
      ? "Agrega dormitorios para aparecer en filtros de habitaciones"
      : null,
  })

  checks.push({
    id:     "amenities",
    label:  "Amenities listados (≥2)",
    passed: listing.amenities.length >= 2,
    impact: "low",
    hint:   listing.amenities.length < 2
      ? "Los amenities aumentan la percepción de valor del inmueble"
      : null,
  })

  // ── Media checks ────────────────────────────────────────────
  const images = media.filter((m) => m.mediaType === "image")
  checks.push({
    id:     "cover_image",
    label:  "Foto principal cargada",
    passed: images.some((m) => m.isCover) || images.length > 0,
    impact: "high",
    hint:   images.length === 0
      ? "Las fichas sin fotos reciben 90% menos contactos — agrega imágenes en la pestaña Galería"
      : null,
  })

  checks.push({
    id:     "photo_count",
    label:  "Galería con 4+ fotos",
    passed: images.length >= 4,
    impact: "medium",
    hint:   images.length < 4
      ? `Tienes ${images.length} foto(s) — 4 o más mejoran el engagement significativamente`
      : null,
  })

  // ── AI content checks ───────────────────────────────────────
  checks.push({
    id:     "social_content",
    label:  "Contenido social generado",
    passed: !!listing.generatedSocial,
    impact: "low",
    hint:   !listing.generatedSocial
      ? "Genera el contenido de RRSS para distribuir en Instagram, WhatsApp y LinkedIn"
      : null,
  })

  checks.push({
    id:     "intelligence",
    label:  "Análisis de inteligencia Alma realizado",
    passed: !!listing.propertyIntelligence,
    impact: "low",
    hint:   !listing.propertyIntelligence
      ? "El análisis de inteligencia identifica fortalezas comerciales del inmueble"
      : null,
  })

  // ── Score ───────────────────────────────────────────────────
  const score = computePropertyScore(listing)
  const highFails   = checks.filter((c) => !c.passed && c.impact === "high").length
  const mediumFails = checks.filter((c) => !c.passed && c.impact === "medium").length
  const totalPassed = checks.filter((c) => c.passed).length
  const total       = checks.length

  const baseScore = Math.round((totalPassed / total) * 100)
  const penalty   = highFails * 8 + mediumFails * 3
  const optScore  = Math.max(0, Math.min(100, baseScore - penalty + Math.round(score.total * 0.15)))

  const readyToPublish = highFails === 0 && optScore >= 60

  let summary: string
  if (optScore >= 85) summary = "Publicación excelente — lista para máxima visibilidad"
  else if (optScore >= 70) summary = "Buena publicación — considera los puntos pendientes para mejorar resultados"
  else if (optScore >= 50) summary = "Publicación básica — completa los puntos de alto impacto primero"
  else summary = "Faltan datos clave — completa los requisitos antes de publicar"

  return { score: optScore, checks, readyToPublish, summary }
}
