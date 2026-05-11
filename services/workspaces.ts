import type { SupabaseClient } from "@supabase/supabase-js"
import type {
  Workspace, WorkspaceMember, WorkspaceInvite, WorkspaceRole, ActivityAction, Assignment,
} from "@/types/workspace"

// ─── Converters ───────────────────────────────────────────────

export function dbRowToWorkspace(row: Record<string, unknown>): Workspace {
  return {
    id:          row.id as string,
    name:        row.name as string,
    slug:        (row.slug as string) ?? null,
    ownerId:     row.owner_id as string,
    plan:        (row.plan as Workspace["plan"]) ?? "starter",
    avatarColor: (row.avatar_color as string) ?? "#c9a96e",
    createdAt:   row.created_at as string,
    updatedAt:   row.updated_at as string,
    currentUserRole: row.current_user_role as WorkspaceRole | undefined,
    memberCount:     row.member_count as number | undefined,
  }
}

export function dbRowToMember(row: Record<string, unknown>): WorkspaceMember {
  return {
    id:          row.id as string,
    workspaceId: row.workspace_id as string,
    userId:      row.user_id as string,
    role:        row.role as WorkspaceRole,
    status:      (row.status as WorkspaceMember["status"]) ?? "active",
    displayName: (row.display_name as string) ?? null,
    avatarUrl:   (row.avatar_url as string) ?? null,
    joinedAt:    row.joined_at as string,
    email:       (row.email as string) ?? undefined,
  }
}

export function dbRowToInvite(row: Record<string, unknown>): WorkspaceInvite {
  return {
    id:            row.id as string,
    workspaceId:   row.workspace_id as string,
    invitedBy:     row.invited_by as string,
    email:         row.email as string,
    role:          row.role as WorkspaceRole,
    token:         row.token as string,
    status:        row.status as WorkspaceInvite["status"],
    expiresAt:     row.expires_at as string,
    acceptedAt:    (row.accepted_at as string) ?? null,
    createdAt:     row.created_at as string,
    workspaceName: (row.workspace_name as string) ?? undefined,
    inviterName:   (row.inviter_name as string) ?? undefined,
  }
}

export function dbRowToAssignment(row: Record<string, unknown>): Assignment {
  return {
    id:           row.id as string,
    workspaceId:  row.workspace_id as string,
    assignedTo:   row.assigned_to as string,
    assignedBy:   row.assigned_by as string,
    entityType:   row.entity_type as Assignment["entityType"],
    entityId:     row.entity_id as string,
    note:         (row.note as string) ?? null,
    createdAt:    row.created_at as string,
    assigneeName:  (row.assignee_name as string) ?? undefined,
    assigneeEmail: (row.assignee_email as string) ?? undefined,
  }
}

// ─── Workspaces ───────────────────────────────────────────────

export async function getUserWorkspaces(
  supabase: SupabaseClient,
  userId: string
): Promise<Workspace[]> {
  // Get workspaces where user is owner OR member
  const { data, error } = await supabase
    .from("workspace_members")
    .select(`
      role,
      workspaces (*)
    `)
    .eq("user_id", userId)
    .eq("status", "active")

  if (error) throw new Error(`Error obteniendo workspaces: ${error.message}`)
  if (!data) return []

  return data
    .filter((row) => row.workspaces)
    .map((row) => {
      const ws = dbRowToWorkspace(row.workspaces as unknown as Record<string, unknown>)
      ws.currentUserRole = row.role as WorkspaceRole
      return ws
    })
}

export async function getWorkspaceById(
  supabase: SupabaseClient,
  workspaceId: string
): Promise<Workspace | null> {
  const { data, error } = await supabase
    .from("workspaces")
    .select("*")
    .eq("id", workspaceId)
    .single()

  if (error) return null
  return dbRowToWorkspace(data)
}

export async function createWorkspace(
  supabase: SupabaseClient,
  userId: string,
  name: string,
  avatarColor?: string
): Promise<Workspace> {
  const { data, error } = await supabase
    .from("workspaces")
    .insert({ name, owner_id: userId, avatar_color: avatarColor ?? "#c9a96e" })
    .select()
    .single()

  if (error) throw new Error(`Error creando workspace: ${error.message}`)

  // Insert owner membership
  await supabase.from("workspace_members").insert({
    workspace_id: data.id,
    user_id:      userId,
    role:         "owner",
    status:       "active",
  })

  const ws = dbRowToWorkspace(data)
  ws.currentUserRole = "owner"
  return ws
}

export async function updateWorkspace(
  supabase: SupabaseClient,
  workspaceId: string,
  updates: { name?: string; avatarColor?: string }
): Promise<void> {
  const payload: Record<string, unknown> = {}
  if (updates.name)        payload.name         = updates.name
  if (updates.avatarColor) payload.avatar_color = updates.avatarColor

  const { error } = await supabase
    .from("workspaces")
    .update(payload)
    .eq("id", workspaceId)

  if (error) throw new Error(`Error actualizando workspace: ${error.message}`)
}

export async function deleteWorkspace(
  supabase: SupabaseClient,
  workspaceId: string,
  ownerId: string
): Promise<void> {
  const { error } = await supabase
    .from("workspaces")
    .delete()
    .eq("id", workspaceId)
    .eq("owner_id", ownerId)

  if (error) throw new Error(`Error eliminando workspace: ${error.message}`)
}

