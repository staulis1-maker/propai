import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getTasks, createTask } from "@/services/tasks"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status") as "pending" | "done" | "cancelled" | undefined

    const tasks = await getTasks(supabase, user.id, status ?? undefined)
    return NextResponse.json({ tasks })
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

    const form = body as Parameters<typeof createTask>[2]
    if (!form?.title?.trim()) {
      return NextResponse.json({ error: "Título requerido" }, { status: 422 })
    }
    if (!form?.dueAt) {
      return NextResponse.json({ error: "Fecha requerida" }, { status: 422 })
    }

    const task = await createTask(supabase, user.id, form)
    return NextResponse.json({ task }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
