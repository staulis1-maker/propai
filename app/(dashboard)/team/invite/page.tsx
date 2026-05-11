"use client"

import { Suspense, useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import type { WorkspaceInvite } from "@/types/workspace"
import { ROLE_LABELS, ROLE_COLORS } from "@/types/workspace"

// ── Inner component that reads search params ──────────────────────────────────

function AcceptInviteContent() {
  const searchParams = useSearchParams()
  const router       = useRouter()
  const token        = searchParams.get("token")

  const [invite, setInvite]       = useState<WorkspaceInvite | null>(null)
  const [loading, setLoading]     = useState(true)
  const [accepting, setAccepting] = useState(false)
  const [error, setError]         = useState<string | null>(null)
  const [notFound, setNotFound]   = useState(false)

  useEffect(() => {
    if (!token) { setNotFound(true); setLoading(false); return }

    fetch(`/api/invites/${token}`)
      .then((r) => {
        if (!r.ok) { setNotFound(true); return null }
        return r.json()
      })
      .then((d) => {
        if (d) setInvite(d.invite)
        setLoading(false)
      })
      .catch(() => { setNotFound(true); setLoading(false) })
  }, [token])

  async function handleAccept() {
    if (!token) return
    setAccepting(true)
    setError(null)
    try {
      const res = await fetch(`/api/invites/${token}`, { method: "POST" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      router.push("/team")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error aceptando invitación")
      setAccepting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--gold)" }} />
      </div>
    )
  }

  if (notFound || !invite) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="var(--text-4)" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-base font-semibold mb-1" style={{ color: "var(--text-1)" }}>Invitación no encontrada</h2>
        <p className="text-sm" style={{ color: "var(--text-3)" }}>
          El link puede haber expirado o ya fue utilizado.
        </p>
      </div>
    )
  }

  const isExpired = new Date(invite.expiresAt) < new Date()
  const color     = ROLE_COLORS[invite.role]

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div
        className="w-full max-w-sm rounded-2xl p-6"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-2 mb-5">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }} />
          <p className="text-[10px] uppercase tracking-widest" style={{ color: "var(--text-4)", letterSpacing: "0.16em" }}>
            ALMA AI — PropAI
          </p>
        </div>

        <h2 className="text-lg font-semibold mb-1" style={{ color: "var(--text-1)" }}>
          Invitación al equipo
        </h2>
        <p className="text-sm mb-5" style={{ color: "var(--text-3)" }}>
          Has sido invitado a unirte al workspace
        </p>

        <div className="rounded-xl p-4 mb-5" style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
          <p className="text-base font-semibold mb-1" style={{ color: "var(--text-1)" }}>
            {invite.workspaceName ?? "Workspace"}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded-md" style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}>
              {ROLE_LABELS[invite.role]}
            </span>
            {isExpired && (
              <span className="text-xs px-2 py-0.5 rounded-md" style={{ background: "#ef444420", color: "#ef4444" }}>Expirada</span>
            )}
          </div>
        </div>

        <div className="mb-5 space-y-1.5">
          {invite.role === "admin" && (
            <>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>✓ Ver y editar todos los leads y fichas</p>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>✓ Gestionar miembros e invitaciones</p>
            </>
          )}
          {invite.role === "agent" && (
            <>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>✓ Crear y gestionar tus propios leads</p>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>✓ Ver las fichas y conversaciones del equipo</p>
            </>
          )}
          {invite.role === "assistant" && (
            <>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>✓ Ver y editar lo que te sea asignado</p>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>✓ Acceso de lectura al workspace</p>
            </>
          )}
        </div>

        {error && <p className="text-xs mb-3" style={{ color: "#ef4444" }}>{error}</p>}

        <button
          onClick={handleAccept}
          disabled={accepting || isExpired}
          className="w-full py-2.5 rounded-xl text-sm font-semibold transition-opacity"
          style={{ background: "var(--gold)", color: "#111009", opacity: accepting || isExpired ? 0.5 : 1, cursor: isExpired ? "not-allowed" : "pointer" }}
        >
          {accepting ? "Uniéndome..." : isExpired ? "Invitación expirada" : "Aceptar invitación"}
        </button>
      </div>
    </div>
  )
}

// ── Page wraps inner component in Suspense (required for useSearchParams) ─────

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--gold)" }} />
      </div>
    }>
      <AcceptInviteContent />
    </Suspense>
  )
}
