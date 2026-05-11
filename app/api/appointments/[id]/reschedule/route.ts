import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { rescheduleAppointment } from "@/services/appointments"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { startAt, endAt } = await req.json()
  if (!startAt || !endAt) {
    return NextResponse.json({ error: "startAt y endAt son requeridos" }, { status: 400 })
  }

  await rescheduleAppointment(supabase, id, user.id, startAt, endAt)
  return NextResponse.json({ ok: true })
}
