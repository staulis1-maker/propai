import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"

/**
 * Handles email OTP verification (token_hash flow).
 * Supabase sends this for: email confirmation, magic links, password recovery.
 *
 * URL shape:  /auth/confirm?token_hash=xxx&type=email|recovery|invite&next=/path
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const token_hash = searchParams.get("token_hash")
  const type       = searchParams.get("type") as "email" | "recovery" | "invite" | null
  const next       = searchParams.get("next") ?? "/dashboard"

  if (token_hash && type) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({ token_hash, type })

    if (!error) {
      // Recovery → set new password page; anything else → intended destination
      const destination = type === "recovery" ? "/update-password" : next
      return NextResponse.redirect(`${origin}${destination}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`)
}
