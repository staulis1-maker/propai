import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { isSuperAdmin } from "@/lib/admin"
import { AdminNav } from "@/components/admin/AdminNav"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (SUPABASE_CONFIGURED) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")
    if (!isSuperAdmin(user.email)) redirect("/dashboard")
  } else {
    // Dev mode: check env directly — if no super admin configured, allow in dev
    const hasAdminConfig = !!process.env.SUPER_ADMIN_EMAILS
    if (hasAdminConfig) {
      // Still enforce in dev if configured
      redirect("/dashboard")
    }
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#0E0D0B" }}>
      <AdminNav />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Admin top bar */}
        <header
          className="h-12 shrink-0 flex items-center px-6 gap-3"
          style={{ borderBottom: "1px solid rgba(255,248,230,0.06)", background: "#0A0908" }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: "#B8956A", animation: "alma-breathe 3s ease-in-out infinite" }}
          />
          <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "#B8956A", letterSpacing: "0.16em" }}>
            ALMA AI — Panel de Administración
          </p>
          <div className="flex-1" />
          <div
            className="text-[9px] px-2 py-1 rounded-full uppercase tracking-widest"
            style={{ background: "rgba(239,68,68,0.08)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.15)" }}
          >
            Super Admin
          </div>
        </header>
        <main className="flex-1 overflow-y-auto" style={{ background: "#0E0D0B" }}>
          {children}
        </main>
      </div>
    </div>
  )
}
