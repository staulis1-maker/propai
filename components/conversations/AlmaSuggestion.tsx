"use client"

import { useState } from "react"
import type { FollowUpSuggestion } from "@/types/automation"
import { URGENCY_LABELS, URGENCY_COLORS } from "@/types/automation"
import type { FollowUpMessageType, FollowUpMessageTone } from "@/types/automation"

interface Props {
  suggestion:   FollowUpSuggestion
  leadId:       string
  onInsert:     (text: string) => void
}

const ACTION_TYPE_MAP: Record<FollowUpSuggestion["action"], FollowUpMessageType> = {
  whatsapp: "follow_up",
  call:     "follow_up",
  email:    "follow_up",
  visit:    "post_visit",
  none:     "follow_up",
}

export function AlmaSuggestion({ suggestion, leadId, onInsert }: Props) {
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated]   = useState<string | null>(null)
  const [copied, setCopied]         = useState(false)
  const [dismissed, setDismissed]   = useState(false)

  if (dismissed) return null

  const urgencyColor = URGENCY_COLORS[suggestion.urgency]

  async function handleGenerate() {
    setGenerating(true)
    try {
      const res = await fetch(`/api/leads/${leadId}/generate-followup`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          reason:      suggestion.reason,
          type:        ACTION_TYPE_MAP[suggestion.action] as FollowUpMessageType,
          tone:        "warm" as FollowUpMessageTone,
          daysElapsed: suggestion.daysWithoutContact,
        }),
      })
      const data = await res.json()
      if (res.ok) setGenerated(data.message)
    } finally {
      setGenerating(false)
    }
  }

  function handleCopy() {
    if (!generated) return
    navigator.clipboard.writeText(generated)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleInsert() {
    if (!generated) return
    onInsert(generated)
    setDismissed(true)
  }

  return (
    <div
      className="rounded-xl p-4 mb-3"
      style={{
        background: "var(--gold-trace)",
        border:     "1px solid var(--gold-dim)",
        animation:  "fade-in-up 0.25s ease-out",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-2">
          <div
            className="w-1.5 h-1.5 rounded-full mt-1 shrink-0"
            style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
          />
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <p className="text-[9px] uppercase tracking-widest font-medium" style={{ color: "var(--gold)", letterSpacing: "0.16em" }}>
                ALMA AI
              </p>
              <span
                className="text-[9px] px-1.5 py-0.5 rounded-full font-medium"
                style={{ background: `${urgencyColor}20`, color: urgencyColor, border: `1px solid ${urgencyColor}40` }}
              >
                {URGENCY_LABELS[suggestion.urgency]}
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-2)" }}>{suggestion.reason}</p>
          </div>
        </div>

        <button
          onClick={() => setDismissed(true)}
          className="shrink-0 opacity-40 hover:opacity-100 transition-opacity"
          style={{ color: "var(--text-3)" }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Hint */}
      {suggestion.messageHint && !generated && (
        <p className="text-[11px] italic mb-3 pl-3.5" style={{ color: "var(--text-3)" }}>
          "{suggestion.messageHint}"
        </p>
      )}

      {/* Generated message */}
      {generated && (
        <div
          className="rounded-lg p-3 mb-3 text-sm leading-relaxed"
          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }}
        >
          <textarea
            value={generated}
            onChange={(e) => setGenerated(e.target.value)}
            rows={4}
            className="w-full text-sm bg-transparent resize-none outline-none leading-relaxed"
            style={{ color: "var(--text-1)" }}
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        {!generated ? (
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-1.5 text-xs font-medium px-3 h-7 rounded-lg transition-opacity disabled:opacity-60"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            {generating ? (
              <>
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#111009", animation: "alma-breathe 1s ease-in-out infinite" }} />
                Generando...
              </>
            ) : (
              <>
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generar mensaje de seguimiento
              </>
            )}
          </button>
        ) : (
          <>
            <button
              onClick={handleInsert}
              className="text-xs font-medium px-3 h-7 rounded-lg transition-opacity"
              style={{ background: "var(--gold)", color: "#111009" }}
            >
              Usar mensaje
            </button>
            <button
              onClick={handleCopy}
              className="text-xs px-3 h-7 rounded-lg transition-colors"
              style={{ border: "1px solid var(--border)", color: "var(--text-2)", background: "var(--surface)" }}
            >
              {copied ? "Copiado ✓" : "Copiar"}
            </button>
            <button
              onClick={handleGenerate}
              className="text-xs px-3 h-7 rounded-lg transition-colors"
              style={{ color: "var(--text-3)" }}
            >
              Regenerar
            </button>
          </>
        )}
      </div>
    </div>
  )
}
