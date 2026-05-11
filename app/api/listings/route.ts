import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getUserListings } from "@/services/listings"

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const listings = await getUserListings(supabase, user.id, 200)
  return NextResponse.json({ listings })
}
