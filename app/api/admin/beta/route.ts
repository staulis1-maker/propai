import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isSuperAdmin } from "@/lib/admin"
import { listBetaInvites, createBetaInvite, cancelBetaInvite } from "@/services/admin"
import { auditInviteCreated, auditInviteCancelled } from "@/lib/audit"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

export async function GET() {
  if (!SUPABASE_CONFIGURED) return NextResponse.json({ invites: [] })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !isSuperAdmin(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const invites = await listBetaInvites()
  return NextResponse.json({ invites })
}

export async function POST(req: NextRequest) {
  if (!SUPABASE_CONFIGURED) {
    return NextResponse.json({ invite: { id: "mock", token: "MOCK01", status: "pending" } })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !isSuperAdmin(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body: { email?: string; notes?: string; action?: string; id?: string } = await req.json()

  if (body.action === "cancel" && body.id) {
    await cancelBetaInvite(body.id)
    auditInviteCancelled(user.email!, body.id)
    return NextResponse.json({ ok: true })
  }

  try {
    const invite = await createBetaInvite({
      email:     body.email || undefined,
      notes:     body.notes || undefined,
      createdBy: user.id,
    })
    auditInviteCreated(user.email!, invite.id, invite.email)
    return NextResponse.json({ invite })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
