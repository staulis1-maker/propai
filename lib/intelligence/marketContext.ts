import type { MarketContext, CommuneTier } from "@/types/intelligence"

// ── Mock commune intelligence ────────────────────────────────────
// Structured exactly as real API data would be.
// To integrate real data: replace this map with an API call or
// Supabase `commune_market_data` table query.

const COMMUNE_DATA: Record<string, MarketContext> = {
  // ── Premium tier ────────────────────────────────────────────────
  "Las Condes": {
    commune: "Las Condes", tier: "premium",
    avgPriceM2: 85, priceTrend: "+4.2%",
    demandLevel: "alta", avgDaysOnMarket: 42, competitionLevel: "alta",
    topBuyerProfile: "Familias 35-55 años, doble ingreso, buscan colegios top",
    marketNote: "Zona de alta rotación. El diferenciador clave es calidad de terminaciones y conectividad.",
  },
  "Vitacura": {
    commune: "Vitacura", tier: "premium",
    avgPriceM2: 95, priceTrend: "+3.8%",
    demandLevel: "alta", avgDaysOnMarket: 38, competitionLevel: "alta",
    topBuyerProfile: "Ejecutivos, familias de alto poder adquisitivo, compradores de inversión premium",
    marketNote: "El segmento más exclusivo de Santiago. Las vistas y amenidades son el driver principal.",
  },
  "Lo Barnechea": {
    commune: "Lo Barnechea", tier: "premium",
    avgPriceM2: 75, priceTrend: "+5.1%",
    demandLevel: "alta", avgDaysOnMarket: 45, competitionLevel: "media",
    topBuyerProfile: "Familias con hijos, buscan espacios amplios, entorno natural y acceso al Ski",
    marketNote: "Zona en expansión con fuerte crecimiento. Casas con jardín son el producto más buscado.",
  },
  "Providencia": {
    commune: "Providencia", tier: "premium",
    avgPriceM2: 80, priceTrend: "+3.5%",
    demandLevel: "alta", avgDaysOnMarket: 40, competitionLevel: "alta",
    topBuyerProfile: "Profesionales jóvenes, parejas sin hijos, inversionistas de arriendo",
    marketNote: "Alta demanda de arriendo. Los departamentos bien ubicados tienen ocupación casi inmediata.",
  },
  "La Reina": {
    commune: "La Reina", tier: "premium",
    avgPriceM2: 65, priceTrend: "+3.0%",
    demandLevel: "media", avgDaysOnMarket: 50, competitionLevel: "media",
    topBuyerProfile: "Familias que buscan tranquilidad con acceso a Providencia y Ñuñoa",
    marketNote: "Buen balance precio-calidad. Casas con jardín son el producto más demandado.",
  },

  // ── Mid tier ────────────────────────────────────────────────────
  "Ñuñoa": {
    commune: "Ñuñoa", tier: "mid",
    avgPriceM2: 55, priceTrend: "+4.5%",
    demandLevel: "alta", avgDaysOnMarket: 45, competitionLevel: "alta",
    topBuyerProfile: "Millennials, profesionales creativos, familias jóvenes, inversionistas",
    marketNote: "La comuna más en alza del segmento medio. La conectividad y cultura son el principal atractivo.",
  },
  "La Florida": {
    commune: "La Florida", tier: "mid",
    avgPriceM2: 42, priceTrend: "+2.8%",
    demandLevel: "media", avgDaysOnMarket: 60, competitionLevel: "media",
    topBuyerProfile: "Familias de clase media, primeros compradores, profesionales",
    marketNote: "Alta oferta de proyectos nuevos. Destacar conectividad con metro y acceso a centros comerciales.",
  },
  "Macul": {
    commune: "Macul", tier: "mid",
    avgPriceM2: 45, priceTrend: "+2.5%",
    demandLevel: "media", avgDaysOnMarket: 65, competitionLevel: "media",
    topBuyerProfile: "Primeros compradores, estudiantes universitarios, familias jóvenes",
    marketNote: "Zona con buen acceso a universidades. La cercanía a Ñuñoa es una ventaja de marketing.",
  },
  "Santiago Centro": {
    commune: "Santiago Centro", tier: "mid",
    avgPriceM2: 50, priceTrend: "+1.8%",
    demandLevel: "media", avgDaysOnMarket: 55, competitionLevel: "alta",
    topBuyerProfile: "Inversionistas de arriendo, estudiantes, profesionales que trabajan en el centro",
    marketNote: "Alta competencia. El diferenciador clave es la conectividad y el estado del inmueble.",
  },
  "Peñalolén": {
    commune: "Peñalolén", tier: "mid",
    avgPriceM2: 48, priceTrend: "+3.2%",
    demandLevel: "media", avgDaysOnMarket: 60, competitionLevel: "media",
    topBuyerProfile: "Familias medianas, compradores que buscan más espacio por su dinero",
    marketNote: "Buena propuesta de valor. Proyectos con áreas verdes y acceso al metro tienen mayor demanda.",
  },

  // ── Emerging tier ────────────────────────────────────────────────
  "San Miguel": {
    commune: "San Miguel", tier: "emerging",
    avgPriceM2: 38, priceTrend: "+5.8%",
    demandLevel: "alta", avgDaysOnMarket: 50, competitionLevel: "media",
    topBuyerProfile: "Inversionistas, jóvenes profesionales, familias que se trasladan desde el sur",
    marketNote: "La commune de mayor crecimiento en precio. Alta demanda de arriendo y buena plusvalía proyectada.",
  },
  "Quinta Normal": {
    commune: "Quinta Normal", tier: "emerging",
    avgPriceM2: 32, priceTrend: "+4.2%",
    demandLevel: "media", avgDaysOnMarket: 70, competitionLevel: "baja",
    topBuyerProfile: "Inversionistas de largo plazo, primeros compradores con presupuesto ajustado",
    marketNote: "Zona en desarrollo con proyección de plusvalía. Ideal para destacar como inversión.",
  },
  "Independencia": {
    commune: "Independencia", tier: "emerging",
    avgPriceM2: 35, priceTrend: "+4.0%",
    demandLevel: "media", avgDaysOnMarket: 65, competitionLevel: "media",
    topBuyerProfile: "Inversionistas, profesionales jóvenes, familias con presupuesto moderado",
    marketNote: "Fuerte desarrollo urbano en curso. Los proyectos nuevos muestran alta absorción.",
  },
  "Recoleta": {
    commune: "Recoleta", tier: "emerging",
    avgPriceM2: 33, priceTrend: "+3.8%",
    demandLevel: "media", avgDaysOnMarket: 68, competitionLevel: "baja",
    topBuyerProfile: "Artistas, creativos, jóvenes profesionales, inversionistas",
    marketNote: "Barrio con identidad cultural en auge. La autenticidad y el carácter son atractivos de marketing.",
  },
  "Cerrillos": {
    commune: "Cerrillos", tier: "emerging",
    avgPriceM2: 28, priceTrend: "+3.5%",
    demandLevel: "media", avgDaysOnMarket: 75, competitionLevel: "baja",
    topBuyerProfile: "Trabajadores industriales, familias con presupuesto bajo, inversionistas",
    marketNote: "Zona industrial en transición. Destacar accesibilidad y precio competitivo.",
  },

  // ── Popular tier ─────────────────────────────────────────────────
  "Maipú": {
    commune: "Maipú", tier: "popular",
    avgPriceM2: 30, priceTrend: "+2.2%",
    demandLevel: "alta", avgDaysOnMarket: 55, competitionLevel: "alta",
    topBuyerProfile: "Familias de clase media-baja, primeros compradores con subsidio",
    marketNote: "El mayor volumen de transacciones de Santiago. Precio y conectividad con metro son decisivos.",
  },
  "Puente Alto": {
    commune: "Puente Alto", tier: "popular",
    avgPriceM2: 28, priceTrend: "+1.8%",
    demandLevel: "alta", avgDaysOnMarket: 50, competitionLevel: "alta",
    topBuyerProfile: "Familias con subsidio habitacional, primeros compradores",
    marketNote: "Alta demanda de proyectos nuevos. El precio por m² y el acceso a colegios son claves.",
  },
  "San Bernardo": {
    commune: "San Bernardo", tier: "popular",
    avgPriceM2: 25, priceTrend: "+2.0%",
    demandLevel: "media", avgDaysOnMarket: 65, competitionLevel: "media",
    topBuyerProfile: "Familias de clase trabajadora, personas que buscan tranquilidad fuera del centro",
    marketNote: "Mercado estable. El precio competitivo y el tamaño de los terrenos son los principales atractivos.",
  },
}

const DEFAULT_CONTEXT: Omit<MarketContext, "commune"> = {
  tier: "mid",
  avgPriceM2: 40,
  priceTrend: "+2.5%",
  demandLevel: "media",
  avgDaysOnMarket: 60,
  competitionLevel: "media",
  topBuyerProfile: "Familias y profesionales buscando vivienda principal",
  marketNote: "Mercado con datos limitados. El precio competitivo y el estado del inmueble son siempre determinantes.",
}

export function getMarketContext(commune: string): MarketContext {
  const normalized = commune
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ")

  return (
    COMMUNE_DATA[commune] ??
    COMMUNE_DATA[normalized] ??
    { commune, ...DEFAULT_CONTEXT }
  )
}

export function getCommunesByTier(tier: CommuneTier): string[] {
  return Object.values(COMMUNE_DATA)
    .filter((c) => c.tier === tier)
    .map((c) => c.commune)
}
