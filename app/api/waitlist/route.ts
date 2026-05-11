import { NextRequest, NextResponse } from "next/server"
import { joinWaitlist } from "@/services/admin"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

export async function POST(req: NextRequest) {
  const body: { email: string; name?: string; company?: string; reason?: string; referral?: string } =
    await req.json()

  if (!body.email?.includes("@")) {
    return NextResponse.json({ error: "Email inválido" }, { status: 400 })
  }

  if (!SUPABASE_CONFIGURED) {
    return NextResponse.json({ ok: true })
  }

  try {
    await joinWaitlist(body)
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
