import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getWorkspaceById, updateWorkspace, deleteWorkspace, getUserRole } from "@/services/workspaces"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const workspace = await getWorkspaceById(supabase, id)
  if (!workspace) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const role = await getUserRole(supabase, id, user.id)
  if (!role) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  workspace.currentUserRole = role
  return NextResponse.json({ workspace })
}

export async function PATCH(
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
  await updateWorkspace(supabase, id, {
    name:        body.name,
    avatarColor: body.avatarColor,
  })

  return NextResponse.json({ ok: true })
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  await deleteWorkspace(supabase, id, user.id)
  return NextResponse.json({ ok: true })
}
