export type PublicationStatus = "draft" | "ready" | "published" | "archived" | "hidden"
export type DistributionStatus = "none" | "queued" | "publishing" | "published" | "failed" | "outdated" | "paused"
export type ChannelType = "portal" | "social" | "email" | "website" | "api"
export type MediaType = "image" | "video" | "floorplan" | "360" | "document"

export const PUBLICATION_STATUS_LABELS: Record<PublicationStatus, string> = {
  draft:     "Borrador",
  ready:     "Listo para publicar",
  published: "Publicado",
  archived:  "Archivado",
  hidden:    "Oculto",
}

export const PUBLICATION_STATUS_COLORS: Record<PublicationStatus, string> = {
  draft:     "#6b7280",
  ready:     "#c9a96e",
  published: "#22c55e",
  archived:  "#4b5563",
  hidden:    "#9ca3af",
}

export const DISTRIBUTION_STATUS_LABELS: Record<DistributionStatus, string> = {
  none:       "Sin publicar",
  queued:     "En cola",
  publishing: "Publicando...",
  published:  "Publicado",
  failed:     "Error",
  outdated:   "Desactualizado",
  paused:     "Pausado",
}

export const DISTRIBUTION_STATUS_COLORS: Record<DistributionStatus, string> = {
  none:       "#374151",
  queued:     "#c9a96e",
  publishing: "#3b82f6",
  published:  "#22c55e",
  failed:     "#ef4444",
  outdated:   "#f59e0b",
  paused:     "#6b7280",
}

export interface ListingPublication {
  id:                string
  listingId:         string
  userId:            string
  workspaceId:       string | null
  status:            PublicationStatus
  assignedAgent:     string | null
  optimizationScore: number | null
  notes:             string | null
  lastEditedAt:      string
  publishedAt:       string | null
  createdAt:         string
  updatedAt:         string
}

export interface DistributionChannel {
  id:              string
  slug:            string
  name:            string
  description:     string | null
  channelType:     ChannelType
  logoUrl:         string | null
  color:           string
  isActive:        boolean
  requiresApiKey:  boolean
  formatNotes:     string | null
  sortOrder:       number
}

export interface ListingDistribution {
  id:             string
  publicationId:  string
  channelId:      string
  userId:         string
  status:         DistributionStatus
  externalId:     string | null
  externalUrl:    string | null
  lastSyncedAt:   string | null
  errorMessage:   string | null
  viewsCount:     number
  clicksCount:    number
  leadsCount:     number
  createdAt:      string
  updatedAt:      string
  // hydrated
  channel?:       DistributionChannel
}

export interface ListingMedia {
  id:          string
  listingId:   string
  userId:      string
  mediaType:   MediaType
  url:         string
  storagePath: string | null
  filename:    string | null
  sizeBytes:   number | null
  width:       number | null
  height:      number | null
  durationSec: number | null
  altText:     string | null
  isCover:     boolean
  sortOrder:   number
  createdAt:   string
}

export interface ListingMetrics {
  id:            string
  publicationId: string
  channelId:     string | null
  date:          string
  views:         number
  clicks:        number
  leads:         number
  saves:         number
  shares:        number
  avgTimeSec:    number
}

// Optimization checklist item
export interface OptimizationCheck {
  id:      string
  label:   string
  passed:  boolean
  impact:  "high" | "medium" | "low"
  hint:    string | null
}

export interface OptimizationReport {
  score:          number   // 0-100
  checks:         OptimizationCheck[]
  readyToPublish: boolean
  summary:        string
}

// Workflow steps
export const WORKFLOW_STEPS = [
  { id: "draft",     label: "Borrador",          desc: "Ficha creada con IA"           },
  { id: "optimize",  label: "Optimización Alma",  desc: "Análisis pre-publicación"      },
  { id: "ready",     label: "Lista para publicar", desc: "Contenido revisado y aprobado" },
  { id: "published", label: "Distribuida",         desc: "Activa en portales y redes"   },
] as const

export type WorkflowStep = typeof WORKFLOW_STEPS[number]["id"]
