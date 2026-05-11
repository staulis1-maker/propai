import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getUserWorkspaces, createWorkspace } from "@/services/workspaces"
import { logActivity } from "@/services/activity"

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const workspaces = await getUserWorkspaces(supabase, user.id)
  return NextResponse.json({ workspaces })
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  if (!body.name?.trim()) {
    return NextResponse.json({ error: "El nombre es requerido" }, { status: 400 })
  }

  const workspace = await createWorkspace(supabase, user.id, body.name.trim(), body.avatarColor)

  logActivity(supabase, {
    workspaceId: workspace.id,
    userId:      user.id,
    actorName:   user.user_metadata?.full_name ?? user.email,
    action:      "accepted_invite",
    entityType:  "workspace",
    entityId:    workspace.id,
    entityLabel: workspace.name,
  })

  return NextResponse.json({ workspace }, { status: 201 })
}
