"use client"

import { useState } from "react"
import type { Listing } from "@/types/listing"

// ─── Insight rules ───────────────────────────────────────────────

const ORIENTE_PREMIUM = new Set(["Las Condes", "Vitacura", "Lo Barnechea", "La Reina"])
const LIFESTYLE_ZONE  = new Set(["Providencia", "Ñuñoa", "Macul"])
const CENTRO_ZONE     = new Set(["Santiago Centro", "Recoleta", "Independencia", "Conchalí"])
const SUR_ZONE        = new Set(["San Bernardo", "Puente Alto", "Maipú", "San Miguel"])

function getInsights(listing: Listing): string[] {
  const tips: string[] = []
  const { commune, amenities, price, currency, squareMeters, operation } = listing

  // ── Zone-based ─────────────────────────────────────────────
  if (ORIENTE_PREMIUM.has(commune)) {
    tips.push(
      `En ${commune} el buyer valora exclusividad y seguridad. LinkedIn y referencias a colegios del sector funcionan muy bien.`
    )
  }
  if (LIFESTYLE_ZONE.has(commune)) {
    tips.push(
      `${commune} conecta mejor con contenido lifestyle: centralidad, gastronomía, ciclovías. Ideal para Instagram.`
    )
  }
  if (CENTRO_ZONE.has(commune)) {
    tips.push(
      `Santiago Centro tiene alta demanda de arrendatarios. Destaca conectividad y transporte en el copy.`
    )
  }
  if (SUR_ZONE.has(commune)) {
    tips.push(
      `El sector sur atrae familias. Menciona espacios, jardines o cercanía a parques para maximizar engagement.`
    )
  }

  // ── Amenity-based ───────────────────────────────────────────
  if (amenities.includes("piscina")) {
    tips.push(
      "Piscina es el amenity con mayor engagement en Instagram. Inclúyela en la primera oración del caption."
    )
  }
  if (amenities.includes("terraza")) {
    tips.push(
      "Las terrazas generan más consultas en primavera y verano. La foto de terraza debería ser la imagen principal del anuncio."
    )
  }
  if (amenities.includes("gimnasio")) {
    tips.push(
      "Gimnasio atrae perfil 25-40 años activo. Facebook Ads segmentado por intereses fitness convierte bien."
    )
  }

  // ── Price-based ─────────────────────────────────────────────
  if (currency === "UF" && price > 6000) {
    tips.push(
      "A este precio, el comprador típico es inversionista o ejecutivo senior. LinkedIn supera a Instagram para captación."
    )
  }
  if (currency === "UF" && price < 2500) {
    tips.push(
      "Precio accesible: destaca la relación m²/precio en el copy. Es el argumento más potente para este segmento."
    )
  }

  // ── Operation-based ─────────────────────────────────────────
  if (operation === "arriendo") {
    tips.push(
      "Arriendo: WhatsApp y Facebook Marketplace tienen mejor tasa de conversión que Instagram en Chile."
    )
  }

  // ── Size-based ──────────────────────────────────────────────
  if (squareMeters >= 150) {
    tips.push(
      "Propiedad grande: incluye la superficie en el título del anuncio. Es el diferenciador más buscado."
    )
  }

  // Return top 3 most relevant, always have at least one fallback
  if (tips.length === 0) {
    tips.push("Consistencia de marca: usa el mismo tono en todos los canales para reforzar la percepción de valor.")
  }

  return tips.slice(0, 3)
}

// ─── Component ──────────────────────────────────────────────────

interface Props {
  listing: Listing
}

export function AlmaInsights({ listing }: Props) {
  const [dismissed, setDismissed] = useState(false)
  const insights = getInsights(listing)

  if (dismissed) return null

  return (
    <div
      className="rounded-[--radius] p-4"
      style={{
        background: "var(--gold-trace)",
        border:     "1px solid var(--gold-dim)",
        animation:  "fade-in-up 0.35s ease-out 100ms both",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
          />
          <span
            className="text-[10px] font-semibold uppercase tracking-widest"
            style={{ color: "var(--gold)", letterSpacing: "0.14em" }}
          >
            Alma Insights
          </span>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-[--text-4] hover:text-[--text-3] transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Tips */}
      <div className="space-y-2">
        {insights.map((insight, i) => (
          <div key={i} className="flex items-start gap-2">
            <svg
              className="w-3.5 h-3.5 shrink-0 mt-0.5"
              style={{ color: "var(--gold)" }}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <p className="text-[12px] leading-relaxed" style={{ color: "var(--text-2)" }}>
              {insight}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
