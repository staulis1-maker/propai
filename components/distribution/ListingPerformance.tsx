"use client"

import type { ListingDistribution, DistributionChannel } from "@/types/publication"

interface Totals {
  views:  number
  clicks: number
  leads:  number
  saves:  number
  shares: number
}

interface Props {
  distributions: ListingDistribution[]
  channels:      DistributionChannel[]
  totals:        Totals | null
  isPublished:   boolean
}

const METRICS = [
  { key: "views",  label: "Vistas",    icon: "👁", color: "#3b82f6" },
  { key: "clicks", label: "Clics",     icon: "🖱", color: "#c9a96e" },
  { key: "leads",  label: "Leads",     icon: "👤", color: "#22c55e" },
  { key: "saves",  label: "Guardados", icon: "🔖", color: "#8b5cf6" },
  { key: "shares", label: "Compartidos", icon: "📤", color: "#f59e0b" },
] as const

function PlaceholderBar({ label, color }: { label: string; color: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs" style={{ color: "var(--text-3)" }}>{label}</span>
        <span className="text-xs" style={{ color: "var(--text-4)" }}>—</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
        <div
          className="h-full rounded-full"
          style={{ width: "0%", background: color, transition: "width 1s ease" }}
        />
      </div>
    </div>
  )
}

export function ListingPerformance({ distributions, channels, totals, isPublished }: Props) {
  const channelMap = new Map(channels.map((c) => [c.id, c]))
  const published  = distributions.filter((d) => d.status === "published")

  if (!isPublished) {
    return (
      <div className="space-y-5">
        {/* Scaffold cards */}
        <div className="grid grid-cols-5 gap-3">
          {METRICS.map((m) => (
            <div
              key={m.key}
              className="rounded-xl p-3.5 text-center"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <p className="text-2xl mb-1 opacity-30">{m.icon}</p>
              <p className="text-xl font-bold" style={{ color: "var(--text-4)" }}>—</p>
              <p className="text-[10px] uppercase tracking-widest mt-1" style={{ color: "var(--text-4)" }}>
                {m.label}
              </p>
            </div>
          ))}
        </div>

        {/* Message */}
        <div
          className="rounded-xl p-5 text-center"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <p className="text-sm font-medium mb-1.5" style={{ color: "var(--text-2)" }}>
            Sin datos de rendimiento todavía
          </p>
          <p className="text-xs" style={{ color: "var(--text-4)" }}>
            Distribuye la ficha en portales para empezar a acumular vistas, clics y leads.
            Los datos se sincronizarán automáticamente cuando conectes las APIs de los portales.
          </p>
        </div>

        {/* Future integrations scaffold */}
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <p className="text-[10px] uppercase tracking-widest mb-3 font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
            Métricas por canal — próximamente
          </p>
          <div className="space-y-3">
            {["Vistas únicas", "Tasa de clics", "Leads generados", "Tiempo en página"].map((label) => (
              <PlaceholderBar key={label} label={label} color="var(--gold)" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Published with potentially some data
  return (
    <div className="space-y-5">
      {/* Metric totals */}
      <div className="grid grid-cols-5 gap-3">
        {METRICS.map((m) => {
          const val = totals?.[m.key] ?? 0
          return (
            <div
              key={m.key}
              className="rounded-xl p-3.5 text-center"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <p className="text-xl font-bold tabular-nums" style={{ color: val > 0 ? m.color : "var(--text-4)" }}>
                {val > 0 ? val.toLocaleString("es-CL") : "—"}
              </p>
              <p className="text-[10px] uppercase tracking-widest mt-1" style={{ color: "var(--text-4)" }}>
                {m.label}
              </p>
            </div>
          )
        })}
      </div>

      {/* Per-channel breakdown */}
      {published.length > 0 && (
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <p className="text-[10px] uppercase tracking-widest mb-3 font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
            Rendimiento por canal
          </p>
          <div className="space-y-3">
            {published.map((d) => {
              const ch = channelMap.get(d.channelId)
              if (!ch) return null
              return (
                <div key={d.id} className="flex items-center gap-3">
                  <div
                    className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 text-xs font-bold"
                    style={{ background: `${ch.color}20`, color: ch.color }}
                  >
                    {ch.name.slice(0, 2)}
                  </div>
                  <p className="text-xs flex-1" style={{ color: "var(--text-2)" }}>{ch.name}</p>
                  <div className="flex gap-4">
                    <div className="text-center">
                      <p className="text-xs font-semibold tabular-nums" style={{ color: "#3b82f6" }}>{d.viewsCount}</p>
                      <p className="text-[9px]" style={{ color: "var(--text-4)" }}>vistas</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-semibold tabular-nums" style={{ color: "#22c55e" }}>{d.leadsCount}</p>
                      <p className="text-[9px]" style={{ color: "var(--text-4)" }}>leads</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Alma note */}
      <div
        className="rounded-xl p-4 flex items-start gap-3"
        style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}
      >
        <div
          className="w-1.5 h-1.5 rounded-full mt-1 shrink-0"
          style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
        />
        <p className="text-xs" style={{ color: "var(--text-2)" }}>
          <span className="font-medium" style={{ color: "var(--gold)" }}>Alma</span>{" "}
          actualizará las métricas automáticamente cuando los portales provean acceso a su API de analytics.
          Por ahora puedes registrar los datos manualmente desde el portal correspondiente.
        </p>
      </div>
    </div>
  )
}
