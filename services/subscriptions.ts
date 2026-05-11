import type { SupabaseClient } from "@supabase/supabase-js"
import { createAdminClient } from "@/lib/supabase/admin"
import { logger } from "@/lib/logger"
import type { UserSubscription, UsageCheckResult } from "@/types/subscription"

// ─── DB row → domain type ──────────────────────────────────────
function rowToSubscription(row: Record<string, unknown>): UserSubscription {
  return {
    id:                 row.id as string,
    userId:             row.user_id as string,
    plan:               row.plan as UserSubscription["plan"],
    status:             row.status as UserSubscription["status"],
    monthlyLimit:       row.monthly_limit as number,
    usedThisMonth:      row.used_this_month as number,
    currentPeriodStart: row.current_period_start as string,
    currentPeriodEnd:   row.current_period_end as string,
    createdAt:          row.created_at as string,
    updatedAt:          row.updated_at as string,
  }
}

// ─── Get or create subscription ────────────────────────────────
// Uses user client for read, admin client for write
export async function getOrCreateSubscription(
  supabase: SupabaseClient,
  userId: string
): Promise<UserSubscription> {
  // Try read with user client (respects RLS)
  const { data, error } = await supabase
    .from("user_subscriptions")
    .select("*")
    .eq("user_id", userId)
    .single()

  if (error && error.code !== "PGRST116") {
    logger.error("getOrCreateSubscription read failed", { userId, error: error.message })
    throw error
  }

  // Auto-reset: if billing period ended, reset counter
  if (data && new Date() > new Date(data.current_period_end)) {
    const admin = createAdminClient()
    const now = new Date()
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)

    const { data: reset, error: resetErr } = await admin
      .from("user_subscriptions")
      .update({
        used_this_month:      0,
        current_period_start: now.toISOString(),
        current_period_end:   nextMonth.toISOString(),
      })
      .eq("user_id", userId)
      .select()
      .single()

    if (resetErr) logger.warn("Period reset failed", { userId, error: resetErr.message })
    if (reset) return rowToSubscription(reset as Record<string, unknown>)
  }

  if (data) return rowToSubscription(data as Record<string, unknown>)

  // Create starter subscription for new user
  const admin = createAdminClient()
  const now = new Date()
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)

  const { data: created, error: createErr } = await admin
    .from("user_subscriptions")
    .insert({
      user_id:              userId,
      plan:                 "starter",
      status:               "active",
      monthly_limit:        10,
      used_this_month:      0,
      current_period_start: now.toISOString(),
      current_period_end:   nextMonth.toISOString(),
    })
    .select()
    .single()

  if (createErr || !created) {
    logger.error("Failed to create subscription", { userId, error: createErr?.message })
    throw createErr ?? new Error("Failed to create subscription")
  }

  logger.info("Subscription created", { userId, plan: "starter" })
  return rowToSubscription(created as Record<string, unknown>)
}

// ─── Check if user can generate ────────────────────────────────
// Server-side only. Never trust the frontend.
export async function checkGenerationLimit(
  supabase: SupabaseClient,
  userId: string
): Promise<UsageCheckResult> {
  const subscription = await getOrCreateSubscription(supabase, userId)

  const allowed = subscription.usedThisMonth < subscription.monthlyLimit
  const remaining = Math.max(0, subscription.monthlyLimit - subscription.usedThisMonth)

  return {
    allowed,
    subscription,
    remaining,
    resetDate: subscription.currentPeriodEnd,
  }
}

// ─── Record usage after successful generation ──────────────────
// Uses admin client — bypass RLS for writes
export async function recordGeneration(
  userId: string,
  listingId?: string
): Promise<void> {
  const admin = createAdminClient()

  // Atomic increment — safe against concurrent requests
  const { error: incrErr } = await admin.rpc("increment_used_generations", {
    p_user_id: userId,
  })

  if (incrErr) {
    logger.error("Failed to increment usage counter", { userId, error: incrErr.message })
    // Don't throw — generation already happened, just log
  }

  // Log event for analytics
  const { error: eventErr } = await admin.from("usage_events").insert({
    user_id:      userId,
    event_type:   "generation",
    credits_used: 1,
    listing_id:   listingId ?? null,
  })

  if (eventErr) {
    logger.warn("Failed to log usage event", { userId, error: eventErr.message })
  }

  logger.info("Generation recorded", { userId, listingId })
}
