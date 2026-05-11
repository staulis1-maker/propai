import { ROLE_PERMISSIONS, type WorkspaceRole } from "@/types/workspace"
import type { NextResponse } from "next/server"
import { forbidden } from "@/lib/errors"

type Permission = keyof (typeof ROLE_PERMISSIONS)[WorkspaceRole]

// ─── Core helpers ────────────────────────────────────────────────────────────

export function hasPermission(
  role: WorkspaceRole | null | undefined,
  permission: Permission,
): boolean {
  if (!role) return false
  return ROLE_PERMISSIONS[role][permission] === true
}

/**
 * Returns a 403 NextResponse if the role lacks the permission, undefined if OK.
 * Usage in API routes:
 *   const deny = checkPermission(role, "canCreateContent")
 *   if (deny) return deny
 */
export function checkPermission(
  role: WorkspaceRole | null | undefined,
  permission: Permission,
): NextResponse | undefined {
  return hasPermission(role, permission) ? undefined : forbidden()
}

// ─── Convenience predicates ───────────────────────────────────────────────────

export const canManageMembers    = (r: WorkspaceRole | null | undefined) => hasPermission(r, "canManageMembers")
export const canInvite           = (r: WorkspaceRole | null | undefined) => hasPermission(r, "canInvite")
export const canDeleteWorkspace  = (r: WorkspaceRole | null | undefined) => hasPermission(r, "canDeleteWorkspace")
export const canEditAny          = (r: WorkspaceRole | null | undefined) => hasPermission(r, "canEditAny")
export const canCreateContent    = (r: WorkspaceRole | null | undefined) => hasPermission(r, "canCreateContent")

// ─── Workspace member role lookup ─────────────────────────────────────────────

import type { SupabaseClient } from "@supabase/supabase-js"

export async function getWorkspaceRole(
  supabase: SupabaseClient,
  workspaceId: string,
  userId: string,
): Promise<WorkspaceRole | null> {
  const { data } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .eq("status", "active")
    .single()
  return (data?.role as WorkspaceRole) ?? null
}

/**
 * Full RBAC guard for workspace API routes.
 * Returns { role } on success, or a NextResponse error to return immediately.
 */
export async function requireWorkspacePermission(
  supabase: SupabaseClient,
  workspaceId: string,
  userId: string,
  permission: Permission,
): Promise<{ role: WorkspaceRole } | NextResponse> {
  const role = await getWorkspaceRole(supabase, workspaceId, userId)
  const deny = checkPermission(role, permission)
  if (deny) return deny
  return { role: role! }
}
