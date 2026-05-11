"use client"

import { useMemo, useState } from "react"
import type { Lead } from "@/types/lead"

interface Insight {
  message: string
  priority: "high" | "medium" | "low"
}

function computeInsights(leads: Lead[]): Insight[] {
  const insights: Insight[] = []
  const now = Date.now()

  // Leads sin contacto reciente
  const staleLeads = leads.filter((l) => {
    if (l.status === "closed") return false
    if (!l.lastContactAt) {
      const daysSinceCreated = (now - new Date(l.createdAt).getTime()) / (1000 * 60 * 60 * 24)
      return daysSinceCreated > 3
    }
    const days = (now - new Date(l.lastContactAt).getTime()) / (1000 * 60 * 60 * 24)
    return days > 7
  })

  if (staleLeads.length > 0) {
    insights.push({
      message: `${staleLeads.length} lead${staleLeads.length > 1 ? "s" : ""} sin contacto en más de 7 días — un seguimiento puede marcar la diferencia.`,
      priority: "high",
    })
  }

  // Leads en negociación
  const negotiating = leads.filter((l) => l.status === "negotiation")
  if (negotiating.length > 0) {
    insights.push({
      message: `Tienes ${negotiating.length} lead${negotiating.length > 1 ? "s" : ""} en negociación. Prioriza el cierre con propuesta económica clara.`,
      priority: "high",
    })
  }

  // Leads nuevos sin acción
  const newLeads = leads.filter((l) => l.status === "new" && !l.lastContactAt)
  if (newLeads.length > 0) {
    insights.push({
      message: `${newLeads.length} lead${newLeads.length > 1 ? "s nuevos" : " nuevo"} esperan primer contacto. Responder en 1h aumenta 7x la conversión.`,
      priority: "medium",
    })
  }

  // Distribución de fuentes
  const sources = leads.reduce((acc, l) => {
    if (l.source) acc[l.source] = (acc[l.source] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  const topSource = Object.entries(sources).sort((a, b) => b[1] - a[1])[0]
  if (topSource && leads.length >= 5) {
    const sourceLabels: Record<string, string> = {
      portal_inmobiliario: "Portal Inmobiliario",
      yapo: "Yapo",
      instagram: "Instagram",
      facebook: "Facebook",
      referral: "referidos",
    }
    const label = sourceLabels[topSource[0]] ?? topSource[0]
    insights.push({
      message: `Tu canal más efectivo es ${label} (${topSource[1]} leads). Considera invertir más en ese canal.`,
      priority: "low",
    })
  }

  // Sin budget definido
  const noBudget = leads.filter((l) => l.status !== "closed" && !l.budgetMin && !l.budgetMax)
  if (noBudget.length > 2) {
    insights.push({
      message: `${noBudget.length} leads no tienen presupuesto registrado. Definirlo ayuda a matchear propiedades más rápido.`,
      priority: "low",
    })
  }

  // Default fallback
  if (insights.length === 0) {
    if (leads.length === 0) {
      insights.push({
        message: "Agrega tu primer lead para que pueda ayudarte a gestionar tu pipeline.",
        priority: "low",
      })
    } else {
      insights.push({
        message: "Tu pipeline se ve saludable. Mantén el contacto frecuente para acelerar los cierres.",
        priority: "low",
      })
    }
  }

  return insights.slice(0, 3)
}

const PRIORITY_COLORS = {
  high:   { dot: "#ef4444", text: "#ef4444" },
  medium: { dot: "var(--gold)", text: "var(--gold)" },
  low:    { dot: "#6b7280", text: "var(--text-3)" },
}

interface Props {
  leads: Lead[]
}

export function AlmaCrmInsights({ leads }: Props) {
  const [dismissed, setDismissed] = useState(false)
  const insights = useMemo(() => computeInsights(leads), [leads])

  if (dismissed) return null

  return (
    <div
      className="rounded-xl p-4 mb-6"
      style={{
        background: "var(--gold-trace)",
        border:     "1px solid var(--gold-dim)",
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
          />
          <p className="text-[9px] uppercase tracking-widest font-medium" style={{ color: "var(--gold)", letterSpacing: "0.16em" }}>
            ALMA AI — CRM
          </p>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-[10px] transition-opacity hover:opacity-100 opacity-50"
          style={{ color: "var(--text-3)" }}
        >
          Cerrar
        </button>
      </div>

      <div className="space-y-2">
        {insights.map((insight, i) => (
          <div key={i} className="flex items-start gap-2">
            <div
              className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
              style={{ background: PRIORITY_COLORS[insight.priority].dot }}
            />
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>
              {insight.message}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
