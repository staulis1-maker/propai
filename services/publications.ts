import type { SupabaseClient } from "@supabase/supabase-js"
import type {
  ListingPublication, ListingDistribution, DistributionChannel, ListingMedia, ListingMetrics,
  PublicationStatus,
} from "@/types/publication"

// ─── Converters ───────────────────────────────────────────────

export function dbRowToPublication(row: Record<string, unknown>): ListingPublication {
  return {
    id:                row.id as string,
    listingId:         row.listing_id as string,
    userId:            row.user_id as string,
    workspaceId:       (row.workspace_id as string) ?? null,
    status:            row.status as PublicationStatus,
    assignedAgent:     (row.assigned_agent as string) ?? null,
    optimizationScore: (row.optimization_score as number) ?? null,
    notes:             (row.notes as string) ?? null,
    lastEditedAt:      row.last_edited_at as string,
    publishedAt:       (row.published_at as string) ?? null,
    createdAt:         row.created_at as string,
    updatedAt:         row.updated_at as string,
  }
}

export function dbRowToDistribution(row: Record<string, unknown>): ListingDistribution {
  return {
    id:            row.id as string,
    publicationId: row.publication_id as string,
    channelId:     row.channel_id as string,
    userId:        row.user_id as string,
    status:        row.status as ListingDistribution["status"],
    externalId:    (row.external_id as string) ?? null,
    externalUrl:   (row.external_url as string) ?? null,
    lastSyncedAt:  (row.last_synced_at as string) ?? null,
    errorMessage:  (row.error_message as string) ?? null,
    viewsCount:    (row.views_count as number) ?? 0,
    clicksCount:   (row.clicks_count as number) ?? 0,
    leadsCount:    (row.leads_count as number) ?? 0,
    createdAt:     row.created_at as string,
    updatedAt:     row.updated_at as string,
  }
}

export function dbRowToChannel(row: Record<string, unknown>): DistributionChannel {
  return {
    id:             row.id as string,
    slug:           row.slug as string,
    name:           row.name as string,
    description:    (row.description as string) ?? null,
    channelType:    row.channel_type as DistributionChannel["channelType"],
    logoUrl:        (row.logo_url as string) ?? null,
    color:          (row.color as string) ?? "#6b7280",
    isActive:       (row.is_active as boolean) ?? true,
    requiresApiKey: (row.requires_api_key as boolean) ?? false,
    formatNotes:    (row.format_notes as string) ?? null,
    sortOrder:      (row.sort_order as number) ?? 0,
  }
}

export function dbRowToMedia(row: Record<string, unknown>): ListingMedia {
  return {
    id:          row.id as string,
    listingId:   row.listing_id as string,
    userId:      row.user_id as string,
    mediaType:   row.media_type as ListingMedia["mediaType"],
    url:         row.url as string,
    storagePath: (row.storage_path as string) ?? null,
    filename:    (row.filename as string) ?? null,
    sizeBytes:   (row.size_bytes as number) ?? null,
    width:       (row.width as number) ?? null,
    height:      (row.height as number) ?? null,
    durationSec: (row.duration_sec as number) ?? null,
    altText:     (row.alt_text as string) ?? null,
    isCover:     (row.is_cover as boolean) ?? false,
    sortOrder:   (row.sort_order as number) ?? 0,
    createdAt:   row.created_at as string,
  }
}

// ─── Publications ─────────────────────────────────────────────

export async function getOrCreatePublication(
  supabase: SupabaseClient,
  listingId: string,
  userId: string
): Promise<ListingPublication> {
  const { data: existing } = await supabase
    .from("listing_publications")
    .select("*")
    .eq("listing_id", listingId)
    .single()

  if (existing) return dbRowToPublication(existing)

  const { data, error } = await supabase
    .from("listing_publications")
    .insert({ listing_id: listingId, user_id: userId })
    .select()
    .single()

  if (error) throw new Error(`Error creando publicación: ${error.message}`)
  return dbRowToPublication(data)
}

export async function getPublicationByListingId(
  supabase: SupabaseClient,
  listingId: string
): Promise<ListingPublication | null> {
  const { data } = await supabase
    .from("listing_publications")
    .select("*")
    .eq("listing_id", listingId)
    .single()

  return data ? dbRowToPublication(data) : null
}

export async function getUserPublications(
  supabase: SupabaseClient,
  userId: string
): Promise<ListingPublication[]> {
  const { data, error } = await supabase
    .from("listing_publications")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })

  if (error) return []
  return (data ?? []).map(dbRowToPublication)
}

