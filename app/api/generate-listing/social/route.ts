import Anthropic from "@anthropic-ai/sdk"
import { createClient } from "@/lib/supabase/server"
import { generateSocialPrompt } from "@/lib/prompts/generateSocialPrompt"
import { updateListingSocial } from "@/services/listings"
import { logger } from "@/lib/logger"

export const maxDuration = 30
import { config } from "@/lib/config"
import type { SocialContent } from "@/types/listing"
import type { PropertyFormData } from "@/types/property"

const anthropic = new Anthropic({ apiKey: config.anthropic.apiKey })

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })

    let body: { listingId: string } & { formData?: PropertyFormData; mainContent?: { title: string; description: string; highlights: string[] } }
    try { body = await request.json() }
    catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }) }

    const { listingId, formData, mainContent } = body
    if (!listingId || !formData || !mainContent) {
      return Response.json({ error: "Missing required fields" }, { status: 400 })
    }

    const prompt = generateSocialPrompt(formData, mainContent)

    const response = await anthropic.messages.create({
      model:      "claude-sonnet-4-6",
      max_tokens: 1800,
      messages:   [{ role: "user", content: prompt }],
    })

    const text = response.content[0].type === "text" ? response.content[0].text : ""
    const social = JSON.parse(text) as SocialContent

    // Persist in DB (fire-and-forget pattern, don't block response)
    if (config.supabase.isConfigured) {
      updateListingSocial(supabase, listingId, user.id, social).catch((err) => {
        logger.error("Failed to save social content", { listingId, error: String(err) })
      })
    }

    logger.info("Social content generated", { userId: user.id, listingId })
    return Response.json({ social })
  } catch (err) {
    logger.error("Social generation error", { error: String(err) })
    return Response.json({ error: "Error generando contenido social" }, { status: 500 })
  }
}
