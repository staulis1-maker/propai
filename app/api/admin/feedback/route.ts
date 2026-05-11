import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { isSuperAdmin } from "@/lib/admin"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

export async function GET() {
  if (!SUPABASE_CONFIGURED) {
    return NextResponse.json({ feedback: [] })
  }

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !isSuperAdmin(user.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from("feedback")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200)

    if (error) throw error

    // Enrich with user emails via auth admin API
    const authAdmin = admin.auth.admin
    const enriched = await Promise.all(
      (data ?? []).map(async (row) => {
        let userEmail: string | null = null
        if (row.user_id) {
          try {
            const { data: u } = await authAdmin.getUserById(row.user_id)
            userEmail = u.user?.email ?? null
          } catch {}
        }
        return {
          id:        row.id,
          userId:    row.user_id,
          userEmail,
          type:      row.type,
          rating:    row.rating,
          message:   row.message,
          page:      row.page,
          status:    row.status,
          createdAt: row.created_at,
        }
      })
    )

    return NextResponse.json({ feedback: enriched })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
