import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getInviteByToken, acceptInvite } from "@/services/workspaces"
import { logActivity } from "@/services/activity"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const supabase = await createClient()

  const invite = await getInviteByToken(supabase, token)
  if (!invite) return NextResponse.json({ error: "Invitación no encontrada" }, { status: 404 })

  return NextResponse.json({ invite })
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión para aceptar la invitación" }, { status: 401 })

  const result = await acceptInvite(supabase, token, user.id)

  logActivity(supabase, {
    workspaceId: result.workspaceId,
    userId:      user.id,
    actorName:   user.user_metadata?.full_name ?? user.email,
    action:      "accepted_invite",
    entityType:  "workspace",
    entityId:    result.workspaceId,
  })

  return NextResponse.json({ workspaceId: result.workspaceId })
}
