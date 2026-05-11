"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

interface Props {
  token:       string
  workspaceId: string
}

export function AcceptInviteButton({ token }: Props) {
  const router = useRouter()
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState<string | null>(null)
  const [accepted, setAccepted] = useState(false)

  async function handleAccept() {
    setLoading(true)
    setError(null)

    const res = await fetch(`/api/invites/${token}`, { method: "POST" })
    const data = await res.json()

    if (!res.ok) {
      setLoading(false)
      setError(data.error ?? "No se pudo aceptar la invitación.")
      return
    }

    setAccepted(true)
    // Navigate to the workspace they just joined
    router.push(data.workspaceId ? `/dashboard` : "/dashboard")
  }

  if (accepted) {
    return (
      <div
        className="w-full flex items-center justify-center gap-2 h-11 rounded-xl text-sm font-medium"
        style={{ background: "rgba(34,197,94,0.1)", color: "#22c55e" }}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        ¡Unido al workspace! Redirigiendo…
      </div>
    )
  }

  return (
    <>
      {error && (
        <div
          className="rounded-xl px-4 py-3 mb-3 text-xs"
          style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)", color: "#f87171" }}
        >
          {error}
        </div>
      )}
      <button
        onClick={handleAccept}
        disabled={loading}
        className="w-full flex items-center justify-center h-11 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
        style={{ background: "var(--gold)", color: "#111009" }}
      >
        {loading ? "Aceptando…" : "Aceptar invitación"}
      </button>
    </>
  )
}
