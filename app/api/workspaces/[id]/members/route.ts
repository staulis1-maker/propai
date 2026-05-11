import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getWorkspaceMembers, getUserRole, removeMember, updateMemberRole } from "@/services/workspaces"
import { logActivity } from "@/services/activity"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const role = await getUserRole(supabase, id, user.id)
  if (!role) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const members = await getWorkspaceMembers(supabase, id)
  return NextResponse.json({ members })
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const callerRole = await getUserRole(supabase, id, user.id)
  if (!callerRole || !["owner", "admin"].includes(callerRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  if (!body.userId || !body.role) {
    return NextResponse.json({ error: "userId y role requeridos" }, { status: 400 })
  }

  await updateMemberRole(supabase, id, body.userId, body.role)
  return NextResponse.json({ ok: true })
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const callerRole = await getUserRole(supabase, id, user.id)
  if (!callerRole || !["owner", "admin"].includes(callerRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const targetUserId = searchParams.get("userId")
  if (!targetUserId) return NextResponse.json({ error: "userId requerido" }, { status: 400 })

  await removeMember(supabase, id, targetUserId)

  logActivity(supabase, {
    workspaceId: id,
    userId:      user.id,
    actorName:   user.user_metadata?.full_name ?? user.email,
    action:      "removed_member",
    entityType:  "member",
    entityId:    targetUserId,
  })

  return NextResponse.json({ ok: true })
}
