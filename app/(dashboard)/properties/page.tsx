"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import type { Listing } from "@/types/listing"
import type { ListingPublication, PublicationStatus } from "@/types/publication"
import { PUBLICATION_STATUS_LABELS, PUBLICATION_STATUS_COLORS } from "@/types/publication"
import { PublicationStatusBadge } from "@/components/distribution/PublicationStatusBadge"
import { BulkOperationsBar } from "@/components/distribution/BulkOperationsBar"
import { EmptyState } from "@/components/ui/EmptyState"

interface ListingWithPub {
  listing:     Listing
  publication: ListingPublication | null
}

type FilterStatus = PublicationStatus | "all"
const FILTER_LABELS: Record<FilterStatus, string> = {
  all:       "Todas",
  draft:     "Borrador",
  ready:     "Listas",
  published: "Publicadas",
  archived:  "Archivadas",
  hidden:    "Ocultas",
}

function typeLabel(t: string): string {
  const map: Record<string, string> = {
    departamento: "Depto.", casa: "Casa", oficina: "Oficina",
    local: "Local", terreno: "Terreno", bodega: "Bodega", estacionamiento: "Estac.",
  }
  return map[t] ?? t
}

function PriceText({ price, currency }: { price: number; currency: string }) {
  if (price === 0) return <span style={{ color: "var(--text-4)" }}>Sin precio</span>
  return <>{price.toLocaleString("es-CL")} {currency}</>
}

