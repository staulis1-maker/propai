"use client"

import { useState } from "react"
import type { Listing, SocialContent } from "@/types/listing"
import { QuickActions } from "./QuickActions"
import { AlmaInsights } from "./AlmaInsights"
import { RedesTab, AdsTab, WhatsAppTab, EmailTab } from "./SocialPreview"
import { IntelligenceTab } from "@/components/intelligence/IntelligenceTab"

// ─── Copy button ────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 text-[11px] transition-colors"
      style={{ color: copied ? "#16a34a" : "var(--text-3)" }}
    >
      {copied ? (
        <>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Copiado
        </>
      ) : (
        <>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          Copiar
        </>
      )}
    </button>
  )
}

// ─── Content block ───────────────────────────────────────────────

function Block({
  label,
  copyText,
  children,
  delay = 0,
}: {
  label:    string
  copyText: string
  children: React.ReactNode
  delay?:   number
}) {
  return (
    <div
      className="rounded-[--radius] overflow-hidden"
      style={{
        border:    "1px solid var(--border)",
        background: "var(--surface)",
        animation: `fade-in-up 0.35s ease-out ${delay}ms both`,
      }}
    >
      <div
        className="flex items-center justify-between px-5 py-2.5"
        style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-2)" }}
      >
        <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--text-3)" }}>
          {label}
        </span>
        <CopyButton text={copyText} />
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  )
}

// ─── Print view ──────────────────────────────────────────────────

function PrintView({ listing }: { listing: Listing }) {
  return (
    <div className="print-only" style={{ display: "none" }}>
      <div style={{ fontFamily: "Georgia, serif", maxWidth: 700, margin: "0 auto", padding: "48px 32px", color: "#111" }}>
        <div style={{ borderBottom: "2px solid #9A7550", paddingBottom: 16, marginBottom: 32 }}>
          <div style={{ fontSize: 11, color: "#888", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>
            PropAI — Ficha de Propiedad
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, lineHeight: 1.3 }}>
            {listing.generatedTitle}
          </h1>
          <div style={{ fontSize: 13, color: "#555", marginTop: 8 }}>
            {listing.commune} · {listing.propertyType} en {listing.operation} · {listing.price.toLocaleString("es-CL")} {listing.currency}
          </div>
        </div>
        <PrintSection title="Descripción" content={listing.generatedDescription} />
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#888", marginBottom: 10 }}>Highlights</h3>
          {listing.generatedHighlights.map((h, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, fontSize: 13, color: "#333" }}>
              <span style={{ color: "#9A7550", fontWeight: 700 }}>·</span> {h}
            </div>
          ))}
        </div>
        <PrintSection title="Cliente ideal" content={listing.generatedIdealFor} />
        <div style={{ borderTop: "1px solid #eee", paddingTop: 16, marginTop: 32, fontSize: 11, color: "#999" }}>
          {listing.generatedCta} · Generado con PropAI · {new Date(listing.createdAt).toLocaleDateString("es-CL")}
        </div>
      </div>
    </div>
  )
}

function PrintSection({ title, content }: { title: string; content: string }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h3 style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#888", marginBottom: 8 }}>{title}</h3>
      <p style={{ fontSize: 13, lineHeight: 1.7, color: "#333", whiteSpace: "pre-line" }}>{content}</p>
    </div>
  )
}

// ─── Tab navigation ──────────────────────────────────────────────

type TabId = "ficha" | "redes" | "ads" | "whatsapp" | "email" | "inteligencia"

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  {
    id:    "ficha",
    label: "Ficha",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    id:    "redes",
    label: "Redes",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
      </svg>
    ),
  },
  {
    id:    "ads",
    label: "Ads",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
      </svg>
    ),
  },
  {
    id:    "whatsapp",
    label: "WhatsApp",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
  },
  {
    id:    "email",
    label: "Email",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id:    "inteligencia",
    label: "Inteligencia",
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
]

// ─── Ficha tab content ───────────────────────────────────────────

function FichaTab({ listing }: { listing: Listing }) {
  return (
    <div className="space-y-3">
      <Block label="Título comercial" copyText={listing.generatedTitle} delay={0}>
        <p className="text-sm font-semibold leading-snug" style={{ color: "var(--text-1)" }}>
          {listing.generatedTitle}
        </p>
      </Block>

      <Block label="Descripción profesional" copyText={listing.generatedDescription} delay={50}>
        <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--text-2)" }}>
          {listing.generatedDescription}
        </p>
      </Block>

      <Block label="Resumen corto" copyText={listing.generatedShortDesc} delay={100}>
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
          {listing.generatedShortDesc}
        </p>
      </Block>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Block label="Portal Inmobiliario" copyText={listing.generatedPortalCopy} delay={150}>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
            {listing.generatedPortalCopy}
          </p>
        </Block>
        <Block label="Copy social (genérico)" copyText={listing.generatedSocialCopy} delay={200}>
          <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--text-2)" }}>
            {listing.generatedSocialCopy}
          </p>
        </Block>
      </div>

      <Block label="Highlights" copyText={listing.generatedHighlights.map((h) => `• ${h}`).join("\n")} delay={250}>
        <ul className="space-y-2.5">
          {listing.generatedHighlights.map((h, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm" style={{ color: "var(--text-2)" }}>
              <svg className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--gold)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {h}
            </li>
          ))}
        </ul>
      </Block>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Block label="Perfil del cliente ideal" copyText={listing.generatedIdealFor} delay={300}>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
            {listing.generatedIdealFor}
          </p>
        </Block>
        <Block label="Call to action" copyText={listing.generatedCta} delay={350}>
          <p className="text-sm leading-relaxed italic" style={{ color: "var(--text-2)" }}>
            {listing.generatedCta}
          </p>
        </Block>
      </div>
    </div>
  )
}

