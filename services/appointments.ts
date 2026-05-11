import type { SupabaseClient } from "@supabase/supabase-js"
import type { Appointment, AppointmentFormData, Reminder, Notification } from "@/types/calendar"

// ─── Converters ───────────────────────────────────────────────

export function dbRowToAppointment(row: Record<string, unknown>): Appointment {
  return {
    id:           row.id as string,
    userId:       row.user_id as string,
    workspaceId:  (row.workspace_id as string) ?? null,
    title:        row.title as string,
    type:         row.type as Appointment["type"],
    status:       row.status as Appointment["status"],
    leadId:       (row.lead_id as string) ?? null,
    listingId:    (row.listing_id as string) ?? null,
    assignedTo:   (row.assigned_to as string) ?? null,
    startAt:      row.start_at as string,
    endAt:        row.end_at as string,
    durationMin:  (row.duration_min as number) ?? 60,
    allDay:       (row.all_day as boolean) ?? false,
    location:     (row.location as string) ?? null,
    notes:        (row.notes as string) ?? null,
    color:        (row.color as string) ?? null,
    isPrivate:    (row.is_private as boolean) ?? false,
    createdAt:    row.created_at as string,
    updatedAt:    row.updated_at as string,
    leadName:     (row.lead_name as string) ?? undefined,
    listingTitle: (row.listing_title as string) ?? undefined,
  }
}

export function dbRowToReminder(row: Record<string, unknown>): Reminder {
  return {
    id:            row.id as string,
    userId:        row.user_id as string,
    appointmentId: (row.appointment_id as string) ?? null,
    leadId:        (row.lead_id as string) ?? null,
    type:          row.type as Reminder["type"],
    title:         row.title as string,
    body:          (row.body as string) ?? null,
    fireAt:        row.fire_at as string,
    status:        row.status as Reminder["status"],
    channel:       row.channel as Reminder["channel"],
    minutesBefore: (row.minutes_before as number) ?? null,
    sentAt:        (row.sent_at as string) ?? null,
    dismissedAt:   (row.dismissed_at as string) ?? null,
    createdAt:     row.created_at as string,
  }
}

export function dbRowToNotification(row: Record<string, unknown>): Notification {
  return {
    id:         row.id as string,
    userId:     row.user_id as string,
    reminderId: (row.reminder_id as string) ?? null,
    type:       row.type as string,
    title:      row.title as string,
    body:       (row.body as string) ?? null,
    actionUrl:  (row.action_url as string) ?? null,
    icon:       (row.icon as string) ?? null,
    read:       (row.read as boolean) ?? false,
    readAt:     (row.read_at as string) ?? null,
    createdAt:  row.created_at as string,
  }
}

// ─── Appointments ─────────────────────────────────────────────

export async function getAppointments(
  supabase: SupabaseClient,
  userId: string,
  opts?: {
    from?: string   // ISO date
    to?:   string   // ISO date
    limit?: number
  }
): Promise<Appointment[]> {
  let q = supabase
    .from("appointments")
    .select("*")
    .eq("user_id", userId)
    .neq("status", "cancelled")
    .order("start_at", { ascending: true })

  if (opts?.from) q = q.gte("start_at", opts.from)
  if (opts?.to)   q = q.lte("start_at", opts.to)
  if (opts?.limit) q = q.limit(opts.limit)

  const { data, error } = await q
  if (error) throw new Error(`Error obteniendo citas: ${error.message}`)
  return (data ?? []).map(dbRowToAppointment)
}

export async function getTodayAppointments(
  supabase: SupabaseClient,
  userId: string
): Promise<Appointment[]> {
  const today = new Date()
  const from  = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString()
  const to    = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString()
  return getAppointments(supabase, userId, { from, to })
}

export async function getUpcomingAppointments(
  supabase: SupabaseClient,
  userId: string,
  limit = 5
): Promise<Appointment[]> {
  const now = new Date().toISOString()
  return getAppointments(supabase, userId, { from: now, limit })
}

export async function getAppointmentById(
  supabase: SupabaseClient,
  id: string
): Promise<Appointment | null> {
  const { data } = await supabase
    .from("appointments")
    .select("*")
    .eq("id", id)
    .single()

  return data ? dbRowToAppointment(data) : null
}

export async function createAppointment(
  supabase: SupabaseClient,
  userId: string,
  form: AppointmentFormData
): Promise<Appointment> {
  const start  = new Date(form.startAt)
  const end    = new Date(form.endAt)
  const durMin = Math.round((end.getTime() - start.getTime()) / 60000)

  const { data, error } = await supabase
    .from("appointments")
    .insert({
      user_id:      userId,
      title:        form.title,
      type:         form.type,
      status:       form.status ?? "scheduled",
      lead_id:      form.leadId ?? null,
      listing_id:   form.listingId ?? null,
      start_at:     form.startAt,
      end_at:       form.endAt,
      duration_min: durMin,
      all_day:      form.allDay ?? false,
      location:     form.location || null,
      notes:        form.notes || null,
    })
    .select()
    .single()

  if (error) throw new Error(`Error creando cita: ${error.message}`)
  return dbRowToAppointment(data)
}

