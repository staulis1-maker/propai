"use client"

import { useState } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { AuthCard } from "@/components/auth/AuthCard"

type Mode = "form" | "check-email"

export default function SignupPage() {
  const supabase = createClient()

  const [mode,     setMode]     = useState<Mode>("form")
  const [email,    setEmail]    = useState("")
  const [password, setPassword] = useState("")
  const [confirm,  setConfirm]  = useState("")
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState<string | null>(null)

  async function handleSignup(e: React.FormEvent) {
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
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (authError) {
      setLoading(false)
      const msg = authError.message.toLowerCase()
      if (msg.includes("already registered") || msg.includes("already exists")) {
        setError("Este email ya tiene una cuenta. Inicia sesión.")
      } else if (msg.includes("rate")) {
        setError("Demasiados intentos. Espera unos minutos.")
      } else {
        setError(authError.message)
      }
      return
    }

    setMode("check-email")
  }

  const inputStyle = {
    width:        "100%",
    height:       44,
    padding:      "0 14px",
    borderRadius: 10,
    background:   "var(--surface-3)",
    border:       "1px solid var(--border-2)",
    color:        "var(--text-1)",
    fontSize:     14,
    outline:      "none",
  }

  if (mode === "check-email") {
    return (
      <AuthCard footerHint={{ label: "¿Cuenta equivocada?", linkText: "Volver al inicio", href: "/login" }}>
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
            Enviamos un enlace de confirmación a{" "}
            <span style={{ color: "var(--gold)" }}>{email}</span>.
            Haz clic en el enlace para activar tu cuenta.
          </p>
          <p className="text-[11px] mt-4" style={{ color: "var(--text-4)" }}>
            Revisa también la carpeta de spam.
          </p>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard footerHint={{ label: "¿Ya tienes cuenta?", linkText: "Inicia sesión", href: "/login" }}>

      <p className="text-sm font-medium mb-0.5" style={{ color: "var(--text-1)" }}>
        Crea tu cuenta
      </p>
      <p className="text-xs mb-7" style={{ color: "var(--text-3)", lineHeight: 1.7 }}>
        Empieza gratis — sin tarjeta de crédito requerida.
      </p>

      {/* Error */}
      {error && (
        <div
          className="rounded-xl px-4 py-3 mb-5 text-xs leading-relaxed"
          style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)", color: "#f87171" }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-3">
        <input
          type="email"
          placeholder="Email profesional"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Contraseña (mín. 8 caracteres)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Confirmar contraseña"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          autoComplete="new-password"
          style={inputStyle}
        />

        <button
          type="submit"
          disabled={loading || !email || !password || !confirm}
          className="w-full rounded-xl text-sm font-medium transition-all disabled:opacity-40 mt-1"
          style={{ height: 44, background: "var(--gold)", color: "#111009" }}
        >
          {loading ? "Creando cuenta…" : "Crear cuenta gratis"}
        </button>
      </form>

      <p className="text-center text-[11px] mt-6 leading-relaxed" style={{ color: "var(--text-4)" }}>
        Al registrarte aceptas nuestros{" "}
        <Link href="/terms"   className="underline" style={{ color: "var(--text-3)" }}>términos</Link>
        {" y "}
        <Link href="/privacy" className="underline" style={{ color: "var(--text-3)" }}>privacidad</Link>.
      </p>
    </AuthCard>
  )
}
