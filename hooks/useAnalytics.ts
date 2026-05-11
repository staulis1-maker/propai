"use client"

import { usePostHog } from "posthog-js/react"
import { EVENTS } from "@/lib/analytics/events"

export function useAnalytics() {
  const posthog = usePostHog()

  function track(event: string, properties?: Record<string, unknown>) {
    try {
      posthog?.capture(event, properties)
    } catch {
      // analytics must never break the app
    }
  }

  function identify(userId: string, traits?: Record<string, unknown>) {
    try {
      posthog?.identify(userId, traits)
    } catch {}
  }

  return { track, identify, EVENTS }
}
