"use client"

import { useState } from "react"
import type { WorkspaceInvite, WorkspaceRole } from "@/types/workspace"
import { ROLE_LABELS } from "@/types/workspace"

interface Props {
  workspaceId: string
  onInvited:   (invite: WorkspaceInvite) => void
}

const ROLES: { value: WorkspaceRole; label: string; desc: string }[] = [
  { value: "admin",     label: "Administrador", desc: "Gestiona miembros y todo el contenido" },
  { value: "agent",     label: "Agente",        desc: "Crea y edita su propio contenido"      },
  { value: "assistant", label: "Asistente",     desc: "Solo ve lo asignado"                   },
]

export function InviteForm({ workspaceId, onInvited }: Props) {
  const [email, setEmail]   = useState("")
  const [role, setRole]     = useState<WorkspaceRole>("agent")
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState<string | null>(null)
  const [sent, setSent]     = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/invite`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email: email.trim(), role }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Error enviando invitación")

      onInvited(data.invite)
      setSent(true)
      setEmail("")
      setTimeout(() => setSent(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
    } finally {
      setLoading(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    background: "var(--bg)",
    border: "1px solid var(--border)",
    color: "var(--text-1)",
    borderRadius: 8,
    fontSize: 13,
    padding: "8px 12px",
    outline: "none",
    width: "100%",
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex gap-2">
        <input
          type="email"
          placeholder="correo@ejemplo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
          required
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as WorkspaceRole)}
          style={{ ...inputStyle, width: "auto", cursor: "pointer", paddingRight: 28 }}
        >
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>{ROLE_LABELS[r.value]}</option>
          ))}
        </select>
      </div>

      {/* Role description */}
      <p className="text-xs" style={{ color: "var(--text-4)" }}>
        {ROLES.find((r) => r.value === role)?.desc}
      </p>

      {error && (
        <p className="text-xs" style={{ color: "#ef4444" }}>{error}</p>
      )}

      <button
        type="submit"
        disabled={loading || !email.trim()}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-opacity"
        style={{
          background: "var(--gold)",
          color: "#111009",
          opacity: loading || !email.trim() ? 0.5 : 1,
        }}
      >
        {sent ? (
          <>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Invitación enviada
          </>
        ) : loading ? "Enviando..." : (
          <>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Invitar
          </>
        )}
      </button>
    </form>
  )
}
