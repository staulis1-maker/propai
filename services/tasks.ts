import type { SupabaseClient } from "@supabase/supabase-js"
import type { Task, TaskFormData, TaskStatus } from "@/types/task"

function dbRowToTask(row: Record<string, unknown>): Task {
  return {
    id:          row.id as string,
    userId:      row.user_id as string,
    leadId:      (row.lead_id as string | null) ?? null,
    listingId:   (row.listing_id as string | null) ?? null,
    title:       row.title as string,
    description: (row.description as string) ?? "",
    type:        row.type as Task["type"],
    status:      row.status as TaskStatus,
    dueAt:       row.due_at as string,
    createdAt:   row.created_at as string,
    leadName:    (row.lead_name as string | undefined),
  }
}

export async function getTasks(
  supabase: SupabaseClient,
  userId: string,
  status?: TaskStatus
): Promise<Task[]> {
  let query = supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .order("due_at", { ascending: true })

  if (status) query = query.eq("status", status)

  const { data, error } = await query
  if (error) throw new Error(`Error obteniendo tareas: ${error.message}`)
  return (data ?? []).map(dbRowToTask)
}

export async function getUpcomingTasks(
  supabase: SupabaseClient,
  userId: string,
  limit = 5
): Promise<Task[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "pending")
    .gte("due_at", new Date().toISOString())
    .order("due_at", { ascending: true })
    .limit(limit)

  if (error) throw new Error(`Error obteniendo tareas próximas: ${error.message}`)
  return (data ?? []).map(dbRowToTask)
}

export async function getLeadTasks(
  supabase: SupabaseClient,
  leadId: string,
  userId: string
): Promise<Task[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("lead_id", leadId)
    .eq("user_id", userId)
    .order("due_at", { ascending: true })

  if (error) throw new Error(`Error obteniendo tareas del lead: ${error.message}`)
  return (data ?? []).map(dbRowToTask)
}

export async function createTask(
  supabase: SupabaseClient,
  userId: string,
  form: TaskFormData
): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id:     userId,
      lead_id:     form.leadId || null,
      listing_id:  form.listingId || null,
      title:       form.title,
      description: form.description,
      type:        form.type,
      due_at:      form.dueAt,
    })
    .select()
    .single()

  if (error) throw new Error(`Error creando tarea: ${error.message}`)
  return dbRowToTask(data)
}

export async function completeTask(
  supabase: SupabaseClient,
  taskId: string,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("tasks")
    .update({ status: "done" })
    .eq("id", taskId)
    .eq("user_id", userId)

  if (error) throw new Error(`Error completando tarea: ${error.message}`)
}

export async function updateTaskStatus(
  supabase: SupabaseClient,
  taskId: string,
  userId: string,
  status: TaskStatus
): Promise<void> {
  const { error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", taskId)
    .eq("user_id", userId)

  if (error) throw new Error(`Error actualizando tarea: ${error.message}`)
}

export async function deleteTask(
  supabase: SupabaseClient,
  taskId: string,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .eq("user_id", userId)

  if (error) throw new Error(`Error eliminando tarea: ${error.message}`)
}
