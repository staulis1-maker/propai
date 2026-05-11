import { NextResponse } from "next/server"
import Anthropic from "@anthropic-ai/sdk"
import { createClient } from "@/lib/supabase/server"
import { getLeadById } from "@/services/leads"
import { getLeadConversations } from "@/services/conversations"
import { generateFollowUpPrompt } from "@/lib/prompts/generateFollowUpPrompt"
import { config } from "@/lib/config"
import type { GenerateFollowUpRequest } from "@/types/automation"

const anthropic = new Anthropic({ apiKey: config.anthropic.apiKey })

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

    const req = body as Omit<GenerateFollowUpRequest, "leadId">

    const { id } = await params
    const [lead, conversations] = await Promise.all([
      getLeadById(supabase, id, user.id),
      getLeadConversations(supabase, id, user.id),
    ])

    if (!lead) return NextResponse.json({ error: "Lead no encontrado" }, { status: 404 })

    const prompt = generateFollowUpPrompt(lead, { ...req, leadId: id }, conversations)

    const response = await anthropic.messages.create({
      model:      "claude-sonnet-4-6",
      max_tokens: 300,
      messages:   [{ role: "user", content: prompt }],
    })

    const message = response.content[0].type === "text" ? response.content[0].text.trim() : ""
    const wordCount = message.split(/\s+/).length

    return NextResponse.json({
      message,
      type:      req.type,
      channel:   "whatsapp",
      wordCount,
    })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
