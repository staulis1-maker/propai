"use client"

import { useState } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { AuthCard } from "@/components/auth/AuthCard"

type Mode = "form" | "sent"

export default function ResetPasswordPage() {
  const supabase = createClient()

  const [mode,    setMode]    = useState<Mode>("form")
  const [email,   setEmail]   = useState("")
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState<string | null>(null)

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    setError(null)

    const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
    })

    setLoading(false)

    if (authError) {
      setError(authError.message)
      return
    }

    setMode("sent")
  }

  if (mode === "sent") {
    return (
      <AuthCard footerHint={{ label: "¿Recordaste tu contraseña?", linkText: "Inicia sesión", href: "/login" }}>
        <div className="text-center py-4">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-5"
            style={{ background: "rgba(184,149,106,0.12)", border: "1px solid rgba(184,149,106,0.2)" }}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} style={{ color: "var(--gold)" }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm font-medium mb-2" style={{ color: "var(--text-1)" }}>
            Revisa tu email
          </p>
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-3)" }}>
            Si <span style={{ color: "var(--gold)" }}>{email}</span> está registrado,
            recibirás un enlace para restablecer tu contraseña.
          </p>
          <p className="text-[11px] mt-4" style={{ color: "var(--text-4)" }}>
            El enlace expira en 60 minutos. Revisa también spam.
          </p>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard footerHint={{ label: "¿Recordaste tu contraseña?", linkText: "Inicia sesión", href: "/login" }}>

      <p className="text-sm font-medium mb-0.5" style={{ color: "var(--text-1)" }}>
        Recuperar acceso
      </p>
      <p className="text-xs mb-7" style={{ color: "var(--text-3)", lineHeight: 1.7 }}>
        Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña.
      </p>

      {error && (
        <div
          className="rounded-xl px-4 py-3 mb-5 text-xs leading-relaxed"
          style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)", color: "#f87171" }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleReset} className="space-y-3">
        <input
          type="email"
          placeholder="Tu email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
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
          disabled={loading || !email}
          className="w-full rounded-xl text-sm font-medium transition-all disabled:opacity-40"
          style={{ height: 44, background: "var(--gold)", color: "#111009" }}
        >
          {loading ? "Enviando enlace…" : "Enviar enlace de recuperación"}
        </button>
      </form>

      <div className="text-center mt-5">
        <Link href="/login" className="text-xs" style={{ color: "var(--text-4)" }}>
          ← Volver al inicio de sesión
        </Link>
      </div>
    </AuthCard>
  )
}
