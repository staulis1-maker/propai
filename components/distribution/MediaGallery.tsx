"use client"

import { useState, useRef, useCallback } from "react"
import type { ListingMedia } from "@/types/publication"

interface Props {
  media:       ListingMedia[]
  listingId:   string
  onChanged:   () => void
}

export function MediaGallery({ media, listingId, onChanged }: Props) {
  const [uploading, setUploading]     = useState(false)
  const [dragOver, setDragOver]       = useState(false)
  const [error, setError]             = useState<string | null>(null)
  const [urlInput, setUrlInput]       = useState("")
  const [showUrlInput, setShowUrlInput] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const images = media.filter((m) => m.mediaType === "image")
  const cover  = images.find((m) => m.isCover) ?? images[0] ?? null

  async function addByUrl() {
    if (!urlInput.trim()) return
    setUploading(true)
    setError(null)
    try {
      const res = await fetch(`/api/listings/${listingId}/media`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ url: urlInput.trim(), isCover: media.length === 0 }),
      })
      if (!res.ok) throw new Error("Error agregando imagen")
      setUrlInput("")
      setShowUrlInput(false)
      onChanged()
    } catch {
      setError("No se pudo agregar la imagen")
    } finally {
      setUploading(false)
    }
  }

  async function handleSetCover(mediaId: string) {
    await fetch(`/api/listings/${listingId}/media`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ action: "set_cover", mediaId }),
    })
    onChanged()
  }

  async function handleDelete(mediaId: string) {
    await fetch(`/api/listings/${listingId}/media`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ action: "delete", mediaId }),
    })
    onChanged()
  }

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const url = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain")
    if (url) {
      setUrlInput(url)
      setShowUrlInput(true)
    }
  }, [])

  return (
    <div className="space-y-5">
      {/* Drop zone / empty state */}
      {images.length === 0 && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className="rounded-2xl flex flex-col items-center justify-center py-16 text-center transition-all"
          style={{
            border:     `2px dashed ${dragOver ? "var(--gold)" : "var(--border-2)"}`,
            background: dragOver ? "var(--gold-subtle)" : "var(--surface)",
          }}
        >
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: "var(--gold-trace)", border: "1px solid var(--gold-dim)" }}
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="var(--gold)" strokeWidth={1.4}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm font-medium mb-1" style={{ color: "var(--text-1)" }}>Sin fotos todavía</p>
          <p className="text-xs mb-4" style={{ color: "var(--text-4)" }}>
            Las fichas con fotos reciben 90% más contactos
          </p>
          <button
            onClick={() => setShowUrlInput(true)}
            className="text-xs px-3 py-1.5 rounded-lg"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            Agregar imagen por URL
          </button>
        </div>
      )}

      {/* Grid */}
      {images.length > 0 && (
        <div>
          {/* Cover */}
          {cover && (
            <div className="mb-3 relative rounded-xl overflow-hidden" style={{ aspectRatio: "16/9", background: "var(--surface)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cover.url}
                alt={cover.altText ?? "Foto principal"}
                className="w-full h-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23374151' width='100' height='100'/%3E%3C/svg%3E" }}
              />
              <div className="absolute top-2 left-2">
                <span
                  className="text-[9px] px-2 py-1 rounded-md font-semibold uppercase tracking-wider"
                  style={{ background: "var(--gold)", color: "#111009" }}
                >
                  Portada
                </span>
              </div>
              <button
                onClick={() => handleDelete(cover.id)}
                className="absolute top-2 right-2 w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: "rgba(0,0,0,0.6)" }}
              >
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* Grid of others */}
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.filter((m) => !m.isCover).map((m) => (
                <div
                  key={m.id}
                  className="relative group rounded-lg overflow-hidden"
                  style={{ aspectRatio: "1", background: "var(--surface)" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.url}
                    alt={m.altText ?? ""}
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23374151' width='100' height='100'/%3E%3C/svg%3E" }}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                    <button
                      onClick={() => handleSetCover(m.id)}
                      className="text-[9px] bg-white/20 backdrop-blur-sm text-white px-1.5 py-1 rounded"
                    >
                      Portada
                    </button>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="text-[9px] bg-red-500/80 text-white px-1.5 py-1 rounded"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}

              {/* Add more slot */}
              <button
                onClick={() => setShowUrlInput(true)}
                className="rounded-lg flex flex-col items-center justify-center gap-1 transition-all"
                style={{
                  aspectRatio: "1",
                  background:  "var(--surface)",
                  border:      "2px dashed var(--border-2)",
                  color:       "var(--text-4)",
                }}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-[9px]">Agregar</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add button (when have images) */}
      {images.length > 0 && (
        <button
          onClick={() => setShowUrlInput((p) => !p)}
          className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg"
          style={{ background: "var(--surface)", color: "var(--text-3)", border: "1px solid var(--border)" }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Agregar imagen
        </button>
      )}

      {/* URL input */}
      {showUrlInput && (
        <div
          className="rounded-xl p-4 space-y-3"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <p className="text-xs font-medium" style={{ color: "var(--text-2)" }}>URL de la imagen</p>
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="https://..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addByUrl()}
              autoFocus
              style={{
                flex: 1, background: "var(--bg)", border: "1px solid var(--border)",
                color: "var(--text-1)", borderRadius: 8, fontSize: 13, padding: "8px 12px", outline: "none",
              }}
            />
            <button
              onClick={addByUrl}
              disabled={uploading || !urlInput.trim()}
              className="px-3 py-2 rounded-lg text-sm font-medium"
              style={{ background: "var(--gold)", color: "#111009", opacity: uploading ? 0.6 : 1 }}
            >
              {uploading ? "..." : "Agregar"}
            </button>
            <button
              onClick={() => { setShowUrlInput(false); setUrlInput("") }}
              className="px-3 py-2 rounded-lg text-sm"
              style={{ background: "var(--bg)", color: "var(--text-4)", border: "1px solid var(--border)" }}
            >
              ✕
            </button>
          </div>
          {error && <p className="text-xs" style={{ color: "#ef4444" }}>{error}</p>}
          <p className="text-xs" style={{ color: "var(--text-4)" }}>
            Formatos: JPG, PNG, WebP. Recomendado: 1200×800px mínimo.
          </p>
        </div>
      )}

      {/* Format guidelines */}
      <div
        className="rounded-xl p-4"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <p className="text-[10px] uppercase tracking-widest mb-3 font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
          Guía de formatos
        </p>
        <div className="space-y-1.5 text-xs" style={{ color: "var(--text-3)" }}>
          <p>📐 <strong style={{ color: "var(--text-2)" }}>Portales:</strong> JPG/PNG, mín. 800×600px</p>
          <p>📱 <strong style={{ color: "var(--text-2)" }}>Instagram:</strong> 1080×1080px (cuadrada) o 1080×1350px</p>
          <p>💻 <strong style={{ color: "var(--text-2)" }}>Facebook:</strong> 1200×630px recomendado</p>
          <p>📹 <strong style={{ color: "var(--text-2)" }}>Video:</strong> MP4, máx. 500MB — disponible próximamente</p>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
      />
    </div>
  )
}