export default function PropertiesPage() {
  const [items, setItems]             = useState<ListingWithPub[]>([])
  const [loading, setLoading]         = useState(true)
  const [filter, setFilter]           = useState<FilterStatus>("all")
  const [search, setSearch]           = useState("")
  const [selected, setSelected]       = useState<string[]>([])
  const [bulkLoading, setBulkLoading] = useState(false)

  const fetchListings = useCallback(async () => {
    setLoading(true)
    try {
      const [listRes, pubRes] = await Promise.all([
        fetch("/api/listings").then((r) => r.json()),
        fetch("/api/listings/publications").then((r) => r.json()).catch(() => ({ publications: [] })),
      ])
      const listings: Listing[] = listRes.listings ?? []
      const pubs: ListingPublication[] = pubRes.publications ?? []
      const pubMap = new Map(pubs.map((p) => [p.listingId, p]))
      setItems(listings.map((l) => ({ listing: l, publication: pubMap.get(l.id) ?? null })))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchListings() }, [fetchListings])

  const filtered = items.filter((item) => {
    const pubStatus = item.publication?.status ?? "draft"
    if (filter !== "all" && pubStatus !== filter) return false
    if (search) {
      const q = search.toLowerCase()
      const l = item.listing
      return (
        l.generatedTitle?.toLowerCase().includes(q) ||
        l.commune.toLowerCase().includes(q) ||
        l.address?.toLowerCase().includes(q) ||
        l.propertyType.toLowerCase().includes(q)
      )
    }
    return true
  })

  // Status counts
  const counts = items.reduce((acc, item) => {
    const s = item.publication?.status ?? "draft"
    acc[s] = (acc[s] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  function toggleSelect(id: string) {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])
  }

  async function handleBulkArchive() {
    setBulkLoading(true)
    try {
      await Promise.all(selected.map((listingId) =>
        fetch(`/api/listings/${listingId}/publication`, {
          method:  "PATCH",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ status: "archived" }),
        })
      ))
      await fetchListings()
      setSelected([])
    } finally {
      setBulkLoading(false)
    }
  }

  async function handleBulkDuplicate() {
    if (selected.length !== 1) return
    setBulkLoading(true)
    try {
      await fetch(`/api/listings/${selected[0]}/duplicate`, { method: "POST" })
      await fetchListings()
      setSelected([])
    } finally {
      setBulkLoading(false)
    }
  }

  async function handleBulkStatus(status: string) {
    setBulkLoading(true)
    try {
      await Promise.all(selected.map((listingId) =>
        fetch(`/api/listings/${listingId}/publication`, {
          method:  "PATCH",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ status }),
        })
      ))
      await fetchListings()
      setSelected([])
    } finally {
      setBulkLoading(false)
    }
  }

  return (
    <div className="flex-1 overflow-y-auto" style={{ animation: "fade-in-up 0.3s ease-out" }}>
      {/* Header */}
      <div className="px-8 pt-7 pb-5 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: "var(--text-1)" }}>Propiedades</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-4)" }}>
            {items.length} ficha{items.length !== 1 ? "s" : ""} en tu workspace
          </p>
        </div>
        <Link
          href="/generator"
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
          style={{ background: "var(--gold)", color: "#111009" }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Nueva ficha
        </Link>
      </div>

      <div className="px-8 pb-10 space-y-4">
        {/* Status filter tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {(["all", "draft", "ready", "published", "archived"] as FilterStatus[]).map((s) => {
            const count = s === "all" ? items.length : (counts[s] ?? 0)
            const color = s === "all" ? "var(--gold)" : PUBLICATION_STATUS_COLORS[s]
            return (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs shrink-0 transition-all"
                style={{
                  background: filter === s ? `${color}15` : "transparent",
                  color:      filter === s ? color : "var(--text-3)",
                  border:     `1px solid ${filter === s ? `${color}30` : "transparent"}`,
                  fontWeight: filter === s ? 500 : 400,
                }}
              >
                {FILTER_LABELS[s]}
                {count > 0 && (
                  <span
                    className="px-1 py-0.5 rounded text-[9px]"
                    style={{
                      background: filter === s ? `${color}20` : "var(--surface)",
                      color:      filter === s ? color : "var(--text-4)",
                    }}
                  >
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Search */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ color: "var(--text-4)" }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar por título, comuna, dirección..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%", paddingLeft: 36, paddingRight: 12, paddingTop: 9, paddingBottom: 9,
              background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)",
              borderRadius: 10, fontSize: 13, outline: "none",
            }}
          />
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-2">
            {[1,2,3,4].map((i) => (
              <div key={i} className="h-16 rounded-xl animate-pulse" style={{ background: "var(--surface)" }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title={search ? "Sin resultados" : "Sin fichas en esta categoría"}
            description={search ? "Prueba con otro término de búsqueda" : "Genera tu primera ficha con Alma AI"}
            action={!search ? { label: "Generar ficha", href: "/generator" } : undefined}
          />
        ) : (
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: "1px solid var(--border)" }}
          >
            {/* Table header */}
            <div
              className="grid items-center px-4 py-2"
              style={{
                gridTemplateColumns: "20px 1fr 100px 100px 120px 32px",
                gap: 12,
                background: "var(--surface)",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <input
                type="checkbox"
                checked={selected.length === filtered.length && filtered.length > 0}
                onChange={(e) => setSelected(e.target.checked ? filtered.map((i) => i.listing.id) : [])}
                className="rounded"
              />
              <span className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)" }}>
                Propiedad
              </span>
              <span className="text-[10px] uppercase tracking-widest font-semibold text-right" style={{ color: "var(--text-4)" }}>
                Precio
              </span>
              <span className="text-[10px] uppercase tracking-widest font-semibold text-center" style={{ color: "var(--text-4)" }}>
                Estado
              </span>
              <span className="text-[10px] uppercase tracking-widest font-semibold text-center" style={{ color: "var(--text-4)" }}>
                Modificado
              </span>
              <span />
            </div>

            {/* Rows */}
            {filtered.map((item, i) => {
              const { listing, publication } = item
              const status   = publication?.status ?? "draft"
              const isSelect = selected.includes(listing.id)
              const editedAt = publication?.lastEditedAt ?? listing.createdAt

              return (
                <div
                  key={listing.id}
                  className="grid items-center px-4 py-3 transition-colors"
                  style={{
                    gridTemplateColumns: "20px 1fr 100px 100px 120px 32px",
                    gap: 12,
                    background: isSelect ? "var(--gold-subtle)" : i % 2 === 1 ? "rgba(255,255,255,0.01)" : "transparent",
                    borderBottom: i < filtered.length - 1 ? "1px solid var(--border)" : "none",
                  }}
                >
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={isSelect}
                    onChange={() => toggleSelect(listing.id)}
                    className="rounded"
                    onClick={(e) => e.stopPropagation()}
                  />

                  {/* Main info */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className="text-[9px] px-1.5 py-0.5 rounded font-medium shrink-0"
                        style={{ background: "var(--gold-trace)", color: "var(--gold)", border: "1px solid var(--gold-dim)" }}
                      >
                        {typeLabel(listing.propertyType)}
                      </span>
                      <p className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>
                        {listing.generatedTitle || `${typeLabel(listing.propertyType)} en ${listing.commune}`}
                      </p>
                    </div>
                    <p className="text-xs truncate" style={{ color: "var(--text-4)" }}>
                      {listing.commune}
                      {listing.squareMeters > 0 && ` · ${listing.squareMeters}m²`}
                      {listing.bedrooms > 0 && ` · ${listing.bedrooms}D${listing.bathrooms}B`}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="text-right">
                    <p className="text-xs font-semibold" style={{ color: "var(--text-1)" }}>
                      <PriceText price={listing.price} currency={listing.currency} />
                    </p>
                    <p className="text-[10px]" style={{ color: "var(--text-4)" }}>
                      {listing.operation === "venta" ? "Venta" : "Arriendo"}
                    </p>
                  </div>

                  {/* Status */}
                  <div className="flex justify-center">
                    <PublicationStatusBadge
                      status={status}
                      size="xs"
                      pulse={status === "published"}
                    />
                  </div>

                  {/* Edited */}
                  <div className="text-center">
                    <p className="text-[10px]" style={{ color: "var(--text-4)" }}>
                      {new Date(editedAt).toLocaleDateString("es-CL", { day: "numeric", month: "short" })}
                    </p>
                  </div>

                  {/* Actions */}
                  <Link
                    href={`/properties/${listing.id}`}
                    className="p-1.5 rounded-lg flex items-center justify-center transition-colors"
                    style={{ color: "var(--text-4)" }}
                    title="Abrir"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Bulk bar */}
      <BulkOperationsBar
        selectedIds={selected}
        total={filtered.length}
        onSelectAll={() => setSelected(filtered.map((i) => i.listing.id))}
        onClearAll={() => setSelected([])}
        onArchive={handleBulkArchive}
        onDuplicate={handleBulkDuplicate}
        onChangeStatus={handleBulkStatus}
        loading={bulkLoading}
      />
    </div>
  )
}
