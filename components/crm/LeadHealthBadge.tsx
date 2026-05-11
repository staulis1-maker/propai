"use client"

import type { LeadHealth, LeadHealthStatus } from "@/types/automation"
import { HEALTH_STATUS_LABELS, HEALTH_STATUS_COLORS } from "@/types/automation"

interface BadgeProps {
  health: LeadHealth
  showScore?: boolean
  size?: "sm" | "md"
}

export function LeadHealthBadge({ health, showScore = false, size = "sm" }: BadgeProps) {
  const color = HEALTH_STATUS_COLORS[health.status]
  const label = HEALTH_STATUS_LABELS[health.status]
  const isSmall = size === "sm"

  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-full"
      style={{
        padding:    isSmall ? "2px 8px" : "4px 10px",
        background: `${color}15`,
        border:     `1px solid ${color}40`,
      }}
    >
      <div
        className="rounded-full shrink-0"
        style={{
          width:      isSmall ? "6px" : "7px",
          height:     isSmall ? "6px" : "7px",
          background: color,
          ...(health.status === "hot" ? { animation: "alma-breathe 2s ease-in-out infinite" } : {}),
        }}
      />
      <span
        className="font-medium"
        style={{
          fontSize: isSmall ? "10px" : "11px",
          color,
        }}
      >
        {label}
        {showScore && ` · ${health.score}`}
      </span>
    </div>
  )
}

// ── Full health panel ─────────────────────────────────────────────

interface PanelProps {
  health:       LeadHealth
  leadName:     string
  suggestion?:  string
}

export function LeadHealthPanel({ health, leadName, suggestion }: PanelProps) {
  const color = HEALTH_STATUS_COLORS[health.status]
  const label = HEALTH_STATUS_LABELS[health.status]

  const bars: Array<{ key: keyof typeof health.breakdown; label: string; max: number }> = [
    { key: "recency",    label: "Recencia",    max: 40 },
    { key: "engagement", label: "Engagement",  max: 30 },
    { key: "pipeline",   label: "Pipeline",    max: 20 },
    { key: "clarity",    label: "Claridad",    max: 10 },
  ]

  return (
    <div
      className="rounded-xl p-4"
      style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
            Lead Health
          </p>
          <p className="text-sm font-medium" style={{ color: "var(--text-1)" }}>{leadName}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tabular-nums" style={{ color }}>{health.score}</p>
          <p className="text-[10px] font-medium" style={{ color }}>{label}</p>
        </div>
      </div>

      {/* Score bar */}
      <div className="h-1.5 rounded-full mb-4" style={{ background: "var(--border-2)" }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${health.score}%`, background: color }}
        />
      </div>

      {/* Breakdown */}
      <div className="space-y-2.5">
        {bars.map(({ key, label: barLabel, max }) => {
          const value = health.breakdown[key]
          const pct   = Math.round((value / max) * 100)
          return (
            <div key={key}>
              <div className="flex justify-between text-[10px] mb-1">
                <span style={{ color: "var(--text-4)" }}>{barLabel}</span>
                <span style={{ color: "var(--text-3)" }}>{value}/{max}</span>
              </div>
              <div className="h-1 rounded-full" style={{ background: "var(--border-2)" }}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, background: pct >= 70 ? color : "var(--border-2)" }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Recommendation */}
      {suggestion && (
        <div
          className="mt-4 pt-3 flex items-start gap-2"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
            style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
          />
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>{suggestion}</p>
        </div>
      )}
    </div>
  )
}
