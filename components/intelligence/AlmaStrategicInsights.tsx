"use client"

import { useState } from "react"
import type { StrategicInsight, PropertyIntelligence } from "@/types/intelligence"
import { INSIGHT_TYPE_COLORS, IMPACT_LABELS, IMPACT_COLORS } from "@/types/intelligence"

// ── Individual insight row ────────────────────────────────────────

function InsightRow({ insight }: { insight: StrategicInsight }) {
  const color = INSIGHT_TYPE_COLORS[insight.type]
  return (
    <div className="flex items-start gap-3 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
      <div
        className="w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold"
        style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}
      >
        {insight.type === "strength"    ? "↑" :
         insight.type === "opportunity" ? "→" :
         insight.type === "warning"     ? "!" : "◈"}
      </div>
      <div className="flex-1">
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-1)" }}>
          {insight.message}
        </p>
      </div>
      {insight.priority === "high" && (
        <div
          className="shrink-0 w-1.5 h-1.5 rounded-full mt-2"
          style={{ background: color }}
        />
      )}
    </div>
  )
}

// ── Recommendation row ────────────────────────────────────────────

function RecommendationRow({ rec, index }: { rec: PropertyIntelligence["recommendations"][0]; index: number }) {
  const color = IMPACT_COLORS[rec.impact]
  return (
    <div className="flex items-start gap-3 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
      <span
        className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5"
        style={{ background: "var(--surface-2)", color: "var(--text-3)", border: "1px solid var(--border)" }}
      >
        {index + 1}
      </span>
      <div className="flex-1">
        <p className="text-sm font-medium mb-0.5" style={{ color: "var(--text-1)" }}>{rec.action}</p>
        <p className="text-xs" style={{ color: "var(--text-3)" }}>{rec.reason}</p>
      </div>
      <span
        className="text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 mt-0.5"
        style={{ background: `${color}12`, color, border: `1px solid ${color}30` }}
      >
        {IMPACT_LABELS[rec.impact]}
      </span>
    </div>
  )
}

// ── Loading skeleton ──────────────────────────────────────────────

function IntelligenceSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-start gap-3 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
          <div className="w-5 h-5 rounded-lg animate-pulse shrink-0" style={{ background: "var(--border-2)" }} />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 rounded animate-pulse" style={{ background: "var(--border-2)", width: "90%" }} />
            <div className="h-3 rounded animate-pulse" style={{ background: "var(--border-2)", width: "60%" }} />
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────

interface Props {
  listingId:    string
  intelligence: PropertyIntelligence | null
  ruleInsights: StrategicInsight[]
  onGenerated?: (intel: PropertyIntelligence) => void
}