// ─── Members ─────────────────────────────────────────────────

export async function getWorkspaceMembers(
  supabase: SupabaseClient,
  workspaceId: string
): Promise<WorkspaceMember[]> {
  const { data, error } = await supabase
    .from("workspace_members")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("status", "active")
    .order("joined_at", { ascending: true })

  if (error) throw new Error(`Error obteniendo miembros: ${error.message}`)
  return (data ?? []).map(dbRowToMember)
}

export async function getUserRole(
  supabase: SupabaseClient,
  workspaceId: string,
  userId: string
): Promise<WorkspaceRole | null> {
  const { data } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .eq("status", "active")
    .single()

  return data ? (data.role as WorkspaceRole) : null
}

export async function removeMember(
  supabase: SupabaseClient,
  workspaceId: string,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("workspace_members")
    .delete()
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)

  if (error) throw new Error(`Error eliminando miembro: ${error.message}`)
}

export async function updateMemberRole(
  supabase: SupabaseClient,
  workspaceId: string,
  userId: string,
  role: WorkspaceRole
): Promise<void> {
  const { error } = await supabase
    .from("workspace_members")
    .update({ role })
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)

  if (error) throw new Error(`Error actualizando rol: ${error.message}`)
}

// ─── Invites ─────────────────────────────────────────────────

export async function createInvite(
  supabase: SupabaseClient,
  workspaceId: string,
  invitedBy: string,
  email: string,
  role: WorkspaceRole
): Promise<WorkspaceInvite> {
  // Cancel any existing pending invite to same email
  await supabase
    .from("workspace_invites")
    .update({ status: "cancelled" })
    .eq("workspace_id", workspaceId)
    .eq("email", email)
    .eq("status", "pending")

  const { data, error } = await supabase
    .from("workspace_invites")
    .insert({ workspace_id: workspaceId, invited_by: invitedBy, email, role })
    .select()
    .single()

  if (error) throw new Error(`Error creando invitación: ${error.message}`)
  return dbRowToInvite(data)
}

export async function getPendingInvites(
  supabase: SupabaseClient,
  workspaceId: string
): Promise<WorkspaceInvite[]> {
  const { data, error } = await supabase
    .from("workspace_invites")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })

  if (error) throw new Error(`Error obteniendo invitaciones: ${error.message}`)
  return (data ?? []).map(dbRowToInvite)
}

export async function getInviteByToken(
  supabase: SupabaseClient,
  token: string
): Promise<WorkspaceInvite | null> {
  const { data, error } = await supabase
    .from("workspace_invites")
    .select(`*, workspaces(name)`)
    .eq("token", token)
    .single()

  if (error || !data) return null

  const invite = dbRowToInvite(data)
  invite.workspaceName = (data.workspaces as { name: string } | null)?.name ?? undefined
  return invite
}

export async function acceptInvite(
  supabase: SupabaseClient,
  token: string,
  userId: string
): Promise<{ workspaceId: string }> {
  const invite = await getInviteByToken(supabase, token)
  if (!invite) throw new Error("Invitación no encontrada")
  if (invite.status !== "pending") throw new Error("Invitación ya utilizada o expirada")
  if (new Date(invite.expiresAt) < new Date()) throw new Error("Invitación expirada")

  // Add member
  const { error: memberError } = await supabase
    .from("workspace_members")
    .upsert({
      workspace_id: invite.workspaceId,
      user_id:      userId,
      role:         invite.role,
      status:       "active",
    }, { onConflict: "workspace_id,user_id" })

  if (memberError) throw new Error(`Error uniéndose al workspace: ${memberError.message}`)

  // Mark invite accepted
  await supabase
    .from("workspace_invites")
    .update({ status: "accepted", accepted_at: new Date().toISOString() })
    .eq("id", invite.id)

  return { workspaceId: invite.workspaceId }
}

export async function cancelInvite(
  supabase: SupabaseClient,
  inviteId: string
): Promise<void> {
  const { error } = await supabase
    .from("workspace_invites")
    .update({ status: "cancelled" })
    .eq("id", inviteId)

  if (error) throw new Error(`Error cancelando invitación: ${error.message}`)
}

// ─── Assignments ─────────────────────────────────────────────

export async function getEntityAssignments(
  supabase: SupabaseClient,
  workspaceId: string,
  entityType: Assignment["entityType"],
  entityId: string
): Promise<Assignment[]> {
  const { data, error } = await supabase
    .from("assignments")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("entity_type", entityType)
    .eq("entity_id", entityId)

  if (error) return []
  return (data ?? []).map(dbRowToAssignment)
}

export async function createAssignment(
  supabase: SupabaseClient,
  workspaceId: string,
  assignedBy: string,
  assignedTo: string,
  entityType: Assignment["entityType"],
  entityId: string,
  note?: string
): Promise<void> {
  const { error } = await supabase
    .from("assignments")
    .upsert({
      workspace_id: workspaceId,
      assigned_by:  assignedBy,
      assigned_to:  assignedTo,
      entity_type:  entityType,
      entity_id:    entityId,
      note:         note ?? null,
    }, { onConflict: "workspace_id,entity_type,entity_id,assigned_to" })

  if (error) throw new Error(`Error creando asignación: ${error.message}`)
}
