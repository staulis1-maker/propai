import type { SupabaseClient } from "@supabase/supabase-js"
import type { PropertyFormData } from "@/types/property"
import type { GeneratedContent, Listing, SocialContent } from "@/types/listing"

// Convierte snake_case de Supabase → camelCase de la app
export function dbRowToListing(row: Record<string, unknown>): Listing {
  return {
    id:               row.id as string,
    userId:           row.user_id as string,
    propertyType:     row.property_type as string,
    operation:        row.operation as string,
    commune:          row.commune as string,
    address:          row.address as string,
    price:            row.price as number,
    currency:         row.currency as string,
    squareMeters:     row.square_meters as number,
    bedrooms:         row.bedrooms as number,
    bathrooms:        row.bathrooms as number,
    parking:          row.parking as number,
    amenities:        (row.amenities as string[]) ?? [],
    basicDescription: (row.basic_description as string) ?? "",
    generatedTitle:       row.generated_title as string,
    generatedDescription: row.generated_description as string,
    generatedShortDesc:   row.generated_short_desc as string,
    generatedPortalCopy:  (row.generated_portal_copy as string) ?? "",
    generatedSocialCopy:  (row.generated_social_copy as string) ?? "",
    generatedHighlights:  (row.generated_highlights as string[]) ?? [],
    generatedIdealFor:    (row.generated_ideal_for as string) ?? "",
    generatedCta:         (row.generated_cta as string) ?? "",
    generatedSocial:      (row.generated_social as SocialContent | null) ?? null,
    propertyIntelligence: (row.property_intelligence as import("@/types/intelligence").PropertyIntelligence | null) ?? null,
    createdAt:            row.created_at as string,
  }
}

export async function saveToDatabase(
  supabase: SupabaseClient,
  userId: string,
  form: PropertyFormData,
  content: GeneratedContent
): Promise<Listing> {
  const { data, error } = await supabase
    .from("generated_listings")
    .insert({
      user_id: userId,
      property_type: form.type,
      operation: form.operation,
      commune: form.commune,
      address: form.address,
      price: form.price,
      currency: form.currency,
      square_meters: form.squareMeters,
      bedrooms: form.bedrooms,
      bathrooms: form.bathrooms,
      parking: form.parkingSpots,
      amenities: form.amenities,
      basic_description: form.basicDescription,
      generated_title: content.title,
      generated_description: content.description,
      generated_short_desc: content.shortDescription,
      generated_portal_copy: content.portalCopy,
      generated_social_copy: content.socialCopy,
      generated_highlights: content.highlights,
      generated_ideal_for: content.idealFor,
      generated_cta: content.callToAction,
    })
    .select()
    .single()

  if (error) throw new Error(`Error guardando en DB: ${error.message}`)
  return dbRowToListing(data)
}

export async function getUserListings(
  supabase: SupabaseClient,
  userId: string,
  limit = 50
): Promise<Listing[]> {
  const { data, error } = await supabase
    .from("generated_listings")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) throw new Error(`Error obteniendo historial: ${error.message}`)
  return (data ?? []).map(dbRowToListing)
}

export async function updateListingSocial(
  supabase: SupabaseClient,
  listingId: string,
  userId: string,
  social: SocialContent
): Promise<void> {
  const { error } = await supabase
    .from("generated_listings")
    .update({ generated_social: social })
    .eq("id", listingId)
    .eq("user_id", userId)  // RLS double-check

  if (error) throw new Error(`Error actualizando social content: ${error.message}`)
}

export async function getUserListingsCount(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("generated_listings")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)

  if (error) return 0
  return count ?? 0
}