export function AlmaStrategicInsights({ listingId, intelligence, ruleInsights, onGenerated }: Props) {
  const [generating, setGenerating] = useState(false)
  const [activeIntel, setActiveIntel] = useState<PropertyIntelligence | null>(intelligence)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<"insights" | "recs" | "profile">("insights")

  async function handleGenerate() {
    setGenerating(true)
    setError(null)
    try {
      const res  = await fetch(`/api/listings/${listingId}/intelligence`, { method: "POST" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Error generando análisis")
      setActiveIntel(data.intelligence)
      onGenerated?.(data.intelligence)
    } catch (err) {
      setError(String(err))
    } finally {
      setGenerating(false)
    }
  }

  const showRules = !activeIntel

  return (
    <div
      className="rounded-[--radius-lg] overflow-hidden"
      style={{ border: "1px solid var(--border)", background: "var(--surface)" }}
    >
      {/* Header */}
      <div
        className="flex items-start justify-between px-5 py-4"
        style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-2)" }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
          />
          <div>
            <p className="text-[10px] uppercase tracking-widest font-medium" style={{ color: "var(--gold)", letterSpacing: "0.16em" }}>
              ALMA AI
            </p>
            <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
              {activeIntel ? "Análisis estratégico" : "Insights automáticos"}
            </p>
          </div>
        </div>

        {!activeIntel && (
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-1.5 text-xs font-medium px-3 h-8 rounded-[--radius-sm] transition-opacity disabled:opacity-60"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            {generating ? (
              <>
                <div className="w-2 h-2 rounded-full" style={{ background: "#111009", animation: "alma-breathe 1s ease-in-out infinite" }} />
                Analizando...
              </>
            ) : (
              <>
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generar análisis completo
              </>
            )}
          </button>
        )}

        {activeIntel && (
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="text-[10px] transition-opacity hover:opacity-100 opacity-50"
            style={{ color: "var(--text-3)" }}
          >
            {generating ? "Actualizando..." : "Regenerar"}
          </button>
        )}
      </div>

      {/* Tab bar (only when AI analysis available) */}
      {activeIntel && (
        <div className="flex" style={{ borderBottom: "1px solid var(--border)" }}>
          {(["insights", "recs", "profile"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 text-[11px] py-2.5 transition-colors"
              style={{
                color:        tab === t ? "var(--gold)" : "var(--text-4)",
                borderBottom: tab === t ? "2px solid var(--gold)" : "2px solid transparent",
                fontWeight:   tab === t ? 500 : 400,
                marginBottom: -1,
              }}
            >
              {t === "insights" ? "Insights" : t === "recs" ? "Recomendaciones" : "Perfil comprador"}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      <div className="px-5 pb-2">
        {generating && <div className="py-4"><IntelligenceSkeleton /></div>}

        {!generating && !activeIntel && (
          // Rule-based insights (always available)
          <div>
            {ruleInsights.map((insight) => (
              <InsightRow key={insight.id} insight={insight} />
            ))}
            {ruleInsights.length === 0 && (
              <p className="py-6 text-center text-xs" style={{ color: "var(--text-4)" }}>
                Sin insights disponibles para esta propiedad.
              </p>
            )}
            {/* Upsell to full analysis */}
            <div
              className="my-4 p-3 rounded-lg"
              style={{ background: "var(--gold-trace)", border: "1px solid var(--gold-dim)" }}
            >
              <p className="text-xs" style={{ color: "var(--text-2)" }}>
                <span style={{ color: "var(--gold)", fontWeight: 500 }}>Alma</span> puede generar un análisis estratégico completo con perfil comprador, análisis de precio y ángulo de marketing. Haz clic en{" "}
                <span style={{ color: "var(--gold)" }}>Generar análisis completo</span>.
              </p>
            </div>
          </div>
        )}

        {!generating && activeIntel && (
          <>
            {tab === "insights" && (
              <div>
                {activeIntel.insights.map((insight) => (
                  <InsightRow key={insight.id} insight={insight} />
                ))}
                {/* Price + marketing below insights */}
                <div className="py-4 space-y-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: "var(--text-4)" }}>Análisis de precio</p>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{activeIntel.priceAnalysis}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: "var(--text-4)" }}>Ángulo de marketing</p>
                    <p className="text-sm leading-relaxed font-medium" style={{ color: "var(--gold)" }}>{activeIntel.marketingAngle}</p>
                  </div>
                </div>
              </div>
            )}

            {tab === "recs" && (
              <div className="py-1">
                {activeIntel.recommendations.map((rec, i) => (
                  <RecommendationRow key={rec.id} rec={rec} index={i} />
                ))}
              </div>
            )}

            {tab === "profile" && (
              <div className="py-5">
                <p className="text-[10px] uppercase tracking-wider mb-3" style={{ color: "var(--text-4)" }}>
                  Comprador ideal para esta propiedad
                </p>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-1)" }}>
                  {activeIntel.buyerProfile}
                </p>
              </div>
            )}
          </>
        )}

        {error && (
          <p className="py-3 text-xs" style={{ color: "#ef4444" }}>{error}</p>
        )}
      </div>

      {activeIntel && (
        <div className="px-5 pb-3">
          <p className="text-[10px]" style={{ color: "var(--text-4)" }}>
            Análisis generado el{" "}
            {new Date(activeIntel.generatedAt).toLocaleDateString("es-CL", {
              day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
            })}
          </p>
        </div>
      )}
    </div>
  )
}
