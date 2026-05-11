import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import {
  getUnreadNotifications, markNotificationRead,
  markAllNotificationsRead, getUnreadCount,
} from "@/services/appointments"

export async function GET(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const countOnly = searchParams.get("count") === "1"

  if (countOnly) {
    const count = await getUnreadCount(supabase, user.id)
    return NextResponse.json({ count })
  }

  const notifications = await getUnreadNotifications(supabase, user.id)
  return NextResponse.json({ notifications })
}

export async function PATCH(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()

  if (body.markAll) {
    await markAllNotificationsRead(supabase, user.id)
    return NextResponse.json({ ok: true })
  }

  if (body.id) {
    await markNotificationRead(supabase, body.id, user.id)
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: "id o markAll requerido" }, { status: 400 })
}
