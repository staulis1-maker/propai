"use client"

import Link from "next/link"

/* ─── Data ────────────────────────────────────────────── */

const OUTPUTS = [
  { label: "Título comercial",       desc: "Preciso, diferenciado, sin clichés" },
  { label: "Descripción profesional",desc: "Narrativa editorial de alta calidad" },
  { label: "Resumen corto",          desc: "Para el encabezado del portal" },
  { label: "Copy Portal",            desc: "Optimizado para buscadores" },
  { label: "Copy Instagram",         desc: "Conversacional y aspiracional" },
  { label: "Highlights",            desc: "Los 5 puntos clave de la propiedad" },
  { label: "Perfil del cliente",     desc: "A quién le conviene exactamente" },
  { label: "Call to action",         desc: "Cierra más visitas desde el primer contacto" },
]

const STEPS = [
  {
    n: "01",
    title: "Ingresa los datos",
    body: "Tipo, ubicación, precio, superficie y lo que hace especial a tu propiedad. Toma menos de 2 minutos.",
  },
  {
    n: "02",
    title: "Alma trabaja",
    body: "Alma analiza el contexto inmobiliario, el segmento objetivo y genera contenido editorial calibrado.",
  },
  {
    n: "03",
    title: "Publica al instante",
    body: "Copia cada sección directamente al portal, correo o redes. Todo listo en menos de 30 segundos.",
  },
]

const PLANS = [
  {
    name: "Starter",
    price: "Gratis",
    note: "Sin tarjeta de crédito",
    features: ["10 fichas al mes", "Todos los tipos de propiedad", "8 formatos por ficha", "Historial completo"],
    cta: "Comenzar gratis",
    href: "/login",
    accent: false,
  },
  {
    name: "Pro",
    price: "$19.990",
    note: "CLP / mes",
    features: ["100 fichas al mes", "Export PDF brochure", "Integración portales", "Soporte prioritario"],
    cta: "Próximamente",
    href: "#",
    accent: true,
  },
]

/* ─── Logo ───────────────────────────────────────────── */

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: "var(--gold)", boxShadow: "0 2px 12px rgba(184,149,106,0.25)" }}
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="#100f0d" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </div>
      <div>
        <span className="text-sm font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>PropAI</span>
        <span className="text-[10px] ml-1.5 hidden sm:inline" style={{ color: "var(--text-4)" }}>powered by Alma</span>
      </div>
    </div>
  )
}

/* ─── Page ───────────────────────────────────────────── */

