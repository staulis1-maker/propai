"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import type { Listing } from "@/types/listing"
import type {
  ListingPublication, ListingDistribution, DistributionChannel,
  ListingMedia, OptimizationReport, PublicationStatus,
} from "@/types/publication"
import { PUBLICATION_STATUS_LABELS, PUBLICATION_STATUS_COLORS } from "@/types/publication"
import { PublicationStatusBadge } from "@/components/distribution/PublicationStatusBadge"
import { WorkflowStepper }       from "@/components/distribution/WorkflowStepper"
import { AlmaOptimizationPanel } from "@/components/distribution/AlmaOptimizationPanel"
import { DistributionCenter }    from "@/components/distribution/DistributionCenter"
import { MediaGallery }          from "@/components/distribution/MediaGallery"
import { ListingPerformance }    from "@/components/distribution/ListingPerformance"

type Tab = "overview" | "distribution" | "media" | "performance"

const TABS: { id: Tab; label: string }[] = [
  { id: "overview",     label: "Resumen"       },
  { id: "distribution", label: "Distribución"  },
  { id: "media",        label: "Galería"        },
  { id: "performance",  label: "Rendimiento"   },
]

function typeLabel(t: string): string {
  const map: Record<string, string> = {
    departamento: "Departamento", casa: "Casa", oficina: "Oficina",
    local: "Local", terreno: "Terreno", bodega: "Bodega", estacionamiento: "Estacionamiento",
  }
  return map[t] ?? t
}

