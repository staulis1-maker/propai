import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getPublicationByListingId } from "@/services/publications"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const publication = await getPublicationByListingId(supabase, id)
  if (!publication) return NextResponse.json({ metrics: [], totals: null })

  const { data } = await supabase
    .from("listing_metrics")
    .select("*")
    .eq("publication_id", publication.id)
    .order("date", { ascending: false })
    .limit(30)

  const metrics = data ?? []
  const totals  = metrics.reduce(
    (acc, m) => ({
      views:  acc.views  + (m.views  ?? 0),
      clicks: acc.clicks + (m.clicks ?? 0),
      leads:  acc.leads  + (m.leads  ?? 0),
      saves:  acc.saves  + (m.saves  ?? 0),
      shares: acc.shares + (m.shares ?? 0),
    }),
    { views: 0, clicks: 0, leads: 0, saves: 0, shares: 0 }
  )

  return NextResponse.json({ metrics, totals })
}
