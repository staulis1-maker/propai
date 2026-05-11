import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getMessages, addMessage, getConversationById } from "@/services/conversations"
import type { ConversationChannel } from "@/types/conversation"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    const { id } = await params
    const messages = await getMessages(supabase, id, user.id)
    return NextResponse.json({ messages })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(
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

    const { content, direction, channel, isAiGenerated } = body as {
      content:        string
      direction:      "inbound" | "outbound"
      channel?:       ConversationChannel
      isAiGenerated?: boolean
    }

    if (!content?.trim()) return NextResponse.json({ error: "Contenido requerido" }, { status: 422 })
    if (!["inbound", "outbound"].includes(direction)) {
      return NextResponse.json({ error: "direction inválida" }, { status: 422 })
    }

    const { id } = await params

    // Verify conversation belongs to user
    const conv = await getConversationById(supabase, id, user.id)
    if (!conv) return NextResponse.json({ error: "Conversación no encontrada" }, { status: 404 })

    const message = await addMessage(
      supabase, user.id, id,
      content.trim(),
      direction,
      channel ?? conv.channel,
      isAiGenerated ?? false
    )

    return NextResponse.json({ message }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
