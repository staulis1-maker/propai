// Admin service — uses service role client (bypasses RLS).
// Never import in client components. Server/API only.

import { createAdminClient } from "@/lib/supabase/admin"
import type {
  AdminUser, PlatformStats, BetaInvite, WaitlistEntry, FeedbackEntry,
} from "@/types/admin"

// ─── Converters ───────────────────────────────────────────────

function rowToBetaInvite(row: Record<string, unknown>): BetaInvite {
  return {
    id:           row.id as string,
    token:        row.token as string,
    email:        (row.email as string) ?? null,
    notes:        (row.notes as string) ?? null,
    status:       row.status as BetaInvite["status"],
    createdBy:    (row.created_by as string) ?? null,
    createdAt:    row.created_at as string,
    expiresAt:    row.expires_at as string,
    usedAt:       (row.used_at as string) ?? null,
    usedByUserId: (row.used_by_user_id as string) ?? null,
  }
}

function rowToWaitlistEntry(row: Record<string, unknown>): WaitlistEntry {
  return {
    id:         row.id as string,
    email:      row.email as string,
    name:       (row.name as string) ?? null,
    company:    (row.company as string) ?? null,
    reason:     (row.reason as string) ?? null,
    status:     row.status as WaitlistEntry["status"],
    priority:   (row.priority as number) ?? 0,
    createdAt:  row.created_at as string,
    reviewedAt: (row.reviewed_at as string) ?? null,
  }
}

function rowToFeedback(row: Record<string, unknown>): FeedbackEntry {
  return {
    id:        row.id as string,
    userId:    (row.user_id as string) ?? null,
    userEmail: (row.user_email as string) ?? null,
    type:      row.type as FeedbackEntry["type"],
    rating:    (row.rating as number) ?? null,
    message:   row.message as string,
    page:      (row.page as string) ?? null,
    status:    row.status as FeedbackEntry["status"],
    createdAt: row.created_at as string,
  }
}

// ─── Platform Stats ───────────────────────────────────────────

export async function getPlatformStats(): Promise<PlatformStats> {
  const admin = createAdminClient()

  const [
    usersRes,
    workspacesRes,
    generationsRes,
    subsRes,
    feedbackRes,
    waitlistRes,
  ] = await Promise.all([
    admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    admin.from("workspaces").select("id", { count: "exact", head: true }),
    admin.from("generated_listings").select("id", { count: "exact", head: true }),
    admin.from("user_subscriptions").select("plan"),
    admin.from("feedback").select("id", { count: "exact", head: true }).eq("status", "new"),
    admin.from("waitlist").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ])

  const users     = usersRes.data?.users ?? []
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 3600000).toISOString()
  const newUsers  = users.filter((u) => u.created_at > sevenDaysAgo).length

  const subs      = (subsRes.data ?? []) as { plan: string }[]
  const proCount  = subs.filter((s) => s.plan === "pro").length

  const todayStr  = new Date().toISOString().split("T")[0]
  const todayGen  = await admin
    .from("generated_listings")
    .select("id", { count: "exact", head: true })
    .gte("created_at", `${todayStr}T00:00:00.000Z`)

  return {
    totalUsers:       users.length,
    newUsersLast7d:   newUsers,
    totalWorkspaces:  workspacesRes.count ?? 0,
    totalGenerations: generationsRes.count ?? 0,
    proSubscribers:   proCount,
    starterUsers:     subs.length - proCount,
    generationsToday: todayGen.count ?? 0,
    feedbackUnread:   feedbackRes.count ?? 0,
    waitlistPending:  waitlistRes.count ?? 0,
  }
}

// ─── User Management ──────────────────────────────────────────