// ─── Main component ──────────────────────────────────────────────

interface Props {
  listing:         Listing
  socialContent:   SocialContent | null
  isSocialLoading: boolean
  onReset:         () => void
  onRegenerate?:   () => void
}

export default function GeneratedContent({
  listing,
  socialContent,
  isSocialLoading,
  onReset,
  onRegenerate,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("ficha")

  return (
    <>
      <PrintView listing={listing} />

      <div className="no-print space-y-4">
        {/* Header */}
        <div
          className="flex items-start justify-between gap-4"
          style={{ animation: "fade-in-up 0.3s ease-out" }}
        >
          <div>
            <p className="text-[10px] uppercase tracking-widest font-medium mb-1" style={{ color: "var(--text-3)" }}>
              Ficha generada
            </p>
            <div className="flex items-center gap-2 text-xs flex-wrap" style={{ color: "var(--text-3)" }}>
              <span className="capitalize">{listing.propertyType}</span>
              <span>·</span>
              <span className="capitalize">{listing.operation}</span>
              <span>·</span>
              <span>{listing.commune}</span>
              <span>·</span>
              <span className="font-medium" style={{ color: "var(--text-2)" }}>
                {listing.price.toLocaleString("es-CL")} {listing.currency}
              </span>
            </div>
          </div>
          <button
            onClick={onReset}
            className="shrink-0 flex items-center gap-1.5 text-xs border px-3 h-7 rounded-[--radius-sm] transition-colors"
            style={{
              color:       "var(--text-3)",
              borderColor: "var(--border)",
              background:  "var(--surface)",
            }}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
            Nueva ficha
          </button>
        </div>

        {/* Quick actions */}
        <div style={{ animation: "fade-in-up 0.3s ease-out 50ms both" }}>
          <QuickActions listing={listing} onRegenerate={onRegenerate ?? onReset} />
        </div>

        {/* Alma Insights */}
        <AlmaInsights listing={listing} />

        {/* Tab bar */}
        <div
          className="flex items-center gap-0.5 overflow-x-auto"
          style={{
            borderBottom: "1px solid var(--border)",
            animation:    "fade-in-up 0.3s ease-out 100ms both",
          }}
        >
          {TABS.map((tab) => {
            const isSocialTab       = tab.id !== "ficha" && tab.id !== "inteligencia"
            const isIntelligenceTab = tab.id === "inteligencia"
            const isActive          = activeTab === tab.id
            const isReady           = !isSocialTab || (!!socialContent && !isSocialLoading)

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="relative flex items-center gap-2 px-4 py-3 text-xs font-medium whitespace-nowrap transition-colors"
                style={{
                  color:        isActive ? "var(--gold)" : "var(--text-3)",
                  borderBottom: isActive ? "2px solid var(--gold)" : "2px solid transparent",
                  marginBottom: -1,
                }}
              >
                <span style={{ color: isActive ? "var(--gold)" : "var(--text-4)" }}>
                  {tab.icon}
                </span>
                {tab.label}
                {/* Loading dot for social tabs */}
                {isSocialTab && isSocialLoading && (
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: "var(--gold)", animation: "alma-breathe 1.5s ease-in-out infinite" }}
                  />
                )}
                {/* Ready check for social tabs */}
                {isSocialTab && isReady && !isSocialLoading && (
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#16a34a", opacity: 0.8 }} />
                )}
                {/* Intelligence tab always has a subtle gold dot */}
                {isIntelligenceTab && !isActive && (
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--gold)", opacity: 0.5 }} />
                )}
              </button>
            )
          })}
        </div>

        {/* Tab content */}
        <div style={{ animation: "fade-in 0.15s ease-out" }} key={activeTab}>
          {activeTab === "ficha"         && <FichaTab listing={listing} />}
          {activeTab === "redes"         && <RedesTab         social={socialContent} isLoading={isSocialLoading} />}
          {activeTab === "ads"           && <AdsTab           social={socialContent} isLoading={isSocialLoading} />}
          {activeTab === "whatsapp"      && <WhatsAppTab      social={socialContent} isLoading={isSocialLoading} />}
          {activeTab === "email"         && <EmailTab         social={socialContent} isLoading={isSocialLoading} />}
          {activeTab === "inteligencia"  && <IntelligenceTab  listing={listing} />}
        </div>

        {/* Alma footer */}
        <div
          className="flex items-center justify-between pt-3"
          style={{ borderTop: "1px solid var(--border)", animation: "fade-in 0.3s ease-out 400ms both" }}
        >
          <div className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-full flex items-center justify-center"
              style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}
            >
              <div className="w-1 h-1 rounded-full" style={{ background: "var(--gold)" }} />
            </div>
            <span className="text-[11px] font-medium" style={{ color: "var(--gold)", opacity: 0.7 }}>
              Generado por Alma
            </span>
          </div>
          <span className="text-[11px]" style={{ color: "var(--text-4)" }}>
            Guardado en historial ·{" "}
            {new Date().toLocaleDateString("es-CL", { day: "numeric", month: "short" })}
          </span>
        </div>
      </div>
    </>
  )
}
