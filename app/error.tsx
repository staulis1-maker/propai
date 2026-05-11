"use client"

import { useEffect } from "react"
import Link from "next/link"
import { captureException } from "@/lib/monitoring"

interface Props {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: Props) {
  useEffect(() => {
    captureException(error, { metadata: { digest: error.digest } })
  }, [error])

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{ background: "var(--bg)" }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
        style={{ background: "var(--surface-2)", border: "1px solid var(--border-2)" }}
      >
        <svg className="w-6 h-6" style={{ color: "var(--text-3)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>

      <h1 className="text-lg font-semibold mb-2" style={{ color: "var(--text-1)" }}>
        Algo salió mal
      </h1>
      <p className="text-sm max-w-sm mb-8" style={{ color: "var(--text-3)" }}>
        Ocurrió un error inesperado. Si el problema persiste, contáctanos.
      </p>

      <div className="flex items-center gap-3">
        <button
          onClick={reset}
          className="inline-flex items-center h-9 px-4 rounded-lg text-sm font-medium transition-colors"
          style={{ background: "var(--gold)", color: "#0a0a09" }}
        >
          Intentar nuevamente
        </button>
        <Link
          href="/dashboard"
          className="inline-flex items-center h-9 px-4 rounded-lg text-sm transition-colors"
          style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-2)" }}
        >
          Ir al dashboard
        </Link>
      </div>

      {error.digest && (
        <p className="text-xs mt-8 font-mono" style={{ color: "var(--text-4)" }}>
          Error ID: {error.digest}
        </p>
      )}
    </div>
  )
}
