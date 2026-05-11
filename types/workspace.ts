export type WorkspaceRole = "owner" | "admin" | "agent" | "assistant"
export type WorkspacePlan = "starter" | "pro" | "team"
export type MemberStatus  = "active" | "suspended"
export type InviteStatus  = "pending" | "accepted" | "expired" | "cancelled"
export type ActivityAction =
  | "created_lead"    | "updated_lead"    | "deleted_lead"
  | "created_listing" | "updated_listing"
  | "sent_message"    | "created_task"    | "completed_task"
  | "invited_member"  | "accepted_invite" | "removed_member"
  | "assigned_lead"   | "assigned_listing"

export const ROLE_LABELS: Record<WorkspaceRole, string> = {
  owner:     "Propietario",
  admin:     "Administrador",
  agent:     "Agente",
  assistant: "Asistente",
}

export const ROLE_COLORS: Record<WorkspaceRole, string> = {
  owner:     "#c9a96e",
  admin:     "#3b82f6",
  agent:     "#22c55e",
  assistant: "#6b7280",
}

export const ROLE_PERMISSIONS: Record<WorkspaceRole, {
  canManageMembers: boolean
  canInvite:        boolean
  canDeleteWorkspace: boolean
  canEditAny:       boolean
  canCreateContent: boolean
}> = {
  owner:     { canManageMembers: true,  canInvite: true,  canDeleteWorkspace: true,  canEditAny: true,  canCreateContent: true  },
  admin:     { canManageMembers: true,  canInvite: true,  canDeleteWorkspace: false, canEditAny: true,  canCreateContent: true  },
  agent:     { canManageMembers: false, canInvite: false, canDeleteWorkspace: false, canEditAny: false, canCreateContent: true  },
  assistant: { canManageMembers: false, canInvite: false, canDeleteWorkspace: false, canEditAny: false, canCreateContent: false },
}

export interface Workspace {
  id:          string
  name:        string
  slug:        string | null
  ownerId:     string
  plan:        WorkspacePlan
  avatarColor: string
  createdAt:   string
  updatedAt:   string
  // joined from workspace_members for current user
  currentUserRole?: WorkspaceRole
  memberCount?: number
}

export interface WorkspaceMember {
  id:          string
  workspaceId: string
  userId:      string
  role:        WorkspaceRole
  status:      MemberStatus
  displayName: string | null
  avatarUrl:   string | null
  joinedAt:    string
  // hydrated from auth.users
  email?:      string
}

export interface WorkspaceInvite {
  id:          string
  workspaceId: string
  invitedBy:   string
  email:       string
  role:        WorkspaceRole
  token:       string
  status:      InviteStatus
  expiresAt:   string
  acceptedAt:  string | null
  createdAt:   string
  // hydrated
  workspaceName?: string
  inviterName?:   string
}

export interface ActivityEvent {
  id:          string
  workspaceId: string | null
  userId:      string
  actorName:   string | null
  action:      ActivityAction
  entityType:  string | null
  entityId:    string | null
  entityLabel: string | null
  metadata:    Record<string, unknown>
  createdAt:   string
}

export interface Assignment {
  id:          string
  workspaceId: string
  assignedTo:  string
  assignedBy:  string
  entityType:  "lead" | "listing" | "task" | "conversation"
  entityId:    string
  note:        string | null
  createdAt:   string
  // hydrated
  assigneeName?:  string
  assigneeEmail?: string
}

export const ACTION_LABELS: Record<ActivityAction, string> = {
  created_lead:    "creó un lead",
  updated_lead:    "actualizó un lead",
  deleted_lead:    "eliminó un lead",
  created_listing: "generó una ficha",
  updated_listing: "editó una ficha",
  sent_message:    "envió un mensaje",
  created_task:    "creó una tarea",
  completed_task:  "completó una tarea",
  invited_member:  "invitó a un miembro",
  accepted_invite: "se unió al equipo",
  removed_member:  "eliminó un miembro",
  assigned_lead:   "asignó un lead",
  assigned_listing:"asignó una ficha",
}
