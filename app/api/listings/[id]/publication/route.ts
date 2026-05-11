import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import {
  getOrCreatePublication, updatePublicationStatus,
  getPublicationDistributions, getDistributionChannels, getListingMedia,
} from "@/services/publications"
import { dbRowToListing } from "@/services/listings"
import { computeOptimizationReport } from "@/lib/distribution/optimizer"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const publication = await getOrCreatePublication(supabase, id, user.id)
  const [distributions, channels, media] = await Promise.all([
    getPublicationDistributions(supabase, publication.id),
    getDistributionChannels(supabase),
    getListingMedia(supabase, id),
  ])

  // Hydrate distributions with channel info
  const channelMap = new Map(channels.map((c) => [c.id, c]))
  const hydratedDists = distributions.map((d) => ({ ...d, channel: channelMap.get(d.channelId) }))

  // Compute optimization score
  const { data: listingRow } = await supabase
    .from("generated_listings")
    .select("*")
    .eq("id", id)
    .single()

  let optimization = null
  if (listingRow) {
    const listing = dbRowToListing(listingRow)
    optimization = computeOptimizationReport(listing, media)
  }

  return NextResponse.json({ publication, distributions: hydratedDists, channels, media, optimization })
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const publication = await getOrCreatePublication(supabase, id, user.id)

  await updatePublicationStatus(
    supabase, publication.id, user.id,
    body.status,
    {
      optimizationScore: body.optimizationScore,
      publishedAt:       body.status === "published" ? new Date().toISOString() : undefined,
      notes:             body.notes,
    }
  )

  return NextResponse.json({ ok: true })
}
