import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"

/**
 * Handles the OAuth PKCE code exchange and email/password recovery redirects.
 *
 * URL shapes:
 *   - OAuth:    /auth/callback?code=xxx
 *   - Recovery: /auth/callback?code=xxx&next=/update-password
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/dashboard"

  // Validate that `next` is a relative path (no open redirect)
  const safePath = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(`${origin}${safePath}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`)
}
