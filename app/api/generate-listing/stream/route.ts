import Anthropic from "@anthropic-ai/sdk"
import { createClient } from "@/lib/supabase/server"
import { propertyFormSchema } from "@/lib/validations/property"
import { generateListingPrompt } from "@/lib/prompts/generateListingPrompt"
import { saveToDatabase } from "@/services/listings"
import { checkGenerationLimit, recordGeneration } from "@/services/subscriptions"
import { logger } from "@/lib/logger"
import { config } from "@/lib/config"

export const maxDuration = 60
import type { GeneratedContent, StreamEvent } from "@/types/listing"

const anthropic = new Anthropic({ apiKey: config.anthropic.apiKey })

function encode(event: StreamEvent): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`)
}

export async function POST(request: Request) {
  try {
    // 1. Auth
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return new Response("Unauthorized", { status: 401 })

    // 2. Validate input
    let body: unknown
    try { body = await request.json() }
    catch { return new Response("Invalid JSON", { status: 400 }) }

    const validation = propertyFormSchema.safeParse(body)
    if (!validation.success) {
      return new Response(
        JSON.stringify({ error: "Datos inválidos", details: validation.error.flatten() }),
        { status: 422, headers: { "Content-Type": "application/json" } }
      )
    }

    // 3. Usage gate — server-side only, always validated before streaming
    if (config.supabase.isConfigured) {
      const { allowed, subscription, remaining } = await checkGenerationLimit(supabase, user.id)

      if (!allowed) {
        logger.warn("Generation blocked: limit exceeded", { userId: user.id, plan: subscription.plan })
        return Response.json(
          {
            error: "limit_exceeded",
            message: "Has alcanzado tu límite mensual de generaciones",
            subscription,
            remaining: 0,
          },
          { status: 429 }
        )
      }

      logger.info("Generation allowed", { userId: user.id, remaining })
    }

    const formData = validation.data
    const prompt = generateListingPrompt(formData)

    // 4. Streaming response
    const stream = new ReadableStream({
      async start(controller) {
        let fullText = ""
        let listingId: string | undefined

        try {
          const claudeStream = anthropic.messages.stream({
            model: "claude-sonnet-4-6",
            max_tokens: 2000,
            messages: [{ role: "user", content: prompt }],
          })

          for await (const event of claudeStream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              fullText += event.delta.text
              controller.enqueue(encode({ type: "chunk", text: event.delta.text }))
            }
          }

          // Parse & save
          const content = JSON.parse(fullText) as GeneratedContent
          const listing = await saveToDatabase(supabase, user.id, formData, content)
          listingId = listing.id

          // 5. Record usage (fire-and-forget, non-blocking)
          if (config.supabase.isConfigured) {
            recordGeneration(user.id, listingId).catch((err) => {
              logger.error("Failed to record generation", { userId: user.id, error: String(err) })
            })
          }

          controller.enqueue(encode({ type: "complete", listing }))
          logger.info("Generation completed", { userId: user.id, listingId })
        } catch (err) {
          const message = err instanceof Error ? err.message : "Error desconocido"
          logger.error("Stream generation failed", { userId: user.id, error: message })
          controller.enqueue(encode({ type: "error", message: "Error al generar la ficha" }))
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type":    "text/event-stream",
        "Cache-Control":   "no-cache, no-transform",
        "X-Accel-Buffering": "no",
        "Connection":      "keep-alive",
      },
    })
  } catch (err) {
    logger.error("Stream route unexpected error", { error: String(err) })
    return new Response("Internal Server Error", { status: 500 })
  }
}
