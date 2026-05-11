"use client"

import Link from "next/link"
import type { Lead } from "@/types/lead"
import { LEAD_STATUS_COLORS } from "@/types/lead"

interface Props {
  lead: Lead
  onDragStart: (e: React.DragEvent, leadId: string) => void
}

function formatBudget(lead: Lead): string | null {
  if (!lead.budgetMin && !lead.budgetMax) return null
  const currency = lead.currency
  if (lead.budgetMin && lead.budgetMax) {
    return `${lead.budgetMin.toLocaleString("es-CL")} – ${lead.budgetMax.toLocaleString("es-CL")} ${currency}`
  }
  if (lead.budgetMax) return `Hasta ${lead.budgetMax.toLocaleString("es-CL")} ${currency}`
  return `Desde ${lead.budgetMin!.toLocaleString("es-CL")} ${currency}`
}

function daysSince(dateStr: string | null): number | null {
  if (!dateStr) return null
  const diff = Date.now() - new Date(dateStr).getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

export default function LeadCard({ lead, onDragStart }: Props) {
  const budget      = formatBudget(lead)
  const daysSinceContact = daysSince(lead.lastContactAt)
  const isStale     = daysSinceContact !== null && daysSinceContact > 7
  const avatarLetter = lead.name[0].toUpperCase()

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, lead.id)}
      className="group rounded-xl p-3.5 cursor-grab active:cursor-grabbing transition-all duration-150 hover:translate-y-[-1px]"
      style={{
        background:  "var(--surface)",
        border:      "1px solid var(--border)",
        boxShadow:   "var(--shadow-card)",
      }}
    >
      {/* Header */}
      <div className="flex items-start gap-2.5 mb-2.5">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5"
          style={{ background: "var(--gold-trace)", color: "var(--gold)" }}
        >
          {avatarLetter}
        </div>
        <div className="flex-1 min-w-0">
          <Link
            href={`/leads/${lead.id}`}
            className="text-sm font-medium hover:underline block truncate"
            style={{ color: "var(--text-1)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {lead.name}
          </Link>
          {lead.phone && (
            <p className="text-xs truncate" style={{ color: "var(--text-4)" }}>{lead.phone}</p>
          )}
        </div>
        <div
          className="w-2 h-2 rounded-full shrink-0 mt-1.5"
          style={{ background: LEAD_STATUS_COLORS[lead.status] }}
        />
      </div>

      {/* Interest */}
      {(lead.interestCommune || lead.interestType) && (
        <div className="flex items-center gap-1.5 mb-2">
          <svg className="w-3 h-3 shrink-0" style={{ color: "var(--text-4)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <p className="text-xs truncate" style={{ color: "var(--text-3)" }}>
            {[lead.interestCommune, lead.interestType === "buy" ? "Compra" : lead.interestType === "rent" ? "Arriendo" : null]
              .filter(Boolean).join(" · ")}
          </p>
        </div>
      )}

      {/* Budget */}
      {budget && (
        <div
          className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-full mb-2"
          style={{ background: "var(--gold-trace)", color: "var(--gold)" }}
        >
          {budget}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-1">
        {lead.source && (
          <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-4)" }}>
            {lead.source}
          </p>
        )}
        {daysSinceContact !== null && (
          <p
            className="text-[10px] ml-auto"
            style={{ color: isStale ? "#ef4444" : "var(--text-4)" }}
          >
            {daysSinceContact === 0 ? "Hoy" : `Hace ${daysSinceContact}d`}
          </p>
        )}
      </div>
    </div>
  )
}
