import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ userId: null })

  return NextResponse.json({
    userId:      user.id,
    email:       user.email,
    displayName: user.user_metadata?.full_name ?? null,
  })
}
