import { NextResponse } from "next/server"

/**
 * Health check endpoint — safe for Vercel uptime monitors.
 * Returns 200 when all required env vars are configured, 503 otherwise.
 * Never exposes secret values — only signals presence/absence.
 */
export const dynamic = "force-dynamic"

export async function GET() {
  const checks = {
    supabase_url:        !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabase_anon:       !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    supabase_service:    !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    anthropic:           !!process.env.ANTHROPIC_API_KEY,
    super_admin_emails:  !!process.env.SUPER_ADMIN_EMAILS,
  }

  const healthy  = Object.values(checks).every(Boolean)
  const missing  = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k)

  return NextResponse.json(
    {
      status:    healthy ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      env:       process.env.NODE_ENV,
      checks,
      ...(missing.length > 0 ? { missing } : {}),
    },
    { status: healthy ? 200 : 503 }
  )
}
