import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getAppointments, createAppointment } from "@/services/appointments"

export async function GET(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const from  = searchParams.get("from")  ?? undefined
  const to    = searchParams.get("to")    ?? undefined
  const limit = Number(searchParams.get("limit") ?? "200")

  const appointments = await getAppointments(supabase, user.id, { from, to, limit })
  return NextResponse.json({ appointments })
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  if (!body.title?.trim()) return NextResponse.json({ error: "Título requerido" }, { status: 400 })
  if (!body.startAt)       return NextResponse.json({ error: "Fecha de inicio requerida" }, { status: 400 })

  // Auto-set endAt if missing (default 1h)
  const startAt = body.startAt
  const endAt   = body.endAt ?? new Date(new Date(startAt).getTime() + 60 * 60 * 1000).toISOString()

  const appointment = await createAppointment(supabase, user.id, {
    title:       body.title.trim(),
    type:        body.type        ?? "meeting",
    status:      body.status      ?? "scheduled",
    startAt,
    endAt,
    durationMin: body.durationMin ?? 60,
    allDay:      body.allDay      ?? false,
    leadId:      body.leadId      ?? null,
    listingId:   body.listingId   ?? null,
    location:    body.location    ?? "",
    notes:       body.notes       ?? "",
  })

  return NextResponse.json({ appointment }, { status: 201 })
}
