"use client"

import { useState } from "react"
import Link from "next/link"

const STEPS = [
  {
    n: "01",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
    label: "Completa el formulario",
    desc: "Tipo, ubicación, precio y características.",
  },
  {
    n: "02",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    label: "La IA genera todo",
    desc: "Título, descripción, RRSS, highlights y CTA.",
  },
  {
    n: "03",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
    label: "Copia y publica",
    desc: "Listo en menos de 30 segundos.",
  },
]

export function WelcomeBanner() {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  return (
    <div
      className="relative rounded-xl p-6 mb-4"
      style={{
        background: "var(--gold-subtle)",
        border: "1px solid var(--gold-dim)",
        animation: "fade-in-up 0.35s ease-out",
      }}
    >
      <button
        onClick={() => setDismissed(true)}
        className="absolute top-4 right-4 w-6 h-6 flex items-center justify-center rounded"
        style={{ color: "var(--text-4)", background: "var(--gold-subtle)" }}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="mb-4">
        <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "var(--gold)", letterSpacing: "0.15em" }}>
          Bienvenido a PropAI
        </p>
        <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
          Genera tu primera ficha profesional en 3 pasos
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        {STEPS.map((step) => (
          <div
            key={step.n}
            className="rounded-lg p-3.5"
            style={{ background: "rgba(201,169,110,0.06)", border: "1px solid var(--gold-dim)" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span style={{ color: "var(--gold)" }}>{step.icon}</span>
              <span className="text-[10px] font-bold tabular-nums" style={{ color: "var(--gold)", opacity: 0.5 }}>
                {step.n}
              </span>
            </div>
            <p className="text-xs font-medium mb-0.5" style={{ color: "var(--text-1)" }}>{step.label}</p>
            <p className="text-[11px]" style={{ color: "var(--text-3)" }}>{step.desc}</p>
          </div>
        ))}
      </div>

      <Link
        href="/generator"
        className="inline-flex items-center gap-2 h-9 px-5 rounded-lg text-sm font-semibold"
        style={{ background: "var(--gold)", color: "#0a0a09", boxShadow: "var(--shadow-gold)" }}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Genera tu primera ficha
      </Link>
    </div>
  )
}
