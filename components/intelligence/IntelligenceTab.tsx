"use client"

import { useMemo, useState } from "react"
import type { Listing } from "@/types/listing"
import type { PropertyIntelligence } from "@/types/intelligence"
import { computePropertyScore } from "@/lib/intelligence/propertyScore"
import { getMarketContext } from "@/lib/intelligence/marketContext"
import { computeRuleBasedInsights, computeRecommendations } from "@/lib/intelligence/insights"
import { PropertyScoreCard } from "./PropertyScoreCard"
import { MarketContextCard } from "./MarketContextCard"
import { AlmaStrategicInsights } from "./AlmaStrategicInsights"

interface Props {
  listing: Listing
}

export function IntelligenceTab({ listing }: Props) {
  const [intelligence, setIntelligence] = useState<PropertyIntelligence | null>(
    listing.propertyIntelligence ?? null
  )

  const score        = useMemo(() => computePropertyScore(listing), [listing.id])
  const market       = useMemo(() => getMarketContext(listing.commune), [listing.commune])
  const ruleInsights = useMemo(() => computeRuleBasedInsights(listing), [listing.id])
  const recommendations = useMemo(() => computeRecommendations(listing), [listing.id])

  return (
    <div className="space-y-4" style={{ animation: "fade-in-up 0.3s ease-out" }}>
      {/* Score + Market — top row */}
      <div className="grid grid-cols-2 gap-4">
        <PropertyScoreCard score={score} />
        <MarketContextCard market={market} />
      </div>

      {/* Alma Strategic Insights — always visible */}
      <AlmaStrategicInsights
        listingId={listing.id}
        intelligence={intelligence}
        ruleInsights={ruleInsights}
        onGenerated={(intel) => setIntelligence(intel)}
      />

      {/* Rule-based recommendations — always visible, separate from AI panel */}
      {!intelligence && recommendations.length > 0 && (
        <div
          className="rounded-[--radius-lg] p-5"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <p className="text-[10px] uppercase tracking-widest mb-4" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
            Recomendaciones automáticas
          </p>
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div key={rec.id} className="flex items-start gap-3">
                <div
                  className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                  style={{
                    background: rec.impact === "high" ? "#ef4444" : rec.impact === "medium" ? "#f59e0b" : "#6b7280",
                  }}
                />
                <div>
                  <p className="text-sm font-medium" style={{ color: "var(--text-1)" }}>{rec.action}</p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>{rec.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
