import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getLeadNotes, addLeadNote } from "@/services/leads"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    const { id } = await params
    const notes = await getLeadNotes(supabase, id, user.id)
    return NextResponse.json({ notes })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    let body: unknown
    try { body = await request.json() }
    catch { return NextResponse.json({ error: "Body inválido" }, { status: 400 }) }

    const { content } = body as { content: string }
    if (!content?.trim()) {
      return NextResponse.json({ error: "Contenido requerido" }, { status: 422 })
    }

    const { id } = await params
    const note = await addLeadNote(supabase, id, user.id, content.trim())
    return NextResponse.json({ note }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
