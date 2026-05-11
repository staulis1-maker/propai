import type { SupabaseClient } from "@supabase/supabase-js"
import type { ActivityEvent, ActivityAction } from "@/types/workspace"

export function dbRowToActivity(row: Record<string, unknown>): ActivityEvent {
  return {
    id:          row.id as string,
    workspaceId: (row.workspace_id as string) ?? null,
    userId:      row.user_id as string,
    actorName:   (row.actor_name as string) ?? null,
    action:      row.action as ActivityAction,
    entityType:  (row.entity_type as string) ?? null,
    entityId:    (row.entity_id as string) ?? null,
    entityLabel: (row.entity_label as string) ?? null,
    metadata:    (row.metadata as Record<string, unknown>) ?? {},
    createdAt:   row.created_at as string,
  }
}

export async function logActivity(
  supabase: SupabaseClient,
  params: {
    workspaceId?: string | null
    userId:       string
    actorName?:   string
    action:       ActivityAction
    entityType?:  string
    entityId?:    string
    entityLabel?: string
    metadata?:    Record<string, unknown>
  }
): Promise<void> {
  // Fire-and-forget — don't block the caller
  supabase.from("activity_logs").insert({
    workspace_id: params.workspaceId ?? null,
    user_id:      params.userId,
    actor_name:   params.actorName ?? null,
    action:       params.action,
    entity_type:  params.entityType ?? null,
    entity_id:    params.entityId ?? null,
    entity_label: params.entityLabel ?? null,
    metadata:     params.metadata ?? {},
  }).then(() => { /* intentional fire-and-forget */ })
}

export async function getWorkspaceActivity(
  supabase: SupabaseClient,
  workspaceId: string,
  limit = 30
): Promise<ActivityEvent[]> {
  const { data, error } = await supabase
    .from("activity_logs")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) return []
  return (data ?? []).map(dbRowToActivity)
}

export async function getUserRecentActivity(
  supabase: SupabaseClient,
  userId: string,
  limit = 20
): Promise<ActivityEvent[]> {
  const { data, error } = await supabase
    .from("activity_logs")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) return []
  return (data ?? []).map(dbRowToActivity)
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const min  = Math.floor(diff / 60000)
  if (min < 1)   return "ahora"
  if (min < 60)  return `hace ${min}m`
  const hrs = Math.floor(min / 60)
  if (hrs < 24)  return `hace ${hrs}h`
  const days = Math.floor(hrs / 24)
  if (days < 7)  return `hace ${days}d`
  return new Date(iso).toLocaleDateString("es-CL", { day: "numeric", month: "short" })
}
