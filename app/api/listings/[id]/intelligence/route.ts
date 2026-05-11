import { NextResponse } from "next/server"
import Anthropic from "@anthropic-ai/sdk"
import { createClient } from "@/lib/supabase/server"
import { getListingIntelligence, saveListingIntelligence } from "@/services/intelligence"
import { getMarketContext } from "@/lib/intelligence/marketContext"
import { generateIntelligencePrompt } from "@/lib/prompts/generateIntelligencePrompt"
import { config } from "@/lib/config"
import type { PropertyIntelligence } from "@/types/intelligence"
import type { Listing } from "@/types/listing"
import { dbRowToListing } from "@/services/listings"

const anthropic = new Anthropic({ apiKey: config.anthropic.apiKey })

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    const { id } = await params
    const intelligence = await getListingIntelligence(supabase, id, user.id)
    return NextResponse.json({ intelligence })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    const { id } = await params

    // Fetch listing
    const { data, error } = await supabase
      .from("generated_listings")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (error || !data) return NextResponse.json({ error: "Listing no encontrado" }, { status: 404 })

    const listing: Listing = dbRowToListing(data)
    const market = getMarketContext(listing.commune)
    const prompt = generateIntelligencePrompt(listing, market)

    const response = await anthropic.messages.create({
      model:      "claude-sonnet-4-6",
      max_tokens: 1200,
      messages:   [{ role: "user", content: prompt }],
    })

    const rawText = response.content[0].type === "text" ? response.content[0].text.trim() : "{}"

    let parsed: Omit<PropertyIntelligence, "generatedAt">
    try {
      // Strip any markdown code fences
      const cleaned = rawText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "")
      parsed = JSON.parse(cleaned)
    } catch {
      return NextResponse.json({ error: "Error parseando respuesta de Alma" }, { status: 500 })
    }

    const intelligence: PropertyIntelligence = {
      ...parsed,
      generatedAt: new Date().toISOString(),
    }

    // Fire-and-forget save
    saveListingIntelligence(supabase, id, user.id, intelligence).catch(console.error)

    return NextResponse.json({ intelligence })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
