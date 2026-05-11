"use client"

import { useEffect, useState } from "react"
import type { PropertyScore } from "@/types/intelligence"
import { GRADE_COLORS, GRADE_LABELS } from "@/types/intelligence"

const RING_R   = 38
const RING_CX  = 50
const RING_CY  = 50
const CIRC     = 2 * Math.PI * RING_R   // ≈ 238.76

interface Props {
  score: PropertyScore
}

const DIM_LABELS = {
  commercial:   "Atractivo comercial",
  content:      "Calidad contenido",
  completeness: "Completitud",
  marketing:    "Marketing",
}
const DIM_MAX = {
  commercial: 35, content: 30, completeness: 20, marketing: 15,
}

export function PropertyScoreCard({ score }: Props) {
  const [animated, setAnimated] = useState(false)
  useEffect(() => { requestAnimationFrame(() => setAnimated(true)) }, [])

  const color  = GRADE_COLORS[score.grade]
  const offset = animated ? CIRC * (1 - score.total / 100) : CIRC

  return (
    <div
      className="rounded-[--radius-lg] p-5"
      style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-card)" }}
    >
      <p className="text-[10px] uppercase tracking-widest mb-4" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
        Score de publicación
      </p>

      <div className="flex items-center gap-6">
        {/* SVG Ring */}
        <div className="relative shrink-0" style={{ width: 100, height: 100 }}>
          <svg viewBox="0 0 100 100" className="w-full h-full" style={{ transform: "rotate(-90deg)" }}>
            {/* Background ring */}
            <circle
              cx={RING_CX} cy={RING_CY} r={RING_R}
              fill="none"
              stroke="var(--border-2)"
              strokeWidth={8}
            />
            {/* Score ring */}
            <circle
              cx={RING_CX} cy={RING_CY} r={RING_R}
              fill="none"
              stroke={color}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)" }}
            />
          </svg>
          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tabular-nums leading-none" style={{ color }}>
              {score.total}
            </span>
            <span
              className="text-[9px] font-bold uppercase tracking-widest mt-0.5 px-1.5 py-0.5 rounded"
              style={{ background: `${color}20`, color }}
            >
              {score.grade}
            </span>
          </div>
        </div>

        {/* Breakdown bars */}
        <div className="flex-1 space-y-2.5">
          {(Object.entries(score.breakdown) as [keyof typeof score.breakdown, number][]).map(([key, val]) => {
            const max = DIM_MAX[key]
            const pct = Math.round((val / max) * 100)
            const barColor = pct >= 75 ? color : pct >= 50 ? "var(--gold)" : "var(--border-2)"
            return (
              <div key={key}>
                <div className="flex justify-between text-[10px] mb-1">
                  <span style={{ color: "var(--text-4)" }}>{DIM_LABELS[key]}</span>
                  <span className="tabular-nums" style={{ color: "var(--text-3)" }}>{val}/{max}</span>
                </div>
                <div className="h-1 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: animated ? `${pct}%` : "0%",
                      background: barColor,
                      transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Grade label */}
      <div
        className="mt-4 pt-3 flex items-center justify-between"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <p className="text-xs" style={{ color: "var(--text-3)" }}>
          Calidad del listado:{" "}
          <span className="font-semibold" style={{ color }}>
            {GRADE_LABELS[score.grade]}
          </span>
        </p>
        <span
          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
          style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}
        >
          {score.total} / 100
        </span>
      </div>
    </div>
  )
}
