/**
 * Error monitoring abstraction — currently logs to stdout (Vercel captures these).
 *
 * TO INTEGRATE SENTRY:
 *   1. npm install @sentry/nextjs
 *   2. npx @sentry/wizard@latest -i nextjs
 *   3. Replace the TODO comments below with Sentry SDK calls
 *   4. Set SENTRY_DSN env var
 *
 * The function signatures stay the same — callers don't change.
 */

export interface MonitoringContext {
  userId?:   string
  email?:    string
  route?:    string
  action?:   string
  metadata?: Record<string, unknown>
}

// ── Exception capture ─────────────────────────────────────────────────────────

export function captureException(error: unknown, ctx?: MonitoringContext): void {
  // TODO: Sentry.withScope((scope) => { scope.setExtras(ctx ?? {}); Sentry.captureException(error) })

  const isProd = process.env.NODE_ENV === "production"
  const msg    = error instanceof Error ? error.message : String(error)
  const stack  = error instanceof Error ? error.stack   : undefined

  if (isProd) {
    // Vercel captures stdout — structured JSON for log aggregation
    console.error(JSON.stringify({
      level:     "error",
      type:      "exception",
      message:   msg,
      stack,
      ...ctx,
      timestamp: new Date().toISOString(),
    }))
  } else {
    console.error("[Monitor:exception]", msg, ctx, stack)
  }
}

// ── Message capture ───────────────────────────────────────────────────────────

export function captureMessage(
  message: string,
  level: "info" | "warning" | "error" = "info",
  ctx?: MonitoringContext,
): void {
  // TODO: Sentry.captureMessage(message, level)

  const isProd = process.env.NODE_ENV === "production"
  if (isProd) {
    console[level === "error" ? "error" : "log"](JSON.stringify({
      level,
      type:    "message",
      message,
      ...ctx,
      timestamp: new Date().toISOString(),
    }))
  } else {
    const fn = level === "error" ? console.error : level === "warning" ? console.warn : console.info
    fn(`[Monitor:${level}]`, message, ctx)
  }
}

// ── User context ──────────────────────────────────────────────────────────────

export function setMonitoringUser(userId: string, email?: string): void {
  // TODO: Sentry.setUser({ id: userId, email })
}

export function clearMonitoringUser(): void {
  // TODO: Sentry.setUser(null)
}

// ── Performance (stubs for future tracing) ────────────────────────────────────

export function startSpan(name: string): () => void {
  // TODO: const span = Sentry.startSpan({ name }); return () => span.end()
  const start = Date.now()
  return () => {
    const duration = Date.now() - start
    if (process.env.NODE_ENV !== "production" && duration > 1000) {
      console.warn(`[Monitor:perf] "${name}" took ${duration}ms`)
    }
  }
}
