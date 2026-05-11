"use client"

import { useState, useCallback } from "react"
import type { PropertyFormData } from "@/types/property"
import type { Listing, SocialContent, StreamEvent } from "@/types/listing"
import type { UserSubscription } from "@/types/subscription"

// "enriching" = main ficha ready, social content generating in background
export type GeneratorStatus =
  | "idle"
  | "streaming"
  | "enriching"
  | "complete"
  | "error"
  | "limit_exceeded"

interface UseGeneratorStreamReturn {
  status:          GeneratorStatus
  listing:         Listing | null
  socialContent:   SocialContent | null
  isSocialLoading: boolean
  error:           string | null
  subscription:    UserSubscription | null
  generate:        (formData: PropertyFormData) => Promise<void>
  reset:           () => void
}

export function useGeneratorStream(): UseGeneratorStreamReturn {
  const [status,        setStatus]        = useState<GeneratorStatus>("idle")
  const [listing,       setListing]       = useState<Listing | null>(null)
  const [socialContent, setSocialContent] = useState<SocialContent | null>(null)
  const [error,         setError]         = useState<string | null>(null)
  const [subscription,  setSubscription]  = useState<UserSubscription | null>(null)

  const isSocialLoading = status === "enriching"

  // ── Phase 2: Generate social content ──────────────────────────
  async function generateSocial(
    listingId: string,
    formData: PropertyFormData,
    mainContent: { title: string; description: string; highlights: string[] }
  ) {
    try {
      const res = await fetch("/api/generate-listing/social", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ listingId, formData, mainContent }),
      })

      if (!res.ok) return  // social failure is non-fatal

      const data = await res.json() as { social?: SocialContent }
      if (data.social) setSocialContent(data.social)
    } catch {
      // social generation failure is silent — main ficha is already shown
    } finally {
      setStatus("complete")
    }
  }

  // ── Phase 1: Stream main listing ──────────────────────────────
  const generate = useCallback(async (formData: PropertyFormData) => {
    setStatus("streaming")
    setListing(null)
    setSocialContent(null)
    setError(null)
    setSubscription(null)

    try {
      const res = await fetch("/api/generate-listing/stream", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(formData),
      })

      // Limit exceeded
      if (res.status === 429) {
        const data = await res.json() as { subscription?: UserSubscription; message?: string }
        setSubscription(data.subscription ?? null)
        setStatus("limit_exceeded")
        return
      }

      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || `HTTP ${res.status}`)
      }

      if (!res.body) throw new Error("No stream body")

      const reader  = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer    = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue

          let event: StreamEvent
          try { event = JSON.parse(line.slice(6)) as StreamEvent }
          catch { continue }

          if (event.type === "complete") {
            setListing(event.listing)
            setStatus("enriching")   // Phase 1 done — show content, start Phase 2

            // Fire Phase 2 (non-blocking — UI already shows the listing)
            generateSocial(
              event.listing.id,
              formData,
              {
                title:       event.listing.generatedTitle,
                description: event.listing.generatedDescription,
                highlights:  event.listing.generatedHighlights,
              }
            )
          } else if (event.type === "error") {
            throw new Error(event.message)
          }
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error desconocido"
      setError(message)
      setStatus("error")
    }
  }, [])

  const reset = useCallback(() => {
    setStatus("idle")
    setListing(null)
    setSocialContent(null)
    setError(null)
    setSubscription(null)
  }, [])

  return {
    status,
    listing,
    socialContent,
    isSocialLoading,
    error,
    subscription,
    generate,
    reset,
  }
}
