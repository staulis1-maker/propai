import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { updateTaskStatus, deleteTask } from "@/services/tasks"
import type { TaskStatus } from "@/types/task"

const VALID_STATUSES: TaskStatus[] = ["pending", "done", "cancelled"]

export async function PATCH(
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

    const { status } = body as { status: TaskStatus }
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 422 })
    }

    const { id } = await params
    await updateTaskStatus(supabase, id, user.id, status)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

    const { id } = await params
    await deleteTask(supabase, id, user.id)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
