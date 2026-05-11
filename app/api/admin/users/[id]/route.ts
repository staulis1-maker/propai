import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isSuperAdmin } from "@/lib/admin"
import { updateUserPlan, resetUserUsage, suspendUser, unsuspendUser } from "@/services/admin"
import { auditUserSuspended, auditUserUnsuspended, auditPlanChanged, auditUsageReset } from "@/lib/audit"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!SUPABASE_CONFIGURED) {
    return NextResponse.json({ ok: true })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isSuperAdmin(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params
  const body: {
    action:  "changePlan" | "resetUsage" | "suspend" | "unsuspend"
    plan?:   "starter" | "pro"
  } = await req.json()

  // Look up target user email for audit log
  const { data: targetUser } = await (await createClient()).auth.admin.getUserById(id).catch(() => ({ data: null }))
  const targetEmail = (targetUser as { user?: { email?: string } } | null)?.user?.email ?? id

  try {
    switch (body.action) {
      case "changePlan":
        if (!body.plan) return NextResponse.json({ error: "plan required" }, { status: 400 })
        await updateUserPlan(id, body.plan)
        auditPlanChanged(user.email!, id, targetEmail, body.plan)
        break
      case "resetUsage":
        await resetUserUsage(id)
        auditUsageReset(user.email!, id, targetEmail)
        break
      case "suspend":
        await suspendUser(id)
        auditUserSuspended(user.email!, id, targetEmail)
        break
      case "unsuspend":
        await unsuspendUser(id)
        auditUserUnsuspended(user.email!, id, targetEmail)
        break
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 })
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