export async function updatePublicationStatus(
  supabase: SupabaseClient,
  publicationId: string,
  userId: string,
  status: PublicationStatus,
  extra?: { optimizationScore?: number; publishedAt?: string; notes?: string }
): Promise<void> {
  const payload: Record<string, unknown> = { status }
  if (extra?.optimizationScore !== undefined) payload.optimization_score = extra.optimizationScore
  if (extra?.publishedAt)                     payload.published_at = extra.publishedAt
  if (extra?.notes)                           payload.notes = extra.notes

  const { error } = await supabase
    .from("listing_publications")
    .update(payload)
    .eq("id", publicationId)
    .eq("user_id", userId)

  if (error) throw new Error(`Error actualizando estado: ${error.message}`)
}

export async function touchPublicationEdited(
  supabase: SupabaseClient,
  listingId: string
): Promise<void> {
  await supabase
    .from("listing_publications")
    .update({ last_edited_at: new Date().toISOString() })
    .eq("listing_id", listingId)
}

// ─── Channels ─────────────────────────────────────────────────

export async function getDistributionChannels(
  supabase: SupabaseClient
): Promise<DistributionChannel[]> {
  const { data } = await supabase
    .from("distribution_channels")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })

  return (data ?? []).map(dbRowToChannel)
}

// ─── Distributions ────────────────────────────────────────────

export async function getPublicationDistributions(
  supabase: SupabaseClient,
  publicationId: string
): Promise<ListingDistribution[]> {
  const { data } = await supabase
    .from("listing_distributions")
    .select("*")
    .eq("publication_id", publicationId)

  return (data ?? []).map(dbRowToDistribution)
}

export async function upsertDistribution(
  supabase: SupabaseClient,
  publicationId: string,
  channelId: string,
  userId: string,
  updates: Partial<ListingDistribution>
): Promise<ListingDistribution> {
  const payload: Record<string, unknown> = {
    publication_id: publicationId,
    channel_id:     channelId,
    user_id:        userId,
  }
  if (updates.status !== undefined)      payload.status         = updates.status
  if (updates.externalId !== undefined)  payload.external_id    = updates.externalId
  if (updates.externalUrl !== undefined) payload.external_url   = updates.externalUrl
  if (updates.lastSyncedAt !== undefined) payload.last_synced_at = updates.lastSyncedAt
  if (updates.errorMessage !== undefined) payload.error_message = updates.errorMessage

  const { data, error } = await supabase
    .from("listing_distributions")
    .upsert(payload, { onConflict: "publication_id,channel_id" })
    .select()
    .single()

  if (error) throw new Error(`Error actualizando distribución: ${error.message}`)
  return dbRowToDistribution(data)
}

export async function logSync(
  supabase: SupabaseClient,
  distributionId: string,
  userId: string,
  action: "publish" | "update" | "unpublish" | "sync" | "check",
  status: "success" | "failed" | "pending",
  opts?: { requestPayload?: unknown; responseData?: unknown; errorMessage?: string; durationMs?: number }
): Promise<void> {
  await supabase.from("sync_logs").insert({
    distribution_id:  distributionId,
    user_id:          userId,
    action,
    status,
    request_payload:  opts?.requestPayload ?? null,
    response_data:    opts?.responseData ?? null,
    error_message:    opts?.errorMessage ?? null,
    duration_ms:      opts?.durationMs ?? null,
  })
}

// ─── Media ────────────────────────────────────────────────────

export async function getListingMedia(
  supabase: SupabaseClient,
  listingId: string
): Promise<ListingMedia[]> {
  const { data } = await supabase
    .from("listing_media")
    .select("*")
    .eq("listing_id", listingId)
    .order("sort_order", { ascending: true })

  return (data ?? []).map(dbRowToMedia)
}

export async function addListingMedia(
  supabase: SupabaseClient,
  listingId: string,
  userId: string,
  media: {
    url:        string
    mediaType?: ListingMedia["mediaType"]
    filename?:  string
    isCover?:   boolean
    altText?:   string
    sortOrder?: number
  }
): Promise<ListingMedia> {
  const { data, error } = await supabase
    .from("listing_media")
    .insert({
      listing_id: listingId,
      user_id:    userId,
      url:        media.url,
      media_type: media.mediaType ?? "image",
      filename:   media.filename ?? null,
      is_cover:   media.isCover ?? false,
      alt_text:   media.altText ?? null,
      sort_order: media.sortOrder ?? 0,
    })
    .select()
    .single()

  if (error) throw new Error(`Error agregando media: ${error.message}`)
  return dbRowToMedia(data)
}

export async function deleteListingMedia(
  supabase: SupabaseClient,
  mediaId: string,
  userId: string
): Promise<void> {
  await supabase.from("listing_media").delete().eq("id", mediaId).eq("user_id", userId)
}

export async function setCoverImage(
  supabase: SupabaseClient,
  listingId: string,
  userId: string,
  mediaId: string
): Promise<void> {
  await supabase
    .from("listing_media")
    .update({ is_cover: false })
    .eq("listing_id", listingId)
    .eq("user_id", userId)

  await supabase
    .from("listing_media")
    .update({ is_cover: true })
    .eq("id", mediaId)
    .eq("user_id", userId)
}
