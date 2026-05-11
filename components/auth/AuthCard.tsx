import Link from "next/link"

interface AuthCardProps {
  children:   React.ReactNode
  footerHint?: { label: string; linkText: string; href: string }
}

export function AuthCard({ children, footerHint }: AuthCardProps) {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "var(--bg)" }}
    >
      {/* Ambient warmth */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background: `
            radial-gradient(ellipse 60% 50% at 50% 25%, rgba(184,149,106,0.055) 0%, transparent 65%),
            radial-gradient(ellipse 40% 40% at 80% 80%, rgba(184,149,106,0.02) 0%, transparent 55%)
          `,
        }}
      />

      <div className="relative w-full max-w-sm" style={{ animation: "fade-in-up 0.5s ease-out" }}>

        {/* Brand */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-5"
            style={{ background: "var(--gold)", boxShadow: "0 6px 28px rgba(184,149,106,0.28)" }}
          >
            <svg className="w-5 h-5" style={{ color: "#100f0d" }} fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <h1
            className="font-serif text-3xl font-light mb-1"
            style={{ color: "var(--text-1)", letterSpacing: "-0.01em" }}
          >
            PropAI
          </h1>
          <p className="text-xs" style={{ color: "var(--text-4)" }}>
            Impulsado por Alma AI
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-8"
          style={{
            background:  "var(--surface)",
            border:      "1px solid var(--border-2)",
            boxShadow:   "0 32px 72px rgba(0,0,0,0.45), 0 4px 16px rgba(0,0,0,0.2)",
          }}
        >
          {children}
        </div>

        {/* Footer hint */}
        {footerHint && (
          <p className="text-center text-xs mt-6" style={{ color: "var(--text-4)" }}>
            {footerHint.label}{" "}
            <Link href={footerHint.href} style={{ color: "var(--text-3)" }} className="underline">
              {footerHint.linkText}
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}
