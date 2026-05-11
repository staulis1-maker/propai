import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isSuperAdmin } from "@/lib/admin"
import { listAdminUsers } from "@/services/admin"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

export async function GET(req: NextRequest) {
  if (!SUPABASE_CONFIGURED) {
    return NextResponse.json({ users: [] })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isSuperAdmin(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const search = req.nextUrl.searchParams.get("search") ?? undefined
  const page   = Number(req.nextUrl.searchParams.get("page") ?? "1")

  try {
    const users = await listAdminUsers({ search, page, limit: 50 })
    return NextResponse.json({ users })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
