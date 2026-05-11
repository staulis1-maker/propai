"use client"

import { useState } from "react"
import type { OptimizationReport } from "@/types/publication"

interface Props {
  report:       OptimizationReport
  onMarkReady:  () => void
  isReady:      boolean
  loading?:     boolean
}

const IMPACT_COLORS = { high: "#ef4444", medium: "#f59e0b", low: "#6b7280" } as const
const IMPACT_LABELS = { high: "Alto",    medium: "Medio",   low: "Bajo"    } as const

function ScoreRing({ score }: { score: number }) {
  const r    = 28
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - score / 100)

  const color = score >= 85 ? "#22c55e" : score >= 70 ? "#c9a96e" : score >= 50 ? "#f59e0b" : "#ef4444"

  return (
    <div className="relative shrink-0" style={{ width: 72, height: 72 }}>
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={r} fill="none" stroke="var(--border-2)" strokeWidth="4" />
        <circle
          cx="36" cy="36" r={r}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 36 36)"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold leading-none" style={{ color }}>{score}</span>
        <span className="text-[9px]" style={{ color: "var(--text-4)" }}>/ 100</span>
      </div>
    </div>
  )
}

export function AlmaOptimizationPanel({ report, onMarkReady, isReady, loading }: Props) {
  const [showAll, setShowAll] = useState(false)

  const failures = report.checks.filter((c) => !c.passed)
  const passes   = report.checks.filter((c) => c.passed)
  const visible  = showAll ? report.checks : [...failures, ...passes].slice(0, 6)

  return (
    <div
      className="rounded-[--radius-lg] overflow-hidden"
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
    >
      {/* Header */}
      <div
        className="px-5 py-4 flex items-center gap-4"
        style={{ borderBottom: "1px solid var(--border)", background: "var(--gold-subtle)" }}
      >
        <div className="flex items-center gap-2 flex-1">
          <div
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
          />
          <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--gold)", letterSpacing: "0.14em" }}>
            ALMA — Checklist de publicación
          </p>
        </div>
        <ScoreRing score={report.score} />
      </div>

      {/* Summary */}
      <div className="px-5 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
        <p className="text-sm" style={{ color: "var(--text-2)" }}>{report.summary}</p>
        <div className="flex gap-4 mt-2">
          <span className="text-xs" style={{ color: "#22c55e" }}>✓ {passes.length} cumplidos</span>
          {failures.length > 0 && (
            <span className="text-xs" style={{ color: "#ef4444" }}>✗ {failures.length} pendientes</span>
          )}
        </div>
      </div>

      {/* Checklist */}
      <div className="px-5 py-3 space-y-2">
        {visible.map((check) => (
          <div key={check.id} className="flex items-start gap-3">
            {/* Status icon */}
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={{
                background: check.passed ? "#22c55e18" : `${IMPACT_COLORS[check.impact]}18`,
                border: `1px solid ${check.passed ? "#22c55e30" : `${IMPACT_COLORS[check.impact]}30`}`,
              }}
            >
              {check.passed ? (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="#22c55e" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke={IMPACT_COLORS[check.impact]} strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>

            {/* Label + hint */}
            <div className="flex-1 min-w-0">
              <p
                className="text-xs font-medium"
                style={{ color: check.passed ? "var(--text-2)" : "var(--text-1)" }}
              >
                {check.label}
              </p>
              {check.hint && !check.passed && (
                <p className="text-[11px] mt-0.5" style={{ color: "var(--text-4)" }}>{check.hint}</p>
              )}
            </div>

            {/* Impact */}
            {!check.passed && (
              <span
                className="text-[9px] px-1.5 py-0.5 rounded shrink-0"
                style={{
                  background: `${IMPACT_COLORS[check.impact]}15`,
                  color:       IMPACT_COLORS[check.impact],
                }}
              >
                {IMPACT_LABELS[check.impact]}
              </span>
            )}
          </div>
        ))}
      </div>

      {report.checks.length > 6 && (
        <div className="px-5 pb-3">
          <button
            onClick={() => setShowAll((p) => !p)}
            className="text-xs"
            style={{ color: "var(--text-4)" }}
          >
            {showAll ? "Ver menos ↑" : `Ver ${report.checks.length - 6} más ↓`}
          </button>
        </div>
      )}

      {/* CTA */}
      <div
        className="px-5 py-4 flex items-center gap-3"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        {report.readyToPublish ? (
          <button
            onClick={onMarkReady}
            disabled={loading || isReady}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-opacity"
            style={{
              background: isReady ? "var(--surface)" : "var(--gold)",
              color:      isReady ? "var(--text-3)" : "#111009",
              border:     isReady ? "1px solid var(--border)" : "none",
              opacity:    loading ? 0.6 : 1,
            }}
          >
            {isReady ? (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Lista para publicar
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {loading ? "Actualizando..." : "Marcar como lista"}
              </>
            )}
          </button>
        ) : (
          <p className="text-xs" style={{ color: "var(--text-4)" }}>
            Completa los {failures.filter((c) => c.impact === "high").length} puntos de <span style={{ color: "#ef4444" }}>alto impacto</span> para poder publicar
          </p>
        )}
        {report.score >= 50 && !report.readyToPublish && (
          <button
            onClick={onMarkReady}
            disabled={loading || isReady}
            className="text-xs ml-auto"
            style={{ color: "var(--text-4)" }}
          >
            {loading ? "" : "Publicar de todas formas →"}
          </button>
        )}
      </div>
    </div>
  )
}
