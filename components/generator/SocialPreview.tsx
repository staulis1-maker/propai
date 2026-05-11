"use client"

import type { SocialContent } from "@/types/listing"

// ─── Loading skeleton ────────────────────────────────────────────

function SocialLoading({ message }: { message?: string }) {
  return (
    <div className="py-8 px-1 space-y-4">
      <div className="flex items-center gap-2.5 mb-5">
        <div
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: "var(--gold)", animation: "alma-breathe 1.5s ease-in-out infinite" }}
        />
        <span className="text-xs" style={{ color: "var(--gold)" }}>
          {message ?? "Alma está generando el contenido…"}
        </span>
      </div>
      {[92, 78, 85, 60, 72].map((w, i) => (
        <div
          key={i}
          className="h-2.5 rounded-full"
          style={{
            width:      `${w}%`,
            background: "var(--surface-3)",
            opacity:    0.6,
            animation:  `alma-breathe 2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </div>
  )
}

// ─── Copy block ──────────────────────────────────────────────────

function CopyBlock({
  text,
  label,
  monospace = false,
}: {
  text: string
  label: string
  monospace?: boolean
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="rounded-[--radius] overflow-hidden"
      style={{ border: "1px solid var(--border)", background: "var(--surface)" }}
    >
      <div
        className="flex items-center justify-between px-4 py-2.5"
        style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-2)" }}
      >
        <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--text-3)" }}>
          {label}
        </span>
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
      </div>
      <p
        className={`px-4 py-3.5 text-sm leading-relaxed whitespace-pre-line ${monospace ? "font-mono text-xs" : ""}`}
        style={{ color: "var(--text-2)" }}
      >
        {text}
      </p>
    </div>
  )
}

// Need useState for CopyBlock
import { useState } from "react"

// ─── Platform preview cards ──────────────────────────────────────

function InstagramPreview({ caption }: { caption: string }) {
  const preview = caption.length > 120 ? caption.slice(0, 120) + "… ver más" : caption
  return (
    <div
      className="rounded-2xl overflow-hidden max-w-[320px]"
      style={{ border: "1px solid var(--border-2)", background: "#fff" }}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 px-3 py-2.5" style={{ borderBottom: "1px solid #efefef" }}>
        <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: "#9A7550" }}>
          <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </div>
        <div>
          <p className="text-[11px] font-semibold" style={{ color: "#111" }}>propai.cl</p>
          <p className="text-[10px]" style={{ color: "#8e8e8e" }}>Santiago, Chile</p>
        </div>
        <svg className="w-4 h-4 ml-auto" style={{ color: "#111" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h.01M12 12h.01M19 12h.01" />
        </svg>
      </div>
      {/* Photo placeholder */}
      <div
        className="h-[200px] flex items-center justify-center"
        style={{
          background: "linear-gradient(135deg, #F2EDE4 0%, #EDE8DF 50%, #E5DDD0 100%)",
        }}
      >
        <div className="text-center">
          <svg className="w-8 h-8 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="#C5BDB3" strokeWidth={1.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-[10px]" style={{ color: "#C5BDB3" }}>foto de propiedad</p>
        </div>
      </div>
      {/* Actions */}
      <div className="px-3 pt-2.5 pb-1" style={{ borderTop: "1px solid #efefef" }}>
        <div className="flex items-center gap-3 mb-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#111" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#111" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#111" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </div>
        <p className="text-[10px] leading-relaxed" style={{ color: "#111" }}>
          <span className="font-semibold">propai.cl</span>{" "}
          <span style={{ color: "#262626" }}>{preview}</span>
        </p>
      </div>
    </div>
  )
}

function WhatsAppPreview({ text }: { text: string }) {
  return (
    <div
      className="rounded-2xl overflow-hidden max-w-[300px]"
      style={{ background: "#ECE5DD" }}
    >
      {/* Header */}
      <div className="px-4 py-3 flex items-center gap-2.5" style={{ background: "#075E54" }}>
        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: "#9A7550" }}>
          <span className="text-white text-xs font-bold">C</span>
        </div>
        <div>
          <p className="text-[12px] font-semibold text-white">Corredor PropAI</p>
          <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.7)" }}>en línea</p>
        </div>
      </div>
      {/* Message bubble */}
      <div className="p-4">
        <div
          className="rounded-2xl rounded-tl-none px-3.5 py-2.5 max-w-full inline-block"
          style={{ background: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,0.12)" }}
        >
          <p className="text-[12px] leading-relaxed" style={{ color: "#111", whiteSpace: "pre-wrap" }}>
            {text}
          </p>
          <p className="text-[10px] text-right mt-1" style={{ color: "#8e8e8e" }}>
            ahora ✓✓
          </p>
        </div>
      </div>
    </div>
  )
}

function FacebookPreview({ text }: { text: string }) {
  const preview = text.length > 150 ? text.slice(0, 150) + "... Ver más" : text
  return (
    <div
      className="rounded-xl overflow-hidden max-w-[360px]"
      style={{ border: "1px solid var(--border-2)", background: "#fff" }}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 py-3">
        <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: "#9A7550" }}>
          <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </div>
        <div>
          <p className="text-[12px] font-semibold" style={{ color: "#050505" }}>PropAI Propiedades</p>
          <p className="text-[10px] flex items-center gap-1" style={{ color: "#65676B" }}>
            Ahora · <svg className="w-2.5 h-2.5" fill="#65676B" viewBox="0 0 24 24"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
          </p>
        </div>
      </div>
      <p className="px-4 pb-3 text-[13px] leading-relaxed" style={{ color: "#050505" }}>
        {preview}
      </p>
      {/* Link preview placeholder */}
      <div className="h-[100px] flex items-center justify-center" style={{ background: "#F0F2F5" }}>
        <p className="text-[10px]" style={{ color: "#8e8e8e" }}>vista previa del enlace</p>
      </div>
      {/* Reactions */}
      <div className="flex items-center justify-between px-4 py-2.5" style={{ borderTop: "1px solid #efefef" }}>
        {["👍 Me gusta", "💬 Comentar", "↗ Compartir"].map((action) => (
          <button key={action} className="text-[11px] font-semibold" style={{ color: "#65676B" }}>
            {action}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Tab sections ────────────────────────────────────────────────

export function RedesTab({
  social,
  isLoading,
}: {
  social: SocialContent | null
  isLoading: boolean
}) {
  if (isLoading) return <SocialLoading />
  if (!social)   return <SocialLoading message="Genera una ficha para ver el contenido de redes" />

  return (
    <div className="space-y-6" style={{ animation: "fade-in 0.2s ease-out" }}>
      {/* Instagram */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="var(--text-3)">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
          </svg>
          <h3 className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text-3)" }}>Instagram</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CopyBlock text={social.instagram} label="Caption con hashtags" />
          <div className="flex justify-center lg:justify-start">
            <InstagramPreview caption={social.instagram} />
          </div>
        </div>
      </section>

      {/* Facebook */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="var(--text-3)">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
          <h3 className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text-3)" }}>Facebook</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CopyBlock text={social.facebook} label="Post de Facebook" />
          <div className="flex justify-center lg:justify-start">
            <FacebookPreview text={social.facebook} />
          </div>
        </div>
      </section>

      {/* LinkedIn */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="var(--text-3)">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
          <h3 className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text-3)" }}>LinkedIn</h3>
        </div>
        <CopyBlock text={social.linkedin} label="Post profesional" />
      </section>
    </div>
  )
}

export function AdsTab({
  social,
  isLoading,
}: {
  social: SocialContent | null
  isLoading: boolean
}) {
  if (isLoading) return <SocialLoading />
  if (!social)   return <SocialLoading message="Genera una ficha para ver el copy publicitario" />

  return (
    <div className="space-y-4" style={{ animation: "fade-in 0.2s ease-out" }}>
      <div
        className="rounded-[--radius-sm] px-3.5 py-2.5"
        style={{ background: "var(--gold-trace)", border: "1px solid var(--gold-dim)" }}
      >
        <p className="text-[11px]" style={{ color: "var(--text-2)" }}>
          <span className="font-semibold" style={{ color: "var(--gold)" }}>Alma</span>{" "}
          optimizó este copy para conversión directa. Úsalo en Facebook Ads o Google Display.
        </p>
      </div>
      <CopyBlock text={social.adCopy} label="Ad Copy — Facebook / Google Ads" />
    </div>
  )
}

export function WhatsAppTab({
  social,
  isLoading,
}: {
  social: SocialContent | null
  isLoading: boolean
}) {
  if (isLoading) return <SocialLoading />
  if (!social)   return <SocialLoading message="Genera una ficha para ver el mensaje de WhatsApp" />

  return (
    <div className="space-y-4" style={{ animation: "fade-in 0.2s ease-out" }}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CopyBlock text={social.whatsapp} label="Mensaje de WhatsApp" />
        <div className="flex justify-center lg:justify-start">
          <WhatsAppPreview text={social.whatsapp} />
        </div>
      </div>
    </div>
  )
}

export function EmailTab({
  social,
  isLoading,
}: {
  social: SocialContent | null
  isLoading: boolean
}) {
  if (isLoading) return <SocialLoading />
  if (!social)   return <SocialLoading message="Genera una ficha para ver el email" />

  return (
    <div className="space-y-4" style={{ animation: "fade-in 0.2s ease-out" }}>
      <CopyBlock text={social.emailSubject} label="Asunto del email" />
      <CopyBlock text={social.emailBody} label="Cuerpo del email" />
    </div>
  )
}
