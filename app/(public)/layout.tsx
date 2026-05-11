import Link from "next/link"

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Minimal brand header */}
      <header
        className="sticky top-0 z-10 px-8 h-14 flex items-center justify-between"
        style={{ background: "var(--bg)", borderBottom: "1px solid var(--border)" }}
      >
        <Link href="/" className="flex items-center gap-2.5">
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: "var(--gold)" }}
          >
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="#111009" strokeWidth={2.4}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <span className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>PropAI</span>
        </Link>

        <nav className="flex items-center gap-5">
          <Link href="/help"    className="text-xs" style={{ color: "var(--text-3)" }}>Ayuda</Link>
          <Link href="/privacy" className="text-xs" style={{ color: "var(--text-3)" }}>Privacidad</Link>
          <Link href="/terms"   className="text-xs" style={{ color: "var(--text-3)" }}>Términos</Link>
          <Link
            href="/dashboard"
            className="text-xs px-3 py-1.5 rounded-lg font-medium"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            Entrar
          </Link>
        </nav>
      </header>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-6 py-16">{children}</main>

      {/* Footer */}
      <footer
        className="px-8 py-6 flex items-center justify-between"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <p className="text-xs" style={{ color: "var(--text-4)" }}>
          © {new Date().getFullYear()} PropAI. Todos los derechos reservados.
        </p>
        <div className="flex items-center gap-1.5">
          <div className="w-1 h-1 rounded-full" style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }} />
          <p className="text-[9px] uppercase tracking-widest" style={{ color: "var(--text-4)", letterSpacing: "0.16em" }}>
            ALMA AI
          </p>
        </div>
      </footer>
    </div>
  )
}
