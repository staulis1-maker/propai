// ── Integration architecture — PrepAI v2 ─────────────────────────
// These types define the contract for future platform integrations.
// No provider is implemented here — this is the extensible scaffold.

export type IntegrationId =
  | "whatsapp_api"
  | "meta_ads"
  | "portal_inmobiliario"
  | "yapo"
  | "toctoc"
  | "email_resend"
  | "email_sendgrid"
  | "calendar_google"

export type IntegrationStatus = "planned" | "beta" | "available" | "deprecated"

export interface Integration {
  id:          IntegrationId
  name:        string
  description: string
  status:      IntegrationStatus
  logoUrl?:    string
  docsUrl?:    string
}

// ── Content publishing ────────────────────────────────────────────

export type PublishTarget =
  | "instagram"
  | "facebook"
  | "linkedin"
  | "whatsapp"
  | "portal_inmobiliario"
  | "yapo"
  | "email"

export interface PublishRequest {
  listingId:   string
  targets:     PublishTarget[]
  scheduledAt?: Date
  options?:    PublishOptions
}

export interface PublishOptions {
  instagram?: {
    mediaUrls: string[]  // CDN image URLs
    location?:  string
  }
  facebook?: {
    pageId:    string
    mediaUrls?: string[]
  }
  whatsapp?: {
    recipientNumbers: string[]  // E.164 format
    includeImages:    boolean
  }
  email?: {
    recipients: { name: string; email: string }[]
    templateId?: string
  }
}

export interface PublishResult {
  target:    PublishTarget
  success:   boolean
  externalId?: string  // Platform post ID
  url?:      string
  error?:    string
}

// ── Portal APIs ────────────────────────────────────────────────────

export interface PortalListing {
  externalId?:    string
  title:          string
  description:    string
  price:          number
  currency:       "CLP" | "UF"
  propertyType:   string
  operation:      "venta" | "arriendo"
  commune:        string
  address:        string
  squareMeters:   number
  bedrooms:       number
  bathrooms:      number
  parking:        number
  amenities:      string[]
  imageUrls:      string[]
  contactEmail:   string
  contactPhone?:  string
}

// ── WhatsApp API ───────────────────────────────────────────────────

export interface WhatsAppMessage {
  to:       string  // E.164
  type:     "text" | "template"
  text?:    { body: string }
  template?: {
    name:       string
    language:   { code: "es" }
    components: WhatsAppComponent[]
  }
}

export interface WhatsAppComponent {
  type:       "body" | "header" | "button"
  parameters: { type: "text"; text: string }[]
}

// ── Integration registry ───────────────────────────────────────────
// Source of truth for what's available and what's planned.

export const INTEGRATIONS: Integration[] = [
  {
    id:          "whatsapp_api",
    name:        "WhatsApp Business API",
    description: "Envía fichas y mensajes directamente a tus contactos vía WhatsApp Business.",
    status:      "planned",
  },
  {
    id:          "meta_ads",
    name:        "Meta Ads (Facebook/Instagram)",
    description: "Publica automáticamente anuncios en Facebook e Instagram desde la plataforma.",
    status:      "planned",
  },
  {
    id:          "portal_inmobiliario",
    name:        "Portal Inmobiliario",
    description: "Publica propiedades directamente en portalinmobiliario.cl vía API.",
    status:      "planned",
  },
  {
    id:          "yapo",
    name:        "Yapo.cl",
    description: "Publicación automática de fichas en Yapo.cl.",
    status:      "planned",
  },
  {
    id:          "toctoc",
    name:        "TocToc",
    description: "Publicación en TocToc con sincronización de precio y disponibilidad.",
    status:      "planned",
  },
  {
    id:          "email_resend",
    name:        "Email vía Resend",
    description: "Envía fichas y campañas de email a tus contactos con tracking.",
    status:      "planned",
  },
  {
    id:          "calendar_google",
    name:        "Google Calendar",
    description: "Crea visitas y eventos automáticamente desde la plataforma.",
    status:      "planned",
  },
]
