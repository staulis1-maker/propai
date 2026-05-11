"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"

type FeedbackType = "bug" | "feature" | "general"

const TYPES: Array<{ type: FeedbackType; label: string; icon: string; color: string }> = [
  { type: "bug",     label: "Bug",         icon: "🐛", color: "#ef4444" },
  { type: "feature", label: "Sugerencia",  icon: "💡", color: "#3b82f6" },
  { type: "general", label: "Comentario",  icon: "💬", color: "#6b7280" },
]

const RATINGS = ["😞", "😕", "😐", "🙂", "😍"]

export function FeedbackWidget() {
  const pathname = usePathname()
  const [open,    setOpen]    = useState(false)
  const [type,    setType]    = useState<FeedbackType>("general")
  const [rating,  setRating]  = useState<number | null>(null)
  const [message, setMessage] = useState("")
  const [saving,  setSaving]  = useState(false)
  const [done,    setDone]    = useState(false)

  function reset() {
    setType("general")
    setRating(null)
    setMessage("")
    setDone(false)
  }

  function close() {
    setOpen(false)
    setTimeout(reset, 300)
  }

  async function submit() {
    if (!message.trim()) return
    setSaving(true)
    try {
      await fetch("/api/feedback", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ type, rating, message: message.trim(), page: pathname }),
      })
      setDone(true)
      setTimeout(close, 1800)
    } finally {
      setSaving(false)
    }
  }

  const activeType = TYPES.find((t) => t.type === type)!

  return (
    <>
      {/* Backdrop — close on click outside */}
      {open && (
        <div
          className="fixed inset-0 z-40"
          onClick={close}
        />
      )}

      {/* Panel */}
      {open && (
        <div
          className="fixed z-50 rounded-2xl overflow-hidden shadow-2xl"
          style={{
            bottom:     "calc(60px + env(safe-area-inset-bottom, 0px))",
            right:      16,
            width:      320,
            background: "var(--surface)",
            border:     "1px solid var(--border-2)",
            boxShadow:  "0 20px 60px rgba(0,0,0,0.25), 0 4px 16px rgba(0,0,0,0.12)",
            animation:  "fade-in-up 0.18s ease-out",
          }}
        >
          {/* Accent line */}
          <div className="h-0.5" style={{ background: activeType.color }} />

          {/* Header */}
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
              {done ? "¡Gracias por tu feedback!" : "Compartir feedback"}
            </p>
            <button onClick={close} style={{ color: "var(--text-4)" }}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {done ? (
            <div className="px-4 pb-5 text-center">
              <p className="text-2xl mb-2">✨</p>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>
                Tu comentario fue registrado y lo revisaremos pronto.
              </p>
            </div>
          ) : (
            <div className="px-4 pb-4 space-y-3">
              {/* Type selector */}
              <div className="flex gap-1.5">
                {TYPES.map((t) => (
                  <button
                    key={t.type}
                    onClick={() => setType(t.type)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs transition-all"
                    style={{
                      background: type === t.type ? `${t.color}12` : "var(--surface-2)",
                      border:     `1px solid ${type === t.type ? `${t.color}35` : "var(--border)"}`,
                      color:      type === t.type ? t.color : "var(--text-3)",
                      fontWeight: type === t.type ? 500 : 400,
                    }}
                  >
                    <span>{t.icon}</span>
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Rating */}
              <div>
                <p className="text-[10px] uppercase tracking-widest mb-1.5 font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.12em" }}>
                  ¿Cómo va todo?
                </p>
                <div className="flex gap-2">
                  {RATINGS.map((emoji, i) => (
                    <button
                      key={i}
                      onClick={() => setRating(i + 1)}
                      className="flex-1 text-center text-xl py-1 rounded-lg transition-all"
                      style={{
                        background: rating === i + 1 ? "var(--gold-subtle)" : "var(--surface-2)",
                        border:     `1px solid ${rating === i + 1 ? "var(--gold-dim)" : "var(--border)"}`,
                        transform:  rating === i + 1 ? "scale(1.15)" : "scale(1)",
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <textarea
                placeholder={
                  type === "bug"     ? "Describe qué pasó y cómo reproducirlo..." :
                  type === "feature" ? "¿Qué funcionalidad te ayudaría más?" :
                                       "Cuéntanos lo que quieras..."
                }
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full rounded-xl text-xs px-3 py-2.5 resize-none"
                style={{
                  background: "var(--surface-2)",
                  border:     "1px solid var(--border)",
                  color:      "var(--text-1)",
                  outline:    "none",
                }}
              />

              {/* Submit */}
              <button
                onClick={submit}
                disabled={!message.trim() || saving}
                className="w-full py-2.5 rounded-xl text-sm font-medium transition-opacity"
                style={{
                  background: activeType.color,
                  color:      "#fff",
                  opacity:    !message.trim() || saving ? 0.5 : 1,
                }}
              >
                {saving ? "Enviando..." : "Enviar feedback"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Trigger button */}
      <button
        onClick={() => { setOpen((o) => !o); if (done) reset() }}
        className="fixed z-40 flex items-center gap-1.5 rounded-full text-xs font-medium transition-all active:scale-95"
        style={{
          bottom:     "calc(72px + env(safe-area-inset-bottom, 0px))",
          right:      16,
          background: open ? "var(--surface)" : "var(--gold)",
          color:      open ? "var(--text-3)" : "#111009",
          border:     open ? "1px solid var(--border-2)" : "none",
          padding:    "8px 14px",
          boxShadow:  open ? "none" : "0 2px 12px rgba(154,117,80,0.25)",
        }}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        {open ? "Cerrar" : "Feedback"}
      </button>
    </>
  )
}