export async function updateAppointment(
  supabase: SupabaseClient,
  id: string,
  userId: string,
  updates: Partial<AppointmentFormData> & { status?: Appointment["status"] }
): Promise<void> {
  const payload: Record<string, unknown> = {}
  if (updates.title !== undefined)    payload.title        = updates.title
  if (updates.type !== undefined)     payload.type         = updates.type
  if (updates.status !== undefined)   payload.status       = updates.status
  if (updates.startAt !== undefined)  payload.start_at     = updates.startAt
  if (updates.endAt !== undefined)    payload.end_at       = updates.endAt
  if (updates.location !== undefined) payload.location     = updates.location
  if (updates.notes !== undefined)    payload.notes        = updates.notes
  if (updates.leadId !== undefined)   payload.lead_id      = updates.leadId
  if (updates.listingId !== undefined) payload.listing_id  = updates.listingId

  if (updates.startAt && updates.endAt) {
    const start = new Date(updates.startAt)
    const end   = new Date(updates.endAt)
    payload.duration_min = Math.round((end.getTime() - start.getTime()) / 60000)
  }

  const { error } = await supabase
    .from("appointments")
    .update(payload)
    .eq("id", id)
    .eq("user_id", userId)

  if (error) throw new Error(`Error actualizando cita: ${error.message}`)
}

export async function rescheduleAppointment(
  supabase: SupabaseClient,
  id: string,
  userId: string,
  startAt: string,
  endAt: string
): Promise<void> {
  const durMin = Math.round(
    (new Date(endAt).getTime() - new Date(startAt).getTime()) / 60000
  )
  const { error } = await supabase
    .from("appointments")
    .update({ start_at: startAt, end_at: endAt, duration_min: durMin, status: "rescheduled" })
    .eq("id", id)
    .eq("user_id", userId)

  if (error) throw new Error(`Error reagendando: ${error.message}`)
}

export async function deleteAppointment(
  supabase: SupabaseClient,
  id: string,
  userId: string
): Promise<void> {
  await supabase.from("appointments").delete().eq("id", id).eq("user_id", userId)
}

export async function getLeadAppointments(
  supabase: SupabaseClient,
  leadId: string,
  limit = 10
): Promise<Appointment[]> {
  const { data } = await supabase
    .from("appointments")
    .select("*")
    .eq("lead_id", leadId)
    .order("start_at", { ascending: false })
    .limit(limit)

  return (data ?? []).map(dbRowToAppointment)
}

// ─── Reminders ────────────────────────────────────────────────

export async function getPendingReminders(
  supabase: SupabaseClient,
  userId: string,
  limit = 20
): Promise<Reminder[]> {
  const { data } = await supabase
    .from("reminders")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "pending")
    .lte("fire_at", new Date().toISOString())
    .order("fire_at", { ascending: true })
    .limit(limit)

  return (data ?? []).map(dbRowToReminder)
}

export async function dismissReminder(
  supabase: SupabaseClient,
  id: string,
  userId: string
): Promise<void> {
  await supabase
    .from("reminders")
    .update({ status: "dismissed", dismissed_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId)
}

// ─── Notifications ────────────────────────────────────────────

export async function getUnreadNotifications(
  supabase: SupabaseClient,
  userId: string,
  limit = 20
): Promise<Notification[]> {
  const { data } = await supabase
    .from("notification_queue")
    .select("*")
    .eq("user_id", userId)
    .eq("read", false)
    .order("created_at", { ascending: false })
    .limit(limit)

  return (data ?? []).map(dbRowToNotification)
}

export async function markNotificationRead(
  supabase: SupabaseClient,
  id: string,
  userId: string
): Promise<void> {
  await supabase
    .from("notification_queue")
    .update({ read: true, read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId)
}

export async function markAllNotificationsRead(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  await supabase
    .from("notification_queue")
    .update({ read: true, read_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("read", false)
}

export async function createNotification(
  supabase: SupabaseClient,
  userId: string,
  opts: { type: string; title: string; body?: string; actionUrl?: string; icon?: string }
): Promise<void> {
  await supabase.from("notification_queue").insert({
    user_id:    userId,
    type:       opts.type,
    title:      opts.title,
    body:       opts.body ?? null,
    action_url: opts.actionUrl ?? null,
    icon:       opts.icon ?? null,
  })
}

export async function getUnreadCount(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  const { count } = await supabase
    .from("notification_queue")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("read", false)

  return count ?? 0
}
