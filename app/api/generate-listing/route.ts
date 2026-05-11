import Anthropic from "@anthropic-ai/sdk"
import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { propertyFormSchema } from "@/lib/validations/property"
import { generateListingPrompt } from "@/lib/prompts/generateListingPrompt"
import { saveToDatabase } from "@/services/listings"
import { checkGenerationLimit, recordGeneration } from "@/services/subscriptions"
import { logger } from "@/lib/logger"
import { config } from "@/lib/config"
import type { GeneratedContent } from "@/types/listing"

// AI generation can take up to 45 seconds — extend Vercel function timeout
export const maxDuration = 60

const anthropic = new Anthropic({ apiKey: config.anthropic.apiKey })

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    let body: unknown
    try { body = await request.json() }
    catch { return NextResponse.json({ error: "Body inválido" }, { status: 400 }) }

    const validation = propertyFormSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 422 }
      )
    }

    // Usage gate
    if (config.supabase.isConfigured) {
      const { allowed, subscription } = await checkGenerationLimit(supabase, user.id)
      if (!allowed) {
        return NextResponse.json(
          { error: "limit_exceeded", message: "Has alcanzado tu límite mensual", subscription },
          { status: 429 }
        )
      }
    }

    const prompt = generateListingPrompt(validation.data)
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    })

    const block = message.content.find((b) => b.type === "text")
    if (!block || block.type !== "text") throw new Error("No text content")

    const content = JSON.parse(block.text) as GeneratedContent
    const listing = await saveToDatabase(supabase, user.id, validation.data, content)

    if (config.supabase.isConfigured) {
      recordGeneration(user.id, listing.id).catch((err) =>
        logger.error("Failed to record generation", { userId: user.id, error: String(err) })
      )
    }

    return NextResponse.json({ listing }, { status: 201 })
  } catch (error) {
    logger.error("[/api/generate-listing]", { error: String(error) })
    return NextResponse.json({ error: "Error al generar la ficha" }, { status: 500 })
  }
}
