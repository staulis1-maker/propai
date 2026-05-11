"use client"

import { useEffect, useState } from "react"

const STEPS = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title:  "Ingresa los datos",
    detail: "Tipo, ubicación, precio y características de tu propiedad.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    title:  "Alma genera el contenido",
    detail: "Título, descripción, copy para portales y redes sociales en segundos.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
    title:  "Copia y publica",
    detail: "Texto listo para Portal Inmobiliario, Instagram y WhatsApp.",
  },
]

interface Props {
  onClose:   () => void
  onDemo?:   () => void
}

export function WelcomeModal({ onClose, onDemo }: Props) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 40)
    return () => clearTimeout(t)
  }, [])

  function dismiss() {
    setVisible(false)
    setTimeout(onClose, 280)
  }

  function handleDemo() {
    setVisible(false)
    setTimeout(() => { onClose(); onDemo?.() }, 180)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background:    "rgba(17, 16, 9, 0.65)",
        backdropFilter: "blur(10px)",
        opacity:        visible ? 1 : 0,
        transition:     "opacity 0.28s ease",
      }}
      onClick={dismiss}
    >
      <div
        className="relative w-full max-w-[420px] rounded-2xl p-8"
        style={{
          background:  "var(--surface)",
          border:      "1px solid var(--border-2)",
          boxShadow:   "0 32px 80px rgba(0,0,0,0.28), 0 4px 16px rgba(0,0,0,0.10)",
          transform:   visible ? "translateY(0) scale(1)" : "translateY(20px) scale(0.97)",
          transition:  "transform 0.3s cubic-bezier(0.16,1,0.3,1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={dismiss}
          className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full transition-colors"
          style={{ color: "var(--text-4)" }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Alma badge */}
        <div className="flex items-center gap-2 mb-6">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: "var(--gold)", boxShadow: "0 4px 16px rgba(154,117,80,0.28)" }}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="#111009" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
              Bienvenido a PropAI
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div
                className="w-1 h-1 rounded-full"
                style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
              />
              <p className="text-[9px] tracking-widest" style={{ color: "var(--text-4)", letterSpacing: "0.16em" }}>
                ALMA AI · LISTA
              </p>
            </div>
          </div>
        </div>

        {/* Heading */}
        <p className="text-[13px] leading-relaxed mb-6" style={{ color: "var(--text-2)" }}>
          Alma analiza tu propiedad y genera fichas profesionales, copy para portales y redes sociales{" "}
          <span style={{ color: "var(--text-1)", fontWeight: 500 }}>en menos de 30 segundos.</span>
        </p>

        {/* Steps */}
        <div className="space-y-3 mb-7">
          {STEPS.map((step, i) => (
            <div key={i} className="flex items-start gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  background: "var(--gold-subtle)",
                  border:     "1px solid var(--gold-dim)",
                  color:      "var(--gold)",
                }}
              >
                {step.icon}
              </div>
              <div className="pt-1">
                <p className="text-[12px] font-semibold mb-0.5" style={{ color: "var(--text-1)" }}>
                  {step.title}
                </p>
                <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-3)" }}>
                  {step.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex flex-col gap-2">
          <button
            onClick={dismiss}
            className="w-full h-10 rounded-xl text-sm font-semibold transition-colors"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            Comenzar →
          </button>
          {onDemo && (
            <button
              onClick={handleDemo}
              className="w-full h-9 rounded-xl text-xs transition-colors"
              style={{
                background: "var(--surface-2)",
                border:     "1px solid var(--border)",
                color:      "var(--text-3)",
              }}
            >
              Cargar ejemplo de propiedad
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