export async function listAdminUsers(opts?: {
  search?: string
  page?:   number
  limit?:  number
}): Promise<AdminUser[]> {
  const admin  = createAdminClient()
  const limit  = opts?.limit ?? 50
  const page   = opts?.page ?? 1

  const { data } = await admin.auth.admin.listUsers({ page, perPage: limit })
  const users    = data?.users ?? []

  // Fetch subscriptions for all users in one query
  const userIds = users.map((u) => u.id)
  const { data: subs } = await admin
    .from("user_subscriptions")
    .select("user_id, plan, status, used_this_month, monthly_limit")
    .in("user_id", userIds)

  const subsMap = Object.fromEntries(
    (subs ?? []).map((s: Record<string, unknown>) => [s.user_id as string, s])
  )

  const search = opts?.search?.toLowerCase()

  return users
    .filter((u) => {
      if (!search) return true
      return (
        u.email?.toLowerCase().includes(search) ||
        u.user_metadata?.full_name?.toLowerCase().includes(search)
      )
    })
    .map((u) => {
      const sub = subsMap[u.id] as Record<string, unknown> | undefined
      return {
        id:            u.id,
        email:         u.email ?? "",
        displayName:   u.user_metadata?.full_name ?? null,
        plan:          (sub?.plan as string) ?? "starter",
        planStatus:    (sub?.status as string) ?? "active",
        usedThisMonth: (sub?.used_this_month as number) ?? 0,
        monthlyLimit:  (sub?.monthly_limit as number) ?? 10,
        createdAt:     u.created_at,
        lastSignIn:    u.last_sign_in_at ?? null,
      }
    })
}

export async function updateUserPlan(
  userId: string,
  plan:   "starter" | "pro",
): Promise<void> {
  const admin  = createAdminClient()
  const limits = { starter: 10, pro: 100 }
  await admin
    .from("user_subscriptions")
    .update({ plan, monthly_limit: limits[plan], status: "active" })
    .eq("user_id", userId)
}

export async function resetUserUsage(userId: string): Promise<void> {
  const admin = createAdminClient()
  await admin
    .from("user_subscriptions")
    .update({ used_this_month: 0 })
    .eq("user_id", userId)
}

export async function suspendUser(userId: string): Promise<void> {
  const admin = createAdminClient()
  await admin.auth.admin.updateUserById(userId, { ban_duration: "876600h" })
}

export async function unsuspendUser(userId: string): Promise<void> {
  const admin = createAdminClient()
  await admin.auth.admin.updateUserById(userId, { ban_duration: "none" })
}

// ─── Beta Invites ─────────────────────────────────────────────

export async function listBetaInvites(): Promise<BetaInvite[]> {
  const admin = createAdminClient()
  const { data } = await admin
    .from("beta_invites")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200)

  return (data ?? []).map(rowToBetaInvite)
}

export async function createBetaInvite(opts: {
  email?:     string
  notes?:     string
  createdBy?: string
}): Promise<BetaInvite> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from("beta_invites")
    .insert({
      email:      opts.email || null,
      notes:      opts.notes || null,
      created_by: opts.createdBy || null,
    })
    .select()
    .single()

  if (error || !data) throw new Error(error?.message ?? "Error creating invite")
  return rowToBetaInvite(data as Record<string, unknown>)
}

export async function cancelBetaInvite(id: string): Promise<void> {
  const admin = createAdminClient()
  await admin.from("beta_invites").update({ status: "cancelled" }).eq("id", id)
}

export async function validateBetaToken(token: string): Promise<boolean> {
  const admin = createAdminClient()
  const { data } = await admin
    .from("beta_invites")
    .select("status, expires_at")
    .eq("token", token.toUpperCase())
    .single()

  if (!data) return false
  if (data.status !== "pending") return false
  if (new Date(data.expires_at) < new Date()) return false
  return true
}

// ─── Waitlist ─────────────────────────────────────────────────

export async function listWaitlist(status?: string): Promise<WaitlistEntry[]> {
  const admin = createAdminClient()
  let q = admin.from("waitlist").select("*").order("created_at", { ascending: false })
  if (status) q = q.eq("status", status)
  const { data } = await q.limit(500)
  return (data ?? []).map(rowToWaitlistEntry)
}

export async function joinWaitlist(opts: {
  email:    string
  name?:    string
  company?: string
  reason?:  string
  referral?: string
}): Promise<void> {
  const admin = createAdminClient()
  await admin.from("waitlist").upsert({
    email:    opts.email,
    name:     opts.name || null,
    company:  opts.company || null,
    reason:   opts.reason || null,
    referral: opts.referral || null,
  }, { onConflict: "email", ignoreDuplicates: true })
}

// ─── Feedback ─────────────────────────────────────────────────

export async function listFeedback(opts?: { status?: string }): Promise<FeedbackEntry[]> {
  const admin = createAdminClient()
  let q = admin
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200)

  if (opts?.status) q = q.eq("status", opts.status)
  const { data } = await q
  return (data ?? []).map(rowToFeedback)
}

export async function updateFeedbackStatus(
  id:     string,
  status: FeedbackEntry["status"],
): Promise<void> {
  const admin = createAdminClient()
  await admin.from("feedback").update({ status }).eq("id", id)
}
