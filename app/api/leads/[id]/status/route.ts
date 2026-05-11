import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { updateLeadStatus } from "@/services/leads"
import type { LeadStatus } from "@/types/lead"

const VALID_STATUSES: LeadStatus[] = ["new", "contacted", "visiting", "negotiation", "closed"]

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    let body: unknown
    try { body = await request.json() }
    catch { return NextResponse.json({ error: "Body inválido" }, { status: 400 }) }

    const { status } = body as { status: LeadStatus }
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 422 })
    }

    const { id } = await params
    await updateLeadStatus(supabase, id, user.id, status)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
