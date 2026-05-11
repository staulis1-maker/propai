import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getConversations, createConversation } from "@/services/conversations"
import type { ConversationChannel } from "@/types/conversation"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status") as Parameters<typeof getConversations>[2]

    const conversations = await getConversations(supabase, user.id, status ?? undefined)
    return NextResponse.json({ conversations })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    let body: unknown
    try { body = await request.json() }
    catch { return NextResponse.json({ error: "Body inválido" }, { status: 400 }) }

    const { leadId, channel, subject } = body as {
      leadId: string
      channel: ConversationChannel
      subject?: string
    }

    if (!leadId) return NextResponse.json({ error: "leadId requerido" }, { status: 422 })

    const conversation = await createConversation(
      supabase, user.id, leadId, channel ?? "whatsapp", subject
    )
    return NextResponse.json({ conversation }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
