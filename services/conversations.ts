import type { SupabaseClient } from "@supabase/supabase-js"
import type { Conversation, ConversationChannel, ConversationStatus, Message } from "@/types/conversation"

function dbRowToConversation(row: Record<string, unknown>): Conversation {
  return {
    id:            row.id as string,
    userId:        row.user_id as string,
    leadId:        row.lead_id as string,
    channel:       row.channel as ConversationChannel,
    status:        row.status as ConversationStatus,
    subject:       (row.subject as string | null) ?? null,
    lastMessageAt: (row.last_message_at as string | null) ?? null,
    messageCount:  (row.message_count as number) ?? 0,
    createdAt:     row.created_at as string,
    updatedAt:     row.updated_at as string,
    // Joined columns
    leadName:  row.lead_name  as string | undefined,
    leadPhone: row.lead_phone as string | undefined,
    leadEmail: row.lead_email as string | undefined,
  }
}

function dbRowToMessage(row: Record<string, unknown>): Message {
  return {
    id:             row.id as string,
    conversationId: row.conversation_id as string,
    userId:         row.user_id as string,
    direction:      row.direction as Message["direction"],
    content:        row.content as string,
    channel:        row.channel as Message["channel"],
    status:         row.status as Message["status"],
    externalId:     (row.external_id as string | null) ?? null,
    isAiGenerated:  (row.is_ai_generated as boolean) ?? false,
    createdAt:      row.created_at as string,
  }
}

// ── Conversations ───────────────────────────────────────────────

export async function getConversations(
  supabase: SupabaseClient,
  userId: string,
  status?: ConversationStatus
): Promise<Conversation[]> {
  let query = supabase
    .from("conversations")
    .select(`
      *,
      leads!inner(name, phone, email)
    `)
    .eq("user_id", userId)
    .order("last_message_at", { ascending: false, nullsFirst: false })

  if (status) query = query.eq("status", status)

  const { data, error } = await query
  if (error) throw new Error(`Error obteniendo conversaciones: ${error.message}`)

  return (data ?? []).map((row) => {
    const lead = row.leads as Record<string, unknown>
    return dbRowToConversation({
      ...row,
      lead_name:  lead?.name,
      lead_phone: lead?.phone,
      lead_email: lead?.email,
    })
  })
}

export async function getConversationById(
  supabase: SupabaseClient,
  convId: string,
  userId: string
): Promise<Conversation | null> {
  const { data, error } = await supabase
    .from("conversations")
    .select(`*, leads!inner(name, phone, email)`)
    .eq("id", convId)
    .eq("user_id", userId)
    .single()

  if (error) return null

  const lead = data.leads as Record<string, unknown>
  return dbRowToConversation({
    ...data,
    lead_name:  lead?.name,
    lead_phone: lead?.phone,
    lead_email: lead?.email,
  })
}

export async function getLeadConversations(
  supabase: SupabaseClient,
  leadId: string,
  userId: string
): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("lead_id", leadId)
    .eq("user_id", userId)
    .order("last_message_at", { ascending: false })

  if (error) throw new Error(`Error obteniendo conversaciones: ${error.message}`)
  return (data ?? []).map(dbRowToConversation)
}

export async function createConversation(
  supabase: SupabaseClient,
  userId: string,
  leadId: string,
  channel: ConversationChannel,
  subject?: string
): Promise<Conversation> {
  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_id: userId, lead_id: leadId, channel, subject: subject ?? null })
    .select()
    .single()

  if (error) throw new Error(`Error creando conversación: ${error.message}`)
  return dbRowToConversation(data)
}

export async function updateConversationStatus(
  supabase: SupabaseClient,
  convId: string,
  userId: string,
  status: ConversationStatus
): Promise<void> {
  const { error } = await supabase
    .from("conversations")
    .update({ status })
    .eq("id", convId)
    .eq("user_id", userId)

  if (error) throw new Error(`Error actualizando estado: ${error.message}`)
}

export async function getPendingConversationsCount(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("conversations")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "pending_reply")

  if (error) return 0
  return count ?? 0
}

// ── Messages ────────────────────────────────────────────────────

export async function getMessages(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string
): Promise<Message[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true })

  if (error) throw new Error(`Error obteniendo mensajes: ${error.message}`)
  return (data ?? []).map(dbRowToMessage)
}

export async function addMessage(
  supabase: SupabaseClient,
  userId: string,
  conversationId: string,
  content: string,
  direction: Message["direction"],
  channel: ConversationChannel,
  isAiGenerated = false
): Promise<Message> {
  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      user_id:         userId,
      direction,
      content,
      channel,
      is_ai_generated: isAiGenerated,
    })
    .select()
    .single()

  if (error) throw new Error(`Error enviando mensaje: ${error.message}`)

  // If outbound, mark conversation as active
  if (direction === "outbound") {
    await supabase
      .from("conversations")
      .update({ status: "active" })
      .eq("id", conversationId)
      .eq("user_id", userId)
  }

  return dbRowToMessage(data)
}
