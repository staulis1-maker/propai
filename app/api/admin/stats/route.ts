import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isSuperAdmin } from "@/lib/admin"
import { getPlatformStats } from "@/services/admin"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

const MOCK_STATS = {
  totalUsers: 0, newUsersLast7d: 0, totalWorkspaces: 0,
  totalGenerations: 0, proSubscribers: 0, starterUsers: 0,
  generationsToday: 0, feedbackUnread: 0, waitlistPending: 0,
}

export async function GET() {
  if (!SUPABASE_CONFIGURED) {
    return NextResponse.json({ stats: MOCK_STATS })
  }

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user || !isSuperAdmin(user.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const stats = await getPlatformStats()
    return NextResponse.json({ stats })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
