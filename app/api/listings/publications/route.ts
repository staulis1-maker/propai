import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getUserPublications } from "@/services/publications"

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const publications = await getUserPublications(supabase, user.id)
  return NextResponse.json({ publications })
}
