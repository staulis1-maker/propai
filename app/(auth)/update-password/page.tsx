"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { AuthCard } from "@/components/auth/AuthCard"

type Mode = "form" | "success"

export default function UpdatePasswordPage() {
  const supabase = createClient()

  const [mode,     setMode]     = useState<Mode>("form")
  const [password, setPassword] = useState("")
  const [confirm,  setConfirm]  = useState("")
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState<string | null>(null)

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.")
      return
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.")
      return
    }

    setLoading(true)
    const { error: authError } = await supabase.auth.updateUser({ password })

    if (authError) {
      setLoading(false)
      setError(authError.message)
      return
    }

    setMode("success")
    setTimeout(() => {
      window.location.href = "/dashboard"
    }, 2000)
  }

  if (mode === "success") {
    return (
      <AuthCard>
        <div className="text-center py-4">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-5"
            style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)" }}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ color: "#22c55e" }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-sm font-medium mb-2" style={{ color: "var(--text-1)" }}>
            Contraseña actualizada
          </p>
          <p className="text-xs" style={{ color: "var(--text-3)" }}>
            Redirigiendo al dashboard…
          </p>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard>

      <p className="text-sm font-medium mb-0.5" style={{ color: "var(--text-1)" }}>
        Nueva contraseña
      </p>
      <p className="text-xs mb-7" style={{ color: "var(--text-3)", lineHeight: 1.7 }}>
        Elige una contraseña segura para tu cuenta.
      </p>

      {error && (
        <div
          className="rounded-xl px-4 py-3 mb-5 text-xs leading-relaxed"
          style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)", color: "#f87171" }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleUpdate} className="space-y-3">
        <input
          type="password"
          placeholder="Nueva contraseña (mín. 8 caracteres)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          style={{
            width:        "100%",
            height:       44,
            padding:      "0 14px",
            borderRadius: 10,
            background:   "var(--surface-3)",
            border:       "1px solid var(--border-2)",
            color:        "var(--text-1)",
            fontSize:     14,
            outline:      "none",
          }}
        />
        <input
          type="password"
          placeholder="Confirmar contraseña"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          autoComplete="new-password"
          style={{
            width:        "100%",
            height:       44,
            padding:      "0 14px",
            borderRadius: 10,
            background:   "var(--surface-3)",
            border:       "1px solid var(--border-2)",
            color:        "var(--text-1)",
            fontSize:     14,
            outline:      "none",
          }}
        />

        <button
          type="submit"
          disabled={loading || !password || !confirm}
          className="w-full rounded-xl text-sm font-medium transition-all disabled:opacity-40"
          style={{ height: 44, background: "var(--gold)", color: "#111009" }}
        >
          {loading ? "Guardando…" : "Actualizar contraseña"}
        </button>
      </form>
    </AuthCard>
  )
}
