"use client"

import { useEffect, useState } from "react"
import type { FeedbackEntry, FeedbackStatus } from "@/types/admin"

const TYPE_LABELS: Record<string, string> = {
  bug:     "Bug",
  feature: "Mejora",
  general: "General",
}

const TYPE_COLORS: Record<string, string> = {
  bug:     "#ef4444",
  feature: "#3b82f6",
  general: "#6b7280",
}

const STATUS_LABELS: Record<string, string> = {
  new:      "Nuevo",
  reviewed: "Revisado",
  resolved: "Resuelto",
}

const STATUS_COLORS: Record<string, string> = {
  new:      "#B8956A",
  reviewed: "#3b82f6",
  resolved: "#22c55e",
}

const RATING_EMOJI = ["", "😞", "😕", "😐", "🙂", "😍"]

export default function AdminFeedbackPage() {
  const [entries, setEntries] = useState<FeedbackEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "new" | "bug" | "feature" | "general">("all")
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    fetchFeedback()
  }, [])

  async function fetchFeedback() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/feedback")
      if (res.ok) {
        const data = await res.json()
        setEntries(data.feedback ?? [])
      }
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(id: string, status: FeedbackStatus) {
    setUpdating(id)
    try {
      await fetch(`/api/admin/feedback/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      setEntries((prev) => prev.map((e) => e.id === id ? { ...e, status } : e))
    } finally {
      setUpdating(null)
    }
  }

  const filtered = entries.filter((e) => {
    if (filter === "new")     return e.status === "new"
    if (filter === "bug")     return e.type === "bug"
    if (filter === "feature") return e.type === "feature"
    if (filter === "general") return e.type === "general"
    return true
  })

  const newCount = entries.filter((e) => e.status === "new").length

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold" style={{ color: "#EAE3D9" }}>Feedback</h1>
          <p className="text-xs mt-0.5" style={{ color: "#625C55" }}>
            {entries.length} entradas · {newCount} sin revisar
          </p>
        </div>
        <button
          onClick={fetchFeedback}
          className="text-xs px-3 py-1.5 rounded-lg"
          style={{ background: "rgba(184,149,106,0.1)", color: "#B8956A" }}
        >
          Actualizar
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {(["all", "new", "bug", "feature", "general"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="text-xs px-3 py-1.5 rounded-lg transition-all"
            style={{
              background: filter === f ? "rgba(184,149,106,0.15)" : "rgba(255,248,230,0.04)",
              color:      filter === f ? "#B8956A" : "#625C55",
              border:     `1px solid ${filter === f ? "rgba(184,149,106,0.3)" : "rgba(255,248,230,0.06)"}`,
            }}
          >
            {f === "all" ? "Todo" : f === "new" ? `Sin revisar (${newCount})` : TYPE_LABELS[f]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm py-8 text-center" style={{ color: "#3E3A35" }}>Cargando…</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm py-8 text-center" style={{ color: "#3E3A35" }}>Sin entradas</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl p-4"
              style={{
                background: "rgba(255,248,230,0.03)",
                border: `1px solid ${entry.status === "new" ? "rgba(184,149,106,0.15)" : "rgba(255,248,230,0.06)"}`,
              }}
            >
              <div className="flex items-start gap-3">
                {/* Rating */}
                <div className="text-xl shrink-0 mt-0.5">
                  {entry.rating ? RATING_EMOJI[entry.rating] : "—"}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Header row */}
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                      style={{ background: `${TYPE_COLORS[entry.type]}18`, color: TYPE_COLORS[entry.type] }}
                    >
                      {TYPE_LABELS[entry.type] ?? entry.type}
                    </span>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                      style={{ background: `${STATUS_COLORS[entry.status]}18`, color: STATUS_COLORS[entry.status] }}
                    >
                      {STATUS_LABELS[entry.status] ?? entry.status}
                    </span>
                    {entry.page && (
                      <span className="text-[10px]" style={{ color: "#3E3A35" }}>
                        {entry.page}
                      </span>
                    )}
                    <span className="text-[10px] ml-auto" style={{ color: "#3E3A35" }}>
                      {entry.userEmail ?? "anónimo"}
                    </span>
                    <span className="text-[10px]" style={{ color: "#3E3A35" }}>
                      {new Date(entry.createdAt).toLocaleDateString("es-CL")}
                    </span>
                  </div>

                  {/* Message */}
                  {entry.message && (
                    <p className="text-sm leading-relaxed" style={{ color: "#EAE3D9" }}>
                      {entry.message}
                    </p>
                  )}
                </div>

                {/* Status actions */}
                <div className="flex flex-col gap-1 shrink-0">
                  {entry.status === "new" && (
                    <button
                      onClick={() => updateStatus(entry.id, "reviewed" as FeedbackStatus)}
                      disabled={updating === entry.id}
                      className="text-[10px] px-2 py-1 rounded whitespace-nowrap"
                      style={{ background: "rgba(59,130,246,0.1)", color: "#3b82f6" }}
                    >
                      Revisar
                    </button>
                  )}
                  {entry.status !== "resolved" && (
                    <button
                      onClick={() => updateStatus(entry.id, "resolved" as FeedbackStatus)}
                      disabled={updating === entry.id}
                      className="text-[10px] px-2 py-1 rounded whitespace-nowrap"
                      style={{ background: "rgba(34,197,94,0.1)", color: "#22c55e" }}
                    >
                      Resolver
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
