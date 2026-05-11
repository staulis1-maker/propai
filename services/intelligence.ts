import type { SupabaseClient } from "@supabase/supabase-js"
import type { PropertyIntelligence } from "@/types/intelligence"

export async function getListingIntelligence(
  supabase: SupabaseClient,
  listingId: string,
  userId: string
): Promise<PropertyIntelligence | null> {
  const { data, error } = await supabase
    .from("generated_listings")
    .select("property_intelligence")
    .eq("id", listingId)
    .eq("user_id", userId)
    .single()

  if (error || !data?.property_intelligence) return null
  return data.property_intelligence as PropertyIntelligence
}

export async function saveListingIntelligence(
  supabase: SupabaseClient,
  listingId: string,
  userId: string,
  intelligence: PropertyIntelligence
): Promise<void> {
  const { error } = await supabase
    .from("generated_listings")
    .update({ property_intelligence: intelligence })
    .eq("id", listingId)
    .eq("user_id", userId)

  if (error) throw new Error(`Error guardando inteligencia: ${error.message}`)
}
