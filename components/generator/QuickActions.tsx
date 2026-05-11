"use client"

import { useToast } from "@/components/ui/Toast"
import { useAnalytics } from "@/hooks/useAnalytics"
import type { Listing } from "@/types/listing"

function formatFullContent(listing: Listing): string {
  return [
    `FICHA DE PROPIEDAD — ${listing.commune.toUpperCase()}`,
    `${listing.propertyType.toUpperCase()} EN ${listing.operation.toUpperCase()} · ${listing.price.toLocaleString("es-CL")} ${listing.currency}`,
    "",
    "═══ TÍTULO COMERCIAL ═══",
    listing.generatedTitle,
    "",
    "═══ DESCRIPCIÓN PROFESIONAL ═══",
    listing.generatedDescription,
    "",
    "═══ RESUMEN CORTO ═══",
    listing.generatedShortDesc,
    "",
    "═══ PORTAL INMOBILIARIO ═══",
    listing.generatedPortalCopy,
    "",
    "═══ REDES SOCIALES ═══",
    listing.generatedSocialCopy,
    "",
    "═══ HIGHLIGHTS ═══",
    ...listing.generatedHighlights.map((h) => `• ${h}`),
    "",
    "═══ CLIENTE IDEAL ═══",
    listing.generatedIdealFor,
    "",
    "═══ CALL TO ACTION ═══",
    listing.generatedCta,
    "",
    `Generado con PropAI · ${new Date(listing.createdAt).toLocaleDateString("es-CL")}`,
  ].join("\n")
}

interface Props {
  listing: Listing
  onRegenerate: () => void
}

export function QuickActions({ listing, onRegenerate }: Props) {
  const { toast }         = useToast()
  const { track, EVENTS } = useAnalytics()

  async function handleCopyAll() {
    await navigator.clipboard.writeText(formatFullContent(listing))
    toast("Todo el contenido copiado", "success")
    track(EVENTS.CONTENT_ALL_COPIED, { listing_id: listing.id })
  }

  function handlePrint() {
    track(EVENTS.LISTING_EXPORTED_PDF, { listing_id: listing.id })
    window.print()
  }

  function handleRegenerate() {
    track(EVENTS.LISTING_REGENERATED, { listing_id: listing.id })
    onRegenerate()
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <ActionButton onClick={handleCopyAll} icon={<CopyIcon />}>
        Copiar todo
      </ActionButton>
      <ActionButton onClick={handleRegenerate} icon={<RegenIcon />}>
        Regenerar
      </ActionButton>
      <ActionButton onClick={handlePrint} icon={<PrintIcon />}>
        Exportar PDF
      </ActionButton>
    </div>
  )
}

function ActionButton({
  onClick,
  icon,
  children,
}: {
  onClick: () => void
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-3 h-7 rounded-[--radius-sm] text-xs font-medium text-[--text-3] hover:text-[--text-1] border border-[--border] hover:border-[--border-2] bg-transparent hover:bg-white/5 transition-colors"
    >
      {icon}
      {children}
    </button>
  )
}

function CopyIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  )
}

function RegenIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  )
}

function PrintIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
    </svg>
  )
}
