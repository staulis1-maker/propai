import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { dbRowToListing } from "@/services/listings"

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // Fetch original
  const { data: original, error: fetchErr } = await supabase
    .from("generated_listings")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (fetchErr || !original) return NextResponse.json({ error: "Listing no encontrado" }, { status: 404 })

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, created_at: _ca, ...rest } = original

  const { data, error } = await supabase
    .from("generated_listings")
    .insert({
      ...rest,
      generated_title: `${rest.generated_title ?? ""} (copia)`.trim(),
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ listing: dbRowToListing(data) }, { status: 201 })
}
