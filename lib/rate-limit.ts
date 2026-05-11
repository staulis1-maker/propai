/**
 * In-process rate limiter — suitable for single-instance beta / staging.
 * For multi-region production, replace with Upstash Redis + @upstash/ratelimit.
 */

interface Bucket {
  hits:    number
  resetAt: number
}

const store = new Map<string, Bucket>()

// Prune expired entries every 10 minutes to prevent memory growth
setInterval(() => {
  const now = Date.now()
  for (const [k, v] of store.entries()) {
    if (now > v.resetAt) store.delete(k)
  }
}, 10 * 60 * 1000).unref?.()  // .unref() so it doesn't keep the process alive in tests

export interface RateLimitResult {
  allowed:   boolean
  remaining: number
  resetAt:   number
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now   = Date.now()
  const entry = store.get(key)

  if (!entry || now > entry.resetAt) {
    const resetAt = now + windowMs
    store.set(key, { hits: 1, resetAt })
    return { allowed: true, remaining: limit - 1, resetAt }
  }

  if (entry.hits >= limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt }
  }

  entry.hits++
  return { allowed: true, remaining: limit - entry.hits, resetAt: entry.resetAt }
}

// ─── Preset limiters (call with req.headers.get("x-forwarded-for") ?? "unknown") ──

/** Auth endpoints: 10 attempts per 15 minutes per IP */
export const authRateLimit = (ip: string) =>
  rateLimit(`auth:${ip}`, 10, 15 * 60 * 1000)

/** General API: 120 requests per minute per IP */
export const apiRateLimit = (ip: string) =>
  rateLimit(`api:${ip}`, 120, 60 * 1000)

/** Feedback submit: 5 per hour per IP */
export const feedbackRateLimit = (ip: string) =>
  rateLimit(`fb:${ip}`, 5, 60 * 60 * 1000)

/** AI generation extra guard: 20 per hour per user */
export const generationRateLimit = (userId: string) =>
  rateLimit(`gen:${userId}`, 20, 60 * 60 * 1000)

/** Waitlist join: 3 attempts per hour per IP */
export const waitlistRateLimit = (ip: string) =>
  rateLimit(`wl:${ip}`, 3, 60 * 60 * 1000)
