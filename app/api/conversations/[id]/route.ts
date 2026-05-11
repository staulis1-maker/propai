import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getConversationById, updateConversationStatus } from "@/services/conversations"
import type { ConversationStatus } from "@/types/conversation"

const VALID_STATUSES: ConversationStatus[] = ["active", "pending_reply", "closed", "archived"]

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    const { id } = await params
    const conversation = await getConversationById(supabase, id, user.id)
    if (!conversation) return NextResponse.json({ error: "Conversación no encontrada" }, { status: 404 })

    return NextResponse.json({ conversation })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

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

    const { status } = body as { status: ConversationStatus }
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 422 })
    }

    const { id } = await params
    await updateConversationStatus(supabase, id, user.id, status)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
