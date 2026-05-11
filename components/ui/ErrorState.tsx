"use client"

interface ErrorStateProps {
  title?:       string
  description?: string
  onRetry?:     () => void
  compact?:     boolean
}

/**
 * Inline error state for partial page failures (data-fetch errors within a page).
 * For full-page errors, Next.js error.tsx handles it.
 */
export function ErrorState({
  title       = "No se pudo cargar",
  description = "Ocurrió un error al obtener los datos. Intenta de nuevo.",
  onRetry,
  compact     = false,
}: ErrorStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${compact ? "py-8 px-4" : "py-16 px-6"}`}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
        style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)" }}
      >
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
          style={{ color: "#ef4444" }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
      </div>

      <p className="text-sm font-medium mb-1" style={{ color: "var(--text-1)" }}>
        {title}
      </p>
      <p className="text-xs max-w-xs leading-relaxed" style={{ color: "var(--text-3)" }}>
        {description}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-5 text-xs px-4 py-2 rounded-lg transition-all"
          style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-2)" }}
        >
          Intentar de nuevo
        </button>
      )}
    </div>
  )
}

/** Inline API error banner — use inside forms or panels */
export function ApiErrorBanner({ message }: { message: string }) {
  return (
    <div
      className="rounded-xl px-4 py-3 text-xs leading-relaxed"
      role="alert"
      style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)", color: "#f87171" }}
    >
      {message}
    </div>
  )
}

/** Subtle info banner */
export function InfoBanner({ message }: { message: string }) {
  return (
    <div
      className="rounded-xl px-4 py-3 text-xs leading-relaxed flex items-start gap-2"
      style={{ background: "rgba(184,149,106,0.08)", border: "1px solid rgba(184,149,106,0.2)", color: "var(--text-2)" }}
    >
      <svg className="w-3.5 h-3.5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ color: "var(--gold)" }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      {message}
    </div>
  )
}
