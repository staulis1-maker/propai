import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getLeads, createLead } from "@/services/leads"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    const leads = await getLeads(supabase, user.id)
    return NextResponse.json({ leads })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    let body: unknown
    try { body = await request.json() }
    catch { return NextResponse.json({ error: "Body inválido" }, { status: 400 }) }

    const form = body as Parameters<typeof createLead>[2]
    if (!form?.name?.trim()) {
      return NextResponse.json({ error: "Nombre requerido" }, { status: 422 })
    }

    const lead = await createLead(supabase, user.id, form)
    return NextResponse.json({ lead }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
