"use client"

import { useState, useEffect } from "react"

const MESSAGES = [
  "Alma está leyendo los datos de tu propiedad…",
  "Alma está evaluando el mercado en {commune}…",
  "Alma está construyendo la narrativa editorial…",
  "Alma está optimizando el copy para portales…",
  "Alma está detectando los highlights clave…",
  "Alma está redactando la versión para redes…",
  "Alma está calibrando el tono y el estilo…",
  "Alma está finalizando tu ficha…",
]

interface Props {
  commune?: string
}

export function LoadingState({ commune }: Props) {
  const [idx, setIdx]         = useState(0)
  const [visible, setVisible] = useState(true)

  const messages = MESSAGES.map((m) =>
    m.replace("{commune}", commune ?? "tu zona")
  )

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setIdx((i) => (i + 1) % messages.length)
        setVisible(true)
      }, 280)
    }, 2400)
    return () => clearInterval(interval)
  }, [messages.length])

  return (
    <div className="flex flex-col items-center justify-center py-28 gap-10">

      {/* Alma spinner — concentric rings */}
      <div className="relative w-16 h-16">
        {/* Outer ring */}
        <div
          className="absolute inset-0 rounded-full"
          style={{ border: "1px solid var(--border-2)" }}
        />
        {/* Spinning arc */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            border: "1.5px solid transparent",
            borderTopColor: "var(--gold)",
            animation: "spin 2s cubic-bezier(0.4, 0, 0.2, 1) infinite",
          }}
        />
        {/* Inner ring */}
        <div
          className="absolute rounded-full"
          style={{
            inset: 5,
            border: "1px solid var(--border)",
            animation: "spin 3s cubic-bezier(0.4, 0, 0.2, 1) infinite reverse",
          }}
        />
        {/* Alma dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-2 h-2 rounded-full"
            style={{
              background: "var(--gold)",
              boxShadow: "0 0 10px rgba(184,149,106,0.4)",
              animation: "alma-breathe 2s ease-in-out infinite",
            }}
          />
        </div>
      </div>

      {/* Alma label */}
      <div className="flex flex-col items-center gap-3">
        <span
          className="text-[10px] uppercase tracking-widest font-semibold"
          style={{ color: "var(--gold)", letterSpacing: "0.2em", opacity: 0.7 }}
        >
          Alma AI
        </span>

        {/* Rotating message */}
        <div className="h-5 flex items-center">
          <p
            className="text-sm transition-opacity duration-300"
            style={{ color: "var(--text-3)", opacity: visible ? 1 : 0 }}
          >
            {messages[idx]}
          </p>
        </div>
      </div>

      {/* Progress rhythm */}
      <div className="flex gap-1.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="w-1 h-1 rounded-full"
            style={{
              background: "var(--gold)",
              animation: `pulse-dot 1.8s ease-in-out ${i * 0.18}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  )
}
