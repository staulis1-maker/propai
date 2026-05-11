import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import {
  getOrCreatePublication, upsertDistribution,
  getDistributionChannels, logSync, updatePublicationStatus,
} from "@/services/publications"
import { dbRowToListing } from "@/services/listings"
import { getAdapter } from "@/lib/distribution/adapters"

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  // body.channelSlugs: string[] — which channels to distribute to
  // body.action: "publish" | "unpublish" | "update"
  const channelSlugs: string[] = body.channelSlugs ?? []
  const action = body.action ?? "publish"

  if (!channelSlugs.length) {
    return NextResponse.json({ error: "Selecciona al menos un canal" }, { status: 400 })
  }

  // Load listing + publication
  const { data: listingRow, error: listingErr } = await supabase
    .from("generated_listings")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (listingErr || !listingRow) {
    return NextResponse.json({ error: "Listing no encontrado" }, { status: 404 })
  }

  const listing     = dbRowToListing(listingRow)
  const publication = await getOrCreatePublication(supabase, id, user.id)
  const channels    = await getDistributionChannels(supabase)
  const channelMap  = new Map(channels.map((c) => [c.slug, c]))

  const results: Record<string, { success: boolean; error?: string; externalUrl?: string }> = {}

  for (const slug of channelSlugs) {
    const channel = channelMap.get(slug)
    if (!channel) { results[slug] = { success: false, error: "Canal no encontrado" }; continue }

    const adapter = getAdapter(slug)
    const start   = Date.now()

    // Mark as publishing
    const dist = await upsertDistribution(supabase, publication.id, channel.id, user.id, {
      status: "publishing",
    })

    try {
      if (action === "publish") {
        const result = await adapter.publish(listing, channel)
        await upsertDistribution(supabase, publication.id, channel.id, user.id, {
          status:       "published",
          externalId:   result.externalId,
          externalUrl:  result.externalUrl,
          lastSyncedAt: new Date().toISOString(),
          errorMessage: null,
        })
        await logSync(supabase, dist.id, user.id, "publish", "success", {
          responseData: result,
          durationMs:   Date.now() - start,
        })
        results[slug] = { success: true, externalUrl: result.externalUrl }

      } else if (action === "unpublish" && dist.externalId) {
        await adapter.unpublish(dist.externalId, channel)
        await upsertDistribution(supabase, publication.id, channel.id, user.id, { status: "none" })
        await logSync(supabase, dist.id, user.id, "unpublish", "success", { durationMs: Date.now() - start })
        results[slug] = { success: true }
      }

    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error desconocido"
      await upsertDistribution(supabase, publication.id, channel.id, user.id, {
        status: "failed", errorMessage: msg,
      })
      await logSync(supabase, dist.id, user.id, action, "failed", {
        errorMessage: msg, durationMs: Date.now() - start,
      })
      results[slug] = { success: false, error: msg }
    }
  }

  // If any published, mark publication as published
  const anyPublished = Object.values(results).some((r) => r.success && action === "publish")
  if (anyPublished) {
    await updatePublicationStatus(supabase, publication.id, user.id, "published", {
      publishedAt: new Date().toISOString(),
    })
  }

  return NextResponse.json({ results })
}
