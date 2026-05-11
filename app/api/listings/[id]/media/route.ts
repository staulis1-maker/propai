import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getListingMedia, addListingMedia, deleteListingMedia, setCoverImage } from "@/services/publications"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const media = await getListingMedia(supabase, id)
  return NextResponse.json({ media })
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()

  if (body.action === "delete" && body.mediaId) {
    await deleteListingMedia(supabase, body.mediaId, user.id)
    return NextResponse.json({ ok: true })
  }

  if (body.action === "set_cover" && body.mediaId) {
    await setCoverImage(supabase, id, user.id, body.mediaId)
    return NextResponse.json({ ok: true })
  }

  if (!body.url) return NextResponse.json({ error: "URL requerida" }, { status: 400 })

  const media = await addListingMedia(supabase, id, user.id, {
    url:       body.url,
    mediaType: body.mediaType ?? "image",
    filename:  body.filename,
    isCover:   body.isCover ?? false,
    altText:   body.altText,
    sortOrder: body.sortOrder ?? 0,
  })

  return NextResponse.json({ media }, { status: 201 })
}
