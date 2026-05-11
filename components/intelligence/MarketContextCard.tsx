import type { MarketContext } from "@/types/intelligence"
import { TIER_COLORS, TIER_LABELS } from "@/types/intelligence"

interface Props {
  market: MarketContext
}

function DemandBar({ level }: { level: "alta" | "media" | "baja" }) {
  const filled = level === "alta" ? 3 : level === "media" ? 2 : 1
  const color  = level === "alta" ? "#22c55e" : level === "media" ? "#f59e0b" : "#6b7280"
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-1.5 rounded-sm"
          style={{
            width:      "20px",
            background: i <= filled ? color : "var(--border-2)",
          }}
        />
      ))}
    </div>
  )
}

export function MarketContextCard({ market }: Props) {
  const tierColor = TIER_COLORS[market.tier]

  return (
    <div
      className="rounded-[--radius-lg] p-5"
      style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-card)" }}
    >
      <div className="flex items-start justify-between mb-4">
        <p className="text-[10px] uppercase tracking-widest" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
          Contexto de mercado
        </p>
        <span
          className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
          style={{ background: `${tierColor}18`, color: tierColor, border: `1px solid ${tierColor}35` }}
        >
          {TIER_LABELS[market.tier]}
        </span>
      </div>

      {/* Commune name */}
      <p className="text-base font-semibold mb-4" style={{ color: "var(--text-1)" }}>
        {market.commune}
      </p>

      {/* Metrics */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: "var(--text-4)" }}>Precio promedio/m²</span>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold tabular-nums" style={{ color: "var(--text-1)" }}>
              {market.avgPriceM2} UF
            </span>
            <span
              className="text-[10px] font-medium"
              style={{ color: market.priceTrend.startsWith("+") ? "#22c55e" : "#ef4444" }}
            >
              {market.priceTrend}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: "var(--text-4)" }}>Días en mercado</span>
          <span className="text-xs font-semibold tabular-nums" style={{ color: "var(--text-1)" }}>
            ~{market.avgDaysOnMarket} días
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: "var(--text-4)" }}>Demanda</span>
          <DemandBar level={market.demandLevel} />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: "var(--text-4)" }}>Competencia</span>
          <DemandBar level={market.competitionLevel} />
        </div>
      </div>

      {/* Buyer profile */}
      <div
        className="mt-4 pt-3"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <p className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: "var(--text-4)" }}>
          Perfil comprador
        </p>
        <p className="text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>
          {market.topBuyerProfile}
        </p>
      </div>

      {/* Alma market note */}
      <div
        className="mt-3 rounded-lg px-3 py-2.5"
        style={{ background: "var(--gold-trace)", border: "1px solid var(--gold-dim)" }}
      >
        <div className="flex items-start gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full shrink-0 mt-1"
            style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
          />
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>
            {market.marketNote}
          </p>
        </div>
      </div>
    </div>
  )
}
