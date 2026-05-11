// ── Property Score ───────────────────────────────────────────────

export type ScoreGrade = "S" | "A" | "B" | "C" | "D"

export interface PropertyScoreBreakdown {
  commercial:   number  // 0–35: location tier, price/m², property type demand
  content:      number  // 0–30: description quality, highlights, has social
  completeness: number  // 0–20: all fields populated
  marketing:    number  // 0–15: premium amenities, differentiation
}

export interface PropertyScore {
  total:     number  // 0–100
  breakdown: PropertyScoreBreakdown
  grade:     ScoreGrade
  label:     string
}

export const GRADE_COLORS: Record<ScoreGrade, string> = {
  S: "#22c55e",
  A: "#c9a96e",   // var(--gold) equivalent
  B: "#3b82f6",
  C: "#f59e0b",
  D: "#ef4444",
}

export const GRADE_LABELS: Record<ScoreGrade, string> = {
  S: "Destacado",
  A: "Fuerte",
  B: "Sólido",
  C: "Regular",
  D: "A mejorar",
}

// ── Market Context ───────────────────────────────────────────────

export type CommuneTier = "premium" | "mid" | "emerging" | "popular"
export type DemandLevel = "alta" | "media" | "baja"

export interface MarketContext {
  commune:          string
  tier:             CommuneTier
  avgPriceM2:       number      // UF per m²
  priceTrend:       string      // "+4.2%"
  demandLevel:      DemandLevel
  avgDaysOnMarket:  number
  competitionLevel: DemandLevel
  topBuyerProfile:  string
  marketNote:       string      // Alma contextual note
}

export const TIER_LABELS: Record<CommuneTier, string> = {
  premium:  "Premium",
  mid:      "Estándar",
  emerging: "En alza",
  popular:  "Popular",
}

export const TIER_COLORS: Record<CommuneTier, string> = {
  premium:  "#c9a96e",
  mid:      "#3b82f6",
  emerging: "#22c55e",
  popular:  "#6b7280",
}

// ── Strategic Intelligence (AI-generated) ────────────────────────

export type InsightType    = "strength" | "opportunity" | "warning" | "competitive"
export type InsightPriority = "high" | "medium" | "low"
export type RecommendationImpact = "high" | "medium" | "low"

export interface StrategicInsight {
  id:       string
  type:     InsightType
  message:  string
  priority: InsightPriority
}

export interface PropertyRecommendation {
  id:     string
  action: string
  reason: string
  impact: RecommendationImpact
}

export interface PropertyIntelligence {
  generatedAt:     string
  insights:        StrategicInsight[]
  recommendations: PropertyRecommendation[]
  buyerProfile:    string
  priceAnalysis:   string
  marketingAngle:  string
}

export const INSIGHT_TYPE_ICONS: Record<InsightType, string> = {
  strength:    "↑",
  opportunity: "→",
  warning:     "!",
  competitive: "◈",
}

export const INSIGHT_TYPE_COLORS: Record<InsightType, string> = {
  strength:    "#22c55e",
  opportunity: "#c9a96e",
  warning:     "#ef4444",
  competitive: "#3b82f6",
}

export const IMPACT_COLORS: Record<RecommendationImpact, string> = {
  high:   "#ef4444",
  medium: "#f59e0b",
  low:    "#6b7280",
}

export const IMPACT_LABELS: Record<RecommendationImpact, string> = {
  high:   "Alto impacto",
  medium: "Impacto medio",
  low:    "Bajo impacto",
}
