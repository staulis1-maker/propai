import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getUserRole, createInvite, getPendingInvites, cancelInvite } from "@/services/workspaces"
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
  if (!role || !["owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const invites = await getPendingInvites(supabase, id)
  return NextResponse.json({ invites })
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const role = await getUserRole(supabase, id, user.id)
  if (!role || !["owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await req.json()
  if (!body.email) return NextResponse.json({ error: "Email requerido" }, { status: 400 })

  const invite = await createInvite(
    supabase, id, user.id,
    body.email.toLowerCase().trim(),
    body.role ?? "agent"
  )

  logActivity(supabase, {
    workspaceId: id,
    userId:      user.id,
    actorName:   user.user_metadata?.full_name ?? user.email,
    action:      "invited_member",
    entityLabel: body.email,
    metadata:    { role: body.role ?? "agent" },
  })

  return NextResponse.json({ invite }, { status: 201 })
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const role = await getUserRole(supabase, id, user.id)
  if (!role || !["owner", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const inviteId = searchParams.get("inviteId")
  if (!inviteId) return NextResponse.json({ error: "inviteId requerido" }, { status: 400 })

  await cancelInvite(supabase, inviteId)
  return NextResponse.json({ ok: true })
}
