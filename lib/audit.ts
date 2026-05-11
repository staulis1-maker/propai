/**
 * Admin audit log — separate from workspace activity_logs.
 * Tracks sensitive platform-level actions: suspensions, plan changes, invites.
 * Uses the service-role client so it bypasses RLS and always writes.
 */

import { createAdminClient } from "@/lib/supabase/admin"

export type AdminAuditAction =
  | "user.suspended"
  | "user.unsuspended"
  | "user.plan_changed"
  | "user.usage_reset"
  | "invite.created"
  | "invite.cancelled"
  | "feedback.status_changed"
  | "beta.user_created"
  | "admin.accessed_panel"

export interface AuditLogParams {
  adminEmail:  string
  action:      AdminAuditAction
  targetId?:   string          // user id, invite id, etc.
  targetLabel?: string         // human-readable: email, name, etc.
  metadata?:   Record<string, unknown>
}

export async function logAdminAction(params: AuditLogParams): Promise<void> {
  try {
    const admin = createAdminClient()
    await admin.from("admin_audit_logs").insert({
      admin_email:  params.adminEmail,
      action:       params.action,
      target_id:    params.targetId    ?? null,
      target_label: params.targetLabel ?? null,
      metadata:     params.metadata    ?? {},
    })
  } catch (err) {
    // Audit failures must never crash the primary action — log and continue
    console.error("[Audit] Failed to write admin action log:", err)
  }
}

// ─── Convenience wrappers ─────────────────────────────────────────────────────

export const auditUserSuspended = (adminEmail: string, userId: string, userEmail: string) =>
  logAdminAction({ adminEmail, action: "user.suspended", targetId: userId, targetLabel: userEmail })

export const auditUserUnsuspended = (adminEmail: string, userId: string, userEmail: string) =>
  logAdminAction({ adminEmail, action: "user.unsuspended", targetId: userId, targetLabel: userEmail })

export const auditPlanChanged = (
  adminEmail: string,
  userId: string,
  userEmail: string,
  newPlan: string,
) =>
  logAdminAction({
    adminEmail,
    action:      "user.plan_changed",
    targetId:    userId,
    targetLabel: userEmail,
    metadata:    { newPlan },
  })

export const auditUsageReset = (adminEmail: string, userId: string, userEmail: string) =>
  logAdminAction({ adminEmail, action: "user.usage_reset", targetId: userId, targetLabel: userEmail })

export const auditInviteCreated = (adminEmail: string, inviteId: string, inviteEmail: string | null) =>
  logAdminAction({ adminEmail, action: "invite.created", targetId: inviteId, targetLabel: inviteEmail ?? undefined })

export const auditInviteCancelled = (adminEmail: string, inviteId: string) =>
  logAdminAction({ adminEmail, action: "invite.cancelled", targetId: inviteId })
