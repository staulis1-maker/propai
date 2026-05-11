"use client"

import { useState, useEffect, useRef } from "react"
import PropertyForm from "@/components/forms/PropertyForm"
import GeneratedContent from "@/components/generator/GeneratedContent"
import { LoadingState } from "@/components/generator/LoadingState"
import { PaywallModal } from "@/components/billing/PaywallModal"
import { WelcomeModal } from "@/components/onboarding/WelcomeModal"
import { useGeneratorStream } from "@/hooks/useGeneratorStream"
import { useAnalytics } from "@/hooks/useAnalytics"
import { useToast } from "@/components/ui/Toast"
import type { PropertyFormData } from "@/types/property"
import type { GeneratorStatus } from "@/hooks/useGeneratorStream"

export default function GeneratorPage() {
  const {
    status, listing, socialContent, isSocialLoading,
    error, subscription, generate, reset,
  } = useGeneratorStream()

  const { toast }         = useToast()
  const { track, EVENTS } = useAnalytics()
  const [lastForm, setLastForm]       = useState<PropertyFormData | null>(null)
  const [commune, setCommune]         = useState<string>()
  const [showWelcome, setShowWelcome] = useState(false)
  const [demoTrigger, setDemoTrigger] = useState(0)
  const prevStatus = useRef<GeneratorStatus>("idle")

  // Show welcome modal on first visit
  useEffect(() => {
    if (typeof window === "undefined") return
    if (!localStorage.getItem("propai_welcomed")) {
      const t = setTimeout(() => setShowWelcome(true), 600)
      return () => clearTimeout(t)
    }
  }, [])

  // Track status transitions
  useEffect(() => {
    const prev = prevStatus.current
    prevStatus.current = status

    if (prev === "streaming" && (status === "enriching" || status === "complete")) {
      track(EVENTS.GENERATION_COMPLETED, {
        property_type: lastForm?.type,
        operation:     lastForm?.operation,
        commune:       lastForm?.commune,
      })
      toast("Ficha generada y guardada", "success")
    }
    if (prev === "streaming" && status === "error") {
      track(EVENTS.GENERATION_FAILED, { error: error ?? "unknown" })
    }
    if (prev === "streaming" && status === "limit_exceeded") {
      track(EVENTS.GENERATION_LIMIT_REACHED, { plan: subscription?.plan })
      track(EVENTS.PAYWALL_SHOWN, { source: "generator" })
    }
  }, [status]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSubmit(formData: PropertyFormData) {
    setLastForm(formData)
    setCommune(formData.commune)
    track(EVENTS.GENERATION_STARTED, {
      property_type:   formData.type,
      operation:       formData.operation,
      commune:         formData.commune,
      has_amenities:   formData.amenities.length > 0,
      has_description: formData.basicDescription.length > 50,
    })
    await generate(formData)
  }

  async function handleRegenerate() {
    if (!lastForm) return
    reset()
    await generate(lastForm)
  }

  function handleWelcomeClose() {
    localStorage.setItem("propai_welcomed", "true")
    setShowWelcome(false)
    track(EVENTS.ONBOARDING_MODAL_DISMISSED)
  }

  function handleWelcomeDemo() {
    setDemoTrigger((t) => t + 1)
    handleWelcomeClose()
    track(EVENTS.ONBOARDING_DEMO_CLICKED)
  }

  const showContent = status === "enriching" || status === "complete"

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">

      {/* Welcome modal — first time only */}
      {showWelcome && (
        <WelcomeModal onClose={handleWelcomeClose} onDemo={handleWelcomeDemo} />
      )}

      {/* Paywall modal */}
      {status === "limit_exceeded" && subscription && (
        <PaywallModal subscription={subscription} onClose={reset} />
      )}

      {/* Header — only show when form is visible */}
      {!showContent && (
        <div className="mb-8" style={{ animation: "fade-in-up 0.3s ease-out" }}>
          <p className="text-[10px] uppercase tracking-widest font-medium mb-1" style={{ color: "var(--text-3)" }}>
            IA Inmobiliaria
          </p>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
              Generador de fichas
            </h2>
            <a
              href="/settings"
              className="shrink-0 flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-full transition-colors"
              style={{
                background:    "var(--gold-trace)",
                border:        "1px solid var(--gold-dim)",
                color:         "var(--gold)",
                letterSpacing: "0.04em",
              }}
            >
              <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 17l3-8 4.5 5L15 6l4.5 8M3 17h18M5 21h14" />
              </svg>
              Pro · fichas ilimitadas
            </a>
          </div>
          <p className="text-sm mt-1.5" style={{ color: "var(--text-3)" }}>
            Completa los datos y Alma genera el contenido profesional en segundos.
          </p>
        </div>
      )}

      {/* Form */}
      {(status === "idle" || status === "limit_exceeded") && (
        <div
          className="border rounded-[--radius-lg] p-6"
          style={{
            background: "var(--surface)",
            border:     "1px solid var(--border)",
            animation:  "fade-in-up 0.35s ease-out 50ms both",
          }}
        >
          <PropertyForm
            demoTrigger={demoTrigger}
            onResult={() => {}}
            onSubmitStart={() => {}}
            onSubmit={handleSubmit}
          />
        </div>
      )}

      {/* Loading state */}
      {status === "streaming" && <LoadingState commune={commune} />}

      {/* Error state */}
      {status === "error" && (
        <div
          className="border rounded-[--radius] p-6 text-center"
          style={{
            animation:   "fade-in-up 0.3s ease-out",
            background:  "rgba(239,68,68,0.04)",
            borderColor: "rgba(239,68,68,0.20)",
          }}
        >
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: "rgba(239,68,68,0.08)", color: "#dc2626" }}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-sm font-medium mb-1" style={{ color: "var(--text-1)" }}>Algo salió mal</p>
          <p className="text-xs mb-5" style={{ color: "var(--text-3)" }}>
            {error ?? "Error al generar la ficha. Intenta nuevamente."}
          </p>
          <button
            onClick={reset}
            className="text-xs font-medium border px-4 h-8 rounded-[--radius-sm] transition-colors"
            style={{ color: "var(--text-2)", borderColor: "var(--border-2)", background: "var(--surface)" }}
          >
            Intentar nuevamente
          </button>
        </div>
      )}

      {/* Generated content — shows as soon as Phase 1 is done */}
      {showContent && listing && (
        <GeneratedContent
          listing={listing}
          socialContent={socialContent}
          isSocialLoading={isSocialLoading}
          onReset={reset}
          onRegenerate={handleRegenerate}
        />
      )}
    </div>
  )
}
