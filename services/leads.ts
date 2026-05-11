import type { SupabaseClient } from "@supabase/supabase-js"
import type { Lead, LeadNote, LeadFormData, LeadStatus } from "@/types/lead"

function dbRowToLead(row: Record<string, unknown>): Lead {
  return {
    id:      row.id as string,
    userId:  row.user_id as string,
    name:    row.name as string,
    email:   (row.email as string | null) ?? null,
    phone:   (row.phone as string | null) ?? null,
    status:  row.status as LeadStatus,
    interestType:         (row.interest_type as "buy" | "rent" | null) ?? null,
    interestCommune:      (row.interest_commune as string | null) ?? null,
    budgetMin:            (row.budget_min as number | null) ?? null,
    budgetMax:            (row.budget_max as number | null) ?? null,
    currency:             (row.currency as "UF" | "CLP") ?? "UF",
    propertyTypeInterest: (row.property_type_interest as string | null) ?? null,
    source:               (row.source as string | null) ?? null,
    tags:                 (row.tags as string[]) ?? [],
    notes:                (row.notes as string) ?? "",
    lastContactAt:        (row.last_contact_at as string | null) ?? null,
    createdAt:            row.created_at as string,
    updatedAt:            row.updated_at as string,
  }
}

function dbRowToNote(row: Record<string, unknown>): LeadNote {
  return {
    id:        row.id as string,
    leadId:    row.lead_id as string,
    userId:    row.user_id as string,
    content:   row.content as string,
    createdAt: row.created_at as string,
  }
}

export async function getLeads(
  supabase: SupabaseClient,
  userId: string
): Promise<Lead[]> {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(`Error obteniendo leads: ${error.message}`)
  return (data ?? []).map(dbRowToLead)
}

export async function getLeadById(
  supabase: SupabaseClient,
  leadId: string,
  userId: string
): Promise<Lead | null> {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("id", leadId)
    .eq("user_id", userId)
    .single()

  if (error) return null
  return dbRowToLead(data)
}

export async function createLead(
  supabase: SupabaseClient,
  userId: string,
  form: LeadFormData
): Promise<Lead> {
  const { data, error } = await supabase
    .from("leads")
    .insert({
      user_id:               userId,
      name:                  form.name,
      email:                 form.email || null,
      phone:                 form.phone || null,
      status:                form.status,
      interest_type:         form.interestType || null,
      interest_commune:      form.interestCommune || null,
      budget_min:            form.budgetMin ? Number(form.budgetMin) : null,
      budget_max:            form.budgetMax ? Number(form.budgetMax) : null,
      currency:              form.currency,
      property_type_interest: form.propertyTypeInterest || null,
      source:                form.source || null,
      notes:                 form.notes,
    })
    .select()
    .single()

  if (error) throw new Error(`Error creando lead: ${error.message}`)
  return dbRowToLead(data)
}

export async function updateLead(
  supabase: SupabaseClient,
  leadId: string,
  userId: string,
  form: Partial<LeadFormData>
): Promise<Lead> {
  const updates: Record<string, unknown> = {}
  if (form.name !== undefined)                 updates.name = form.name
  if (form.email !== undefined)                updates.email = form.email || null
  if (form.phone !== undefined)                updates.phone = form.phone || null
  if (form.status !== undefined)               updates.status = form.status
  if (form.interestType !== undefined)         updates.interest_type = form.interestType || null
  if (form.interestCommune !== undefined)      updates.interest_commune = form.interestCommune || null
  if (form.budgetMin !== undefined)            updates.budget_min = form.budgetMin ? Number(form.budgetMin) : null
  if (form.budgetMax !== undefined)            updates.budget_max = form.budgetMax ? Number(form.budgetMax) : null
  if (form.currency !== undefined)             updates.currency = form.currency
  if (form.propertyTypeInterest !== undefined) updates.property_type_interest = form.propertyTypeInterest || null
  if (form.source !== undefined)               updates.source = form.source || null
  if (form.notes !== undefined)                updates.notes = form.notes

  const { data, error } = await supabase
    .from("leads")
    .update(updates)
    .eq("id", leadId)
    .eq("user_id", userId)
    .select()
    .single()

  if (error) throw new Error(`Error actualizando lead: ${error.message}`)
  return dbRowToLead(data)
}

export async function updateLeadStatus(
  supabase: SupabaseClient,
  leadId: string,
  userId: string,
  status: LeadStatus
): Promise<void> {
  const { error } = await supabase
    .from("leads")
    .update({ status, last_contact_at: new Date().toISOString() })
    .eq("id", leadId)
    .eq("user_id", userId)

  if (error) throw new Error(`Error actualizando estado: ${error.message}`)
}

export async function deleteLead(
  supabase: SupabaseClient,
  leadId: string,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("leads")
    .delete()
    .eq("id", leadId)
    .eq("user_id", userId)

  if (error) throw new Error(`Error eliminando lead: ${error.message}`)
}

export async function getLeadNotes(
  supabase: SupabaseClient,
  leadId: string,
  userId: string
): Promise<LeadNote[]> {
  const { data, error } = await supabase
    .from("lead_notes")
    .select("*")
    .eq("lead_id", leadId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(`Error obteniendo notas: ${error.message}`)
  return (data ?? []).map(dbRowToNote)
}

export async function addLeadNote(
  supabase: SupabaseClient,
  leadId: string,
  userId: string,
  content: string
): Promise<LeadNote> {
  const { data, error } = await supabase
    .from("lead_notes")
    .insert({ lead_id: leadId, user_id: userId, content })
    .select()
    .single()

  if (error) throw new Error(`Error agregando nota: ${error.message}`)

  // Also bump last_contact_at
  await supabase
    .from("leads")
    .update({ last_contact_at: new Date().toISOString() })
    .eq("id", leadId)
    .eq("user_id", userId)

  return dbRowToNote(data)
}