export default function PropertyDetailPage() {
  const { id }  = useParams<{ id: string }>()
  const router  = useRouter()

  const [listing,      setListing]      = useState<Listing | null>(null)
  const [publication,  setPublication]  = useState<ListingPublication | null>(null)
  const [distributions, setDists]       = useState<ListingDistribution[]>([])
  const [channels,     setChannels]     = useState<DistributionChannel[]>([])
  const [media,        setMedia]        = useState<ListingMedia[]>([])
  const [optimization, setOptimization] = useState<OptimizationReport | null>(null)
  const [metrics,      setMetrics]      = useState<{ totals: { views: number; clicks: number; leads: number; saves: number; shares: number } | null }>({ totals: null })
  const [loading,      setLoading]      = useState(true)
  const [statusLoading, setStatusLoading] = useState(false)
  const [activeTab,    setActiveTab]    = useState<Tab>("overview")

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [listingRes, pubRes, metricsRes] = await Promise.all([
        fetch(`/api/listings/${id}`).then((r) => r.json()),
        fetch(`/api/listings/${id}/publication`).then((r) => r.json()),
        fetch(`/api/listings/${id}/metrics`).then((r) => r.json()),
      ])

      setListing(listingRes.listing ?? null)
      setPublication(pubRes.publication ?? null)
      setDists(pubRes.distributions ?? [])
      setChannels(pubRes.channels ?? [])
      setMedia(pubRes.media ?? [])
      setOptimization(pubRes.optimization ?? null)
      setMetrics({ totals: metricsRes.totals ?? null })
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  async function handleStatusChange(status: PublicationStatus) {
    setStatusLoading(true)
    try {
      await fetch(`/api/listings/${id}/publication`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ status, optimizationScore: optimization?.score }),
      })
      setPublication((prev) => prev ? { ...prev, status } : prev)
    } finally {
      setStatusLoading(false)
    }
  }

  async function handleDuplicate() {
    if (!confirm("¿Duplicar esta ficha?")) return
    const res  = await fetch(`/api/listings/${id}/duplicate`, { method: "POST" })
    const data = await res.json()
    if (data.listing) router.push(`/properties/${data.listing.id}`)
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--gold)" }} />
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p style={{ color: "var(--text-4)" }}>Ficha no encontrada</p>
      </div>
    )
  }

  const pubStatus  = publication?.status ?? "draft"
  const pubColor   = PUBLICATION_STATUS_COLORS[pubStatus]
  const published  = distributions.some((d) => d.status === "published")

  return (
    <div className="flex-1 overflow-y-auto" style={{ animation: "fade-in-up 0.3s ease-out" }}>
      {/* Back nav */}
      <div className="px-8 pt-5 pb-0">
        <Link href="/properties" className="flex items-center gap-1.5 text-xs mb-5" style={{ color: "var(--text-4)" }}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Propiedades
        </Link>

        {/* Header */}
        <div className="flex items-start gap-4 mb-5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 mb-2">
              <span
                className="text-xs px-2 py-0.5 rounded font-medium shrink-0"
                style={{ background: "var(--gold-trace)", color: "var(--gold)", border: "1px solid var(--gold-dim)" }}
              >
                {typeLabel(listing.propertyType)}
              </span>
              <PublicationStatusBadge status={pubStatus} pulse={pubStatus === "published"} />
            </div>
            <h1 className="text-xl font-semibold mb-1" style={{ color: "var(--text-1)" }}>
              {listing.generatedTitle || `${typeLabel(listing.propertyType)} en ${listing.commune}`}
            </h1>
            <p className="text-sm" style={{ color: "var(--text-3)" }}>
              {listing.commune}{listing.address ? ` · ${listing.address}` : ""} ·{" "}
              {listing.price.toLocaleString("es-CL")} {listing.currency}
            </p>
          </div>

          {/* Quick actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleDuplicate}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs"
              style={{ background: "var(--surface)", color: "var(--text-2)", border: "1px solid var(--border)" }}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Duplicar
            </button>

            {/* Status selector */}
            <div className="flex items-center gap-1.5">
              {(["draft", "ready", "published", "hidden", "archived"] as PublicationStatus[]).map((s) => {
                if (s === pubStatus) return null
                if (s === "published") return null // only via distribution
                return (
                  <button
                    key={s}
                    onClick={() => handleStatusChange(s)}
                    disabled={statusLoading}
                    className="text-xs px-2.5 py-1.5 rounded-lg transition-all"
                    style={{
                      background: "var(--surface)",
                      color:      PUBLICATION_STATUS_COLORS[s],
                      border:     `1px solid ${PUBLICATION_STATUS_COLORS[s]}30`,
                    }}
                  >
                    → {PUBLICATION_STATUS_LABELS[s]}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Workflow stepper */}
        <div
          className="rounded-xl px-5 py-4 mb-5"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <WorkflowStepper status={pubStatus} />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-0" style={{ borderBottom: "1px solid var(--border)" }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="px-4 py-2.5 text-sm transition-colors relative"
              style={{
                color:        activeTab === tab.id ? "var(--gold)" : "var(--text-3)",
                fontWeight:   activeTab === tab.id ? 500 : 400,
                borderBottom: activeTab === tab.id ? "2px solid var(--gold)" : "2px solid transparent",
                marginBottom: -1,
              }}
            >
              {tab.label}
              {tab.id === "distribution" && distributions.filter((d) => d.status === "published").length > 0 && (
                <span
                  className="ml-1.5 w-1.5 h-1.5 rounded-full inline-block"
                  style={{ background: "#22c55e" }}
                />
              )}
              {tab.id === "media" && media.length > 0 && (
                <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: "var(--surface)", color: "var(--text-4)" }}>
                  {media.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="px-8 pt-5 pb-10">

        {/* ── Overview ── */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            {/* Optimization panel */}
            {optimization && (
              <AlmaOptimizationPanel
                report={optimization}
                isReady={pubStatus === "ready" || pubStatus === "published"}
                loading={statusLoading}
                onMarkReady={() => handleStatusChange("ready")}
              />
            )}

            {/* Property details */}
            <div
              className="rounded-xl p-5"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <p className="text-[10px] uppercase tracking-widest mb-4 font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
                Datos de la propiedad
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Tipo",        value: typeLabel(listing.propertyType)               },
                  { label: "Operación",   value: listing.operation === "venta" ? "Venta" : "Arriendo" },
                  { label: "Comuna",      value: listing.commune                               },
                  { label: "Superficie",  value: listing.squareMeters > 0 ? `${listing.squareMeters} m²` : "—"   },
                  { label: "Dormitorios", value: listing.bedrooms > 0 ? listing.bedrooms : "—" },
                  { label: "Baños",       value: listing.bathrooms > 0 ? listing.bathrooms : "—"},
                  { label: "Precio",      value: `${listing.price.toLocaleString("es-CL")} ${listing.currency}` },
                  { label: "Estacion.",   value: listing.parking > 0 ? listing.parking : "—"  },
                  { label: "Creado",      value: new Date(listing.createdAt).toLocaleDateString("es-CL") },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg p-3"
                    style={{ background: "var(--bg)", border: "1px solid var(--border)" }}
                  >
                    <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "var(--text-4)" }}>{item.label}</p>
                    <p className="text-sm font-medium" style={{ color: "var(--text-1)" }}>{String(item.value)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Generated title */}
            {listing.generatedTitle && (
              <div
                className="rounded-xl p-5"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <p className="text-[10px] uppercase tracking-widest mb-2 font-semibold" style={{ color: "var(--text-4)" }}>Título generado</p>
                <p className="text-sm font-medium" style={{ color: "var(--text-1)" }}>{listing.generatedTitle}</p>
              </div>
            )}

            {/* Description */}
            {listing.generatedDescription && (
              <div
                className="rounded-xl p-5"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <p className="text-[10px] uppercase tracking-widest mb-2 font-semibold" style={{ color: "var(--text-4)" }}>Descripción</p>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
                  {listing.generatedDescription}
                </p>
              </div>
            )}

            {/* Highlights */}
            {listing.generatedHighlights.length > 0 && (
              <div
                className="rounded-xl p-5"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <p className="text-[10px] uppercase tracking-widest mb-3 font-semibold" style={{ color: "var(--text-4)" }}>Highlights</p>
                <div className="flex flex-wrap gap-2">
                  {listing.generatedHighlights.map((h, i) => (
                    <span
                      key={i}
                      className="text-xs px-3 py-1.5 rounded-lg"
                      style={{ background: "var(--gold-trace)", color: "var(--gold)", border: "1px solid var(--gold-dim)" }}
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Link to full content */}
            <Link
              href={`/history?listing=${listing.id}`}
              className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm transition-colors"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-3)" }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Ver ficha completa con todas las pestañas →
            </Link>
          </div>
        )}

        {/* ── Distribution ── */}
        {activeTab === "distribution" && (
          <DistributionCenter
            channels={channels}
            distributions={distributions}
            listingId={id}
            pubStatus={pubStatus}
            onDistributed={(_results) => {
              loadData()
            }}
          />
        )}

        {/* ── Media ── */}
        {activeTab === "media" && (
          <MediaGallery
            media={media}
            listingId={id}
            onChanged={loadData}
          />
        )}

        {/* ── Performance ── */}
        {activeTab === "performance" && (
          <ListingPerformance
            distributions={distributions}
            channels={channels}
            totals={metrics.totals}
            isPublished={published}
          />
        )}
      </div>
    </div>
  )
}
