"use client"

import { Suspense, useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { AuthCard } from "@/components/auth/AuthCard"

const ERROR_MESSAGES: Record<string, string> = {
  auth_failed:         "No se pudo completar el inicio de sesión. Intenta de nuevo.",
  invalid_credentials: "Email o contraseña incorrectos.",
  email_not_confirmed: "Confirma tu email antes de iniciar sesión.",
  too_many_requests:   "Demasiados intentos. Espera unos minutos.",
}

function LoginPageContent() {
  const params     = useSearchParams()
  const supabase   = createClient()

  const [email,    setEmail]   = useState("")
  const [password, setPassword] = useState("")
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState<string | null>(null)

  // Pick up error param from OAuth callback or email confirmation
  useEffect(() => {
    const e = params.get("error")
    if (e) setError(ERROR_MESSAGES[e] ?? "Ocurrió un error. Intenta de nuevo.")
  }, [params])

  // ── Google OAuth ──────────────────────────────────────────────────────────

  async function handleGoogle() {
    setLoading(true)
    setError(null)
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options:  { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  // ── Email / password ──────────────────────────────────────────────────────

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    setError(null)

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setLoading(false)
      const code = authError.message.toLowerCase()
      if (code.includes("invalid login credentials") || code.includes("invalid credentials")) {
        setError(ERROR_MESSAGES.invalid_credentials)
      } else if (code.includes("email not confirmed")) {
        setError(ERROR_MESSAGES.email_not_confirmed)
      } else if (code.includes("rate")) {
        setError(ERROR_MESSAGES.too_many_requests)
      } else {
        setError(authError.message)
      }
      return
    }

    // Session set — full reload picks up the cookie
    window.location.href = "/dashboard"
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

  return (
    <AuthCard footerHint={{ label: "¿No tienes cuenta?", linkText: "Regístrate gratis", href: "/signup" }}>

      <p className="text-sm font-medium mb-0.5" style={{ color: "var(--text-1)" }}>
        Inicia sesión
      </p>
      <p className="text-xs mb-7" style={{ color: "var(--text-3)", lineHeight: 1.7 }}>
        Accede para que Alma genere tus fichas profesionales.
      </p>

      {/* Error banner */}
      {error && (
        <div
          className="rounded-xl px-4 py-3 mb-5 text-xs leading-relaxed"
          style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)", color: "#f87171" }}
        >
          {error}
        </div>
      )}

      {/* Google */}
      <button
        onClick={handleGoogle}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 rounded-xl transition-all disabled:opacity-50"
        style={{ height: 44, background: "var(--surface-3)", border: "1px solid var(--border-2)", color: "var(--text-1)", fontSize: 14, fontWeight: 500 }}
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
        </svg>
        {loading ? "Redirigiendo…" : "Continuar con Google"}
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
        <span className="text-[10px] uppercase tracking-widest" style={{ color: "var(--text-4)" }}>o</span>
        <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
      </div>

      {/* Email / password form */}
      <form onSubmit={handleEmailLogin} className="space-y-3">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          style={inputStyle}
        />

        <div className="flex justify-end">
          <Link href="/reset-password" className="text-[11px]" style={{ color: "var(--text-4)" }}>
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading || !email || !password}
          className="w-full rounded-xl text-sm font-medium transition-all disabled:opacity-40"
          style={{ height: 44, background: "var(--gold)", color: "#111009" }}
        >
          {loading ? "Iniciando sesión…" : "Iniciar sesión"}
        </button>
      </form>

      <p className="text-center text-[11px] mt-6 leading-relaxed" style={{ color: "var(--text-4)" }}>
        Al continuar aceptas nuestros{" "}
        <Link href="/terms"   className="underline" style={{ color: "var(--text-3)" }}>términos</Link>
        {" y "}
        <Link href="/privacy" className="underline" style={{ color: "var(--text-3)" }}>privacidad</Link>.
      </p>
    </AuthCard>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--gold)" }} />
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  )
}
