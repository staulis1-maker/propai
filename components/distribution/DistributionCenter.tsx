"use client"

import { useState } from "react"
import type { DistributionChannel, ListingDistribution, PublicationStatus } from "@/types/publication"
import { DISTRIBUTION_STATUS_LABELS, DISTRIBUTION_STATUS_COLORS } from "@/types/publication"

interface Props {
  channels:      DistributionChannel[]
  distributions: ListingDistribution[]
  listingId:     string
  pubStatus:     PublicationStatus
  onDistributed: (results: Record<string, { success: boolean; externalUrl?: string }>) => void
}

const CHANNEL_TYPE_LABELS = {
  portal:  "Portal",
  social:  "Social",
  email:   "Email",
  website: "Web",
  api:     "API",
} as const

const TYPE_GROUPS: Array<{ type: string; label: string }> = [
  { type: "portal",  label: "Portales inmobiliarios" },
  { type: "social",  label: "Redes sociales"          },
  { type: "website", label: "Sitio web"                },
  { type: "email",   label: "Email"                    },
]

export function DistributionCenter({ channels, distributions, listingId, pubStatus, onDistributed }: Props) {
  const [selected, setSelected]   = useState<Set<string>>(new Set())
  const [distributing, setDist]   = useState(false)
  const [results, setResults]     = useState<Record<string, { success: boolean; externalUrl?: string }>>({})

  const distMap = new Map(distributions.map((d) => [d.channelId, d]))

  function toggleChannel(slug: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(slug)) next.delete(slug)
      else next.add(slug)
      return next
    })
  }

  async function handleDistribute() {
    if (!selected.size) return
    setDist(true)
    try {
      const res = await fetch(`/api/listings/${listingId}/distribute`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ channelSlugs: [...selected], action: "publish" }),
      })
      const data = await res.json()
      setResults(data.results ?? {})
      onDistributed(data.results ?? {})
      setSelected(new Set())
    } finally {
      setDist(false)
    }
  }

  const canDistribute = pubStatus === "ready" || pubStatus === "published"

  return (
    <div className="space-y-5">
      {/* Header */}
      {!canDistribute && (
        <div
          className="rounded-xl px-4 py-3 flex items-center gap-3"
          style={{ background: "rgba(201,169,110,0.06)", border: "1px solid var(--gold-dim)" }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
          />
          <p className="text-xs" style={{ color: "var(--text-2)" }}>
            Marca la ficha como <strong style={{ color: "var(--gold)" }}>Lista para publicar</strong> antes de distribuir en portales
          </p>
        </div>
      )}

      {/* Channels by type */}
      {TYPE_GROUPS.map(({ type, label }) => {
        const group = channels.filter((c) => c.channelType === type)
        if (!group.length) return null

        return (
          <div key={type}>
            <p className="text-[10px] uppercase tracking-widest mb-2.5 font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
              {label}
            </p>
            <div className="space-y-2">
              {group.map((channel) => {
                const dist     = distMap.get(channel.id)
                const distStatus = dist?.status ?? "none"
                const statusColor = DISTRIBUTION_STATUS_COLORS[distStatus]
                const isSelected  = selected.has(channel.slug)
                const isPublished = distStatus === "published"

                return (
                  <div
                    key={channel.id}
                    className="flex items-center gap-3 p-3.5 rounded-xl transition-all"
                    style={{
                      background: isSelected ? "var(--gold-subtle)" : "var(--surface)",
                      border:     `1px solid ${isSelected ? "var(--gold-dim)" : "var(--border)"}`,
                    }}
                  >
                    {/* Channel color dot */}
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold"
                      style={{ background: `${channel.color}20`, color: channel.color, border: `1px solid ${channel.color}30` }}
                    >
                      {channel.name.slice(0, 2).toUpperCase()}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium" style={{ color: "var(--text-1)" }}>{channel.name}</p>
                        <span
                          className="text-[9px] px-1.5 py-0.5 rounded"
                          style={{ background: "var(--bg)", color: "var(--text-4)", border: "1px solid var(--border)" }}
                        >
                          {CHANNEL_TYPE_LABELS[channel.channelType as keyof typeof CHANNEL_TYPE_LABELS]}
                        </span>
                        {channel.requiresApiKey && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded" style={{ background: "#3b82f615", color: "#3b82f6" }}>
                            API
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span
                          className="text-[10px]"
                          style={{ color: statusColor }}
                        >
                          {DISTRIBUTION_STATUS_LABELS[distStatus]}
                        </span>
                        {dist?.lastSyncedAt && (
                          <span className="text-[10px]" style={{ color: "var(--text-4)" }}>
                            · Sync {new Date(dist.lastSyncedAt).toLocaleDateString("es-CL")}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Stats (published only) */}
                    {isPublished && (dist?.viewsCount ?? 0) > 0 && (
                      <div className="flex gap-3 shrink-0">
                        <div className="text-center">
                          <p className="text-xs font-semibold" style={{ color: "var(--text-1)" }}>{dist?.viewsCount}</p>
                          <p className="text-[9px]" style={{ color: "var(--text-4)" }}>vistas</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs font-semibold" style={{ color: "var(--text-1)" }}>{dist?.leadsCount}</p>
                          <p className="text-[9px]" style={{ color: "var(--text-4)" }}>leads</p>
                        </div>
                      </div>
                    )}

                    {/* External link */}
                    {dist?.externalUrl && (
                      <a
                        href={dist.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg shrink-0"
                        style={{ color: "var(--text-4)" }}
                        title="Ver en portal"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    )}

                    {/* Result indicator */}
                    {results[channel.slug] && (
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          background: results[channel.slug].success ? "#22c55e18" : "#ef444418",
                        }}
                      >
                        {results[channel.slug].success ? (
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="#22c55e" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="#ef4444" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        )}
                      </div>
                    )}

                    {/* Select checkbox */}
                    {canDistribute && (
                      <button
                        onClick={() => toggleChannel(channel.slug)}
                        className="w-5 h-5 rounded shrink-0 flex items-center justify-center transition-all"
                        style={{
                          background: isSelected ? "var(--gold)" : "transparent",
                          border:     `1.5px solid ${isSelected ? "var(--gold)" : "var(--border-2)"}`,
                        }}
                      >
                        {isSelected && (
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="#111009" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      {/* Action bar */}
      {canDistribute && selected.size > 0 && (
        <div
          className="sticky bottom-4 flex items-center justify-between px-5 py-3.5 rounded-xl"
          style={{
            background: "var(--bg)",
            border:     "1px solid var(--gold-dim)",
            boxShadow:  "0 8px 32px rgba(0,0,0,0.3)",
          }}
        >
          <p className="text-sm" style={{ color: "var(--text-2)" }}>
            <span className="font-semibold" style={{ color: "var(--text-1)" }}>{selected.size}</span>{" "}
            canal{selected.size > 1 ? "es" : ""} seleccionado{selected.size > 1 ? "s" : ""}
          </p>
          <button
            onClick={handleDistribute}
            disabled={distributing}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-opacity"
            style={{ background: "var(--gold)", color: "#111009", opacity: distributing ? 0.7 : 1 }}
          >
            {distributing ? (
              <>
                <div className="w-3.5 h-3.5 rounded-full border-2 animate-spin" style={{ borderColor: "#111009", borderTopColor: "transparent" }} />
                Publicando...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Distribuir ahora
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
