import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

export async function POST(req: NextRequest) {
  const body: {
    type:    "bug" | "feature" | "general"
    rating?: number
    message: string
    page?:   string
  } = await req.json()

  if (!body.message?.trim() || !body.type) {
    return NextResponse.json({ error: "message and type required" }, { status: 400 })
  }

  if (!SUPABASE_CONFIGURED) {
    return NextResponse.json({ ok: true })
  }

  let userId: string | null = null
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    userId = user?.id ?? null
  } catch { /* ok — anonymous feedback allowed */ }

  try {
    const admin = createAdminClient()
    await admin.from("feedback").insert({
      user_id: userId,
      type:    body.type,
      rating:  body.rating ?? null,
      message: body.message.trim().slice(0, 2000),
      page:    body.page ?? null,
    })
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