export default function LandingPage() {
  return (
    <div style={{ background: "var(--bg)", color: "var(--text-1)", minHeight: "100vh" }}>

      {/* ── Nav ─────────────────────────────────── */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{
          borderColor: "var(--border)",
          background: "rgba(16,15,13,0.88)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      >
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-7">
            {[["#como-funciona", "Cómo funciona"], ["#outputs", "Qué genera"], ["#precios", "Precios"]].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="text-sm transition-colors duration-200"
                style={{ color: "var(--text-3)" }}
                onMouseOver={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-2)" }}
                onMouseOut={(e)  => { (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-3)" }}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center h-8 px-4 rounded-lg text-xs font-medium transition-colors"
              style={{ color: "var(--text-2)", border: "1px solid var(--border-2)", background: "var(--surface)" }}
            >
              Iniciar sesión
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center h-8 px-4 rounded-lg text-xs font-semibold transition-colors"
              style={{ background: "var(--gold)", color: "#100f0d" }}
            >
              Comenzar gratis
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{ paddingTop: "96px", paddingBottom: "80px" }}
      >
        {/* Ambient warmth top */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              radial-gradient(ellipse 70% 55% at 50% -5%, rgba(184,149,106,0.09) 0%, transparent 65%),
              radial-gradient(ellipse 40% 30% at 20% 60%, rgba(184,149,106,0.025) 0%, transparent 60%)
            `,
          }}
        />

        <div className="relative max-w-5xl mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">

            {/* Alma label */}
            <div
              className="inline-flex items-center gap-2.5 border rounded-full px-4 py-1.5 mb-10"
              style={{ borderColor: "var(--gold-dim)", background: "var(--gold-subtle)" }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "var(--gold)", animation: "alma-breathe 2.5s ease-in-out infinite" }}
              />
              <span className="text-[11px] font-medium tracking-widest uppercase" style={{ color: "var(--gold)", letterSpacing: "0.14em" }}>
                Alma AI · Proptech Chile
              </span>
            </div>

            {/* Headline */}
            <h1
              className="font-cormorant leading-none mb-6"
              style={{
                fontSize: "clamp(3rem, 7vw, 5.5rem)",
                color: "var(--text-1)",
                fontWeight: 300,
                letterSpacing: "-0.01em",
                lineHeight: 1.06,
              }}
            >
              Fichas que venden.
              <br />
              <span style={{ color: "var(--gold)", fontStyle: "italic" }}>
                Creadas por Alma.
              </span>
            </h1>

            {/* Subheadline */}
            <p
              className="mx-auto mb-10 leading-relaxed"
              style={{ color: "var(--text-3)", fontSize: "1rem", maxWidth: "480px", lineHeight: 1.8 }}
            >
              El primer asistente editorial inmobiliario de Chile.
              Alma convierte datos básicos en contenido que genera visitas.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl font-medium transition-all"
                style={{
                  background: "var(--gold)",
                  color: "#100f0d",
                  padding: "12px 28px",
                  fontSize: "0.875rem",
                  boxShadow: "0 4px 24px rgba(184,149,106,0.22)",
                }}
              >
                Comenzar gratis
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <span className="text-xs" style={{ color: "var(--text-4)" }}>
                Sin tarjeta · 10 fichas gratis al mes
              </span>
            </div>
          </div>

          {/* Preview card */}
          <div className="mt-16 max-w-2xl mx-auto" style={{ animation: "fade-in-up 0.6s ease-out 200ms both" }}>
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border-2)",
                boxShadow: "0 32px 80px rgba(0,0,0,0.45), 0 4px 16px rgba(0,0,0,0.2)",
              }}
            >
              {/* Window chrome */}
              <div
                className="flex items-center gap-2 px-5 py-3.5 border-b"
                style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
              >
                <div className="flex gap-1.5">
                  {[0.07, 0.05, 0.04].map((o, i) => (
                    <div key={i} className="w-2.5 h-2.5 rounded-full" style={{ background: `rgba(255,248,235,${o})` }} />
                  ))}
                </div>
                <span className="ml-3 text-xs" style={{ color: "var(--text-4)" }}>Alma · generando ficha</span>
                <div className="ml-auto flex items-center gap-1.5 text-xs" style={{ color: "var(--gold)" }}>
                  <div className="w-1 h-1 rounded-full" style={{ background: "var(--gold)", animation: "alma-breathe 2s infinite" }} />
                  Alma trabajando
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-5">
                <div>
                  <p className="text-[10px] uppercase tracking-widest mb-1.5" style={{ color: "var(--text-4)", letterSpacing: "0.15em" }}>Título comercial</p>
                  <p className="text-sm font-semibold leading-snug" style={{ color: "var(--text-1)" }}>
                    Departamento 3D en Las Condes — orientación norte, terraza propia y vista despejada
                  </p>
                </div>
                <div className="h-px" style={{ background: "var(--border)" }} />
                <div>
                  <p className="text-[10px] uppercase tracking-widest mb-1.5" style={{ color: "var(--text-4)", letterSpacing: "0.15em" }}>Descripción profesional</p>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-3)", lineHeight: 1.85 }}>
                    Ubicado en una de las calles más tranquilas de Las Condes, este departamento de 85 m²
                    aprovecha su orientación norte para entregar luz natural constante. La distribución
                    en tres dormitorios —uno en suite— se complementa con un living comedor amplio y una
                    terraza privada de 12 m² con vista al parque…
                  </p>
                </div>
                <div className="h-px" style={{ background: "var(--border)" }} />
                <div className="flex items-center gap-2 flex-wrap">
                  {["Highlights", "Resumen", "Portal", "Instagram", "CTA"].map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] px-2.5 py-1 rounded-lg"
                      style={{ color: "var(--text-3)", border: "1px solid var(--border)", background: "var(--surface-2)" }}
                    >
                      {tag} ✓
                    </span>
                  ))}
                  <span className="ml-auto text-xs font-medium" style={{ color: "var(--gold)" }}>
                    Generado en 24s
                  </span>
                </div>
              </div>

              {/* Alma footer */}
              <div
                className="px-6 py-3 border-t flex items-center gap-2"
                style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
              >
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--gold)" }} />
                <span className="text-[10px] tracking-wide" style={{ color: "var(--text-4)" }}>
                  Generado por Alma · PropAI
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Como funciona ────────────────────────── */}
      <section id="como-funciona" className="max-w-5xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <p className="text-[10px] uppercase tracking-widest mb-3" style={{ color: "var(--text-4)", letterSpacing: "0.18em" }}>
            El proceso
          </p>
          <h2 className="font-cormorant" style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 300, color: "var(--text-1)", letterSpacing: "-0.01em" }}>
            Cómo trabaja Alma
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => (
            <div
              key={step.n}
              className="rounded-2xl p-7"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <div
                className="font-cormorant text-5xl font-light mb-5"
                style={{ color: "var(--gold)", opacity: 0.45, lineHeight: 1, letterSpacing: "-0.02em" }}
              >
                {step.n}
              </div>
              <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--text-1)" }}>{step.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-3)", lineHeight: 1.8 }}>{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Divider ──────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="h-px" style={{ background: "var(--border)" }} />
      </div>

      {/* ── Qué genera Alma ──────────────────────── */}
      <section id="outputs" className="max-w-5xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <p className="text-[10px] uppercase tracking-widest mb-3" style={{ color: "var(--text-4)", letterSpacing: "0.18em" }}>
            Los outputs
          </p>
          <h2 className="font-cormorant" style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 300, color: "var(--text-1)", letterSpacing: "-0.01em" }}>
            8 formatos listos para publicar
          </h2>
          <p className="text-sm mt-3 mx-auto" style={{ color: "var(--text-3)", maxWidth: 420, lineHeight: 1.8 }}>
            Una sola ficha, todo el contenido que necesitas.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {OUTPUTS.map((o, i) => (
            <div
              key={i}
              className="rounded-xl p-4 group"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <div className="w-7 h-7 rounded-lg flex items-center justify-center mb-3" style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--gold)" }} />
              </div>
              <p className="text-xs font-semibold mb-1" style={{ color: "var(--text-1)" }}>{o.label}</p>
              <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-3)", lineHeight: 1.7 }}>{o.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Divider ──────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="h-px" style={{ background: "var(--border)" }} />
      </div>

      {/* ── Pricing ──────────────────────────────── */}
      <section id="precios" className="max-w-5xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <p className="text-[10px] uppercase tracking-widest mb-3" style={{ color: "var(--text-4)", letterSpacing: "0.18em" }}>
            Planes
          </p>
          <h2 className="font-cormorant" style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 300, color: "var(--text-1)", letterSpacing: "-0.01em" }}>
            Simple y transparente
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className="rounded-2xl p-7 flex flex-col"
              style={{
                background: plan.accent ? "var(--surface-2)" : "var(--surface)",
                border: `1px solid ${plan.accent ? "var(--gold-dim)" : "var(--border)"}`,
              }}
            >
              {plan.accent && (
                <span
                  className="self-start text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full mb-4"
                  style={{ background: "var(--gold-subtle)", color: "var(--gold)", border: "1px solid var(--gold-dim)", letterSpacing: "0.14em" }}
                >
                  Próximamente
                </span>
              )}
              <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-1)" }}>{plan.name}</p>
              <div className="flex items-baseline gap-1.5 mb-1">
                <span className="text-3xl font-cormorant font-light" style={{ color: plan.accent ? "var(--gold)" : "var(--text-1)" }}>
                  {plan.price}
                </span>
                <span className="text-xs" style={{ color: "var(--text-3)" }}>{plan.note}</span>
              </div>
              <ul className="flex-1 space-y-2.5 my-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-xs" style={{ color: "var(--text-2)" }}>
                    <svg className="w-3.5 h-3.5 shrink-0" style={{ color: plan.accent ? "var(--gold)" : "var(--text-3)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className="w-full inline-flex items-center justify-center h-10 rounded-xl text-sm font-medium transition-colors"
                style={plan.accent
                  ? { background: "transparent", color: "var(--text-4)", border: "1px solid var(--border)", cursor: "not-allowed" }
                  : { background: "var(--gold)", color: "#100f0d", border: "none", boxShadow: "0 4px 20px rgba(184,149,106,0.2)" }
                }
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ───────────────────────────────── */}
      <footer className="border-t" style={{ borderColor: "var(--border)" }}>
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-1" style={{ color: "var(--text-4)" }}>
            <span className="text-xs">Hecho en Chile · {new Date().getFullYear()} ·</span>
            <span className="text-xs ml-1">Impulsado por</span>
            <span className="text-xs font-medium ml-1" style={{ color: "var(--gold)" }}>Alma AI</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
