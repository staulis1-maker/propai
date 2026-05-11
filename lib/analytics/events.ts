export const EVENTS = {
  // Auth
  USER_SIGNED_UP:             "user_signed_up",
  USER_LOGGED_IN:             "user_logged_in",

  // Generator
  GENERATION_STARTED:         "generation_started",
  GENERATION_COMPLETED:       "generation_completed",
  GENERATION_FAILED:          "generation_failed",
  GENERATION_LIMIT_REACHED:   "generation_limit_reached",
  GENERATION_DEMO_FILLED:     "generation_demo_filled",

  // Content actions
  CONTENT_COPIED:             "content_copied",
  CONTENT_ALL_COPIED:         "content_all_copied",
  LISTING_REGENERATED:        "listing_regenerated",
  LISTING_EXPORTED_PDF:       "listing_exported_pdf",

  // Onboarding
  ONBOARDING_MODAL_SHOWN:     "onboarding_modal_shown",
  ONBOARDING_MODAL_DISMISSED: "onboarding_modal_dismissed",
  ONBOARDING_DEMO_CLICKED:    "onboarding_demo_clicked",

  // Conversion
  UPGRADE_CLICKED:            "upgrade_clicked",
  PAYWALL_SHOWN:              "paywall_shown",

  // Navigation
  PAGE_VIEWED:                "page_viewed",
} as const

export type EventName = (typeof EVENTS)[keyof typeof EVENTS]

// Typed event properties — only define where properties are non-trivial
export interface GenerationStartedProps {
  property_type: string
  operation:     string
  commune:       string
  has_amenities: boolean
  has_description: boolean
}

export interface GenerationCompletedProps {
  property_type: string
  operation:     string
  commune:       string
}

export interface ContentCopiedProps {
  section: string
  listing_id?: string
}

export interface UpgradeClickedProps {
  source: "paywall_modal" | "sidebar" | "dashboard" | "generator_header" | "settings"
}
