import { createClient } from "@/lib/supabase/server"
import Sidebar from "@/components/layout/Sidebar"
import TopBar from "@/components/layout/TopBar"
import { BottomNav } from "@/components/layout/BottomNav"
import { MobileHeader } from "@/components/layout/MobileHeader"
import { QuickCapture } from "@/components/mobile/QuickCapture"
import { AlmaMobileAssistant } from "@/components/mobile/AlmaMobileAssistant"
import { FeedbackWidget } from "@/components/ui/FeedbackWidget"
import { isSuperAdmin } from "@/lib/admin"
import type { User } from "@supabase/supabase-js"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

const MOCK_USER: User = {
  id: "dev-user",
  email: "dev@propal.cl",
  app_metadata: {},
  user_metadata: { full_name: "Dev User" },
  aud: "authenticated",
  created_at: new Date().toISOString(),
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let user: User = MOCK_USER
  let isAdmin    = false

  if (SUPABASE_CONFIGURED) {
    const supabase = await createClient()
    const { data } = await supabase.auth.getUser()
    if (!data.user) {
      const { redirect } = await import("next/navigation")
      redirect("/login")
    }
    user    = data.user!
    isAdmin = isSuperAdmin(user.email)
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg)" }}>
      {/* Desktop sidebar — hidden on mobile */}
      <div className="hidden md:block">
        <Sidebar user={user} />
      </div>

      <div className="flex flex-col flex-1 min-w-0">
        {/* Mobile header — visible only on mobile */}
        <MobileHeader user={user} />

        {/* Desktop topbar — hidden on mobile */}
        <div className="hidden md:block">
          <TopBar user={user} />
        </div>

        {/* Page content — extra bottom padding on mobile for bottom nav */}
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          {children}
        </main>
      </div>

      {/* Mobile-only navigation */}
      <BottomNav />
      <QuickCapture />
      <AlmaMobileAssistant />

      {/* Feedback widget — all users */}
      <FeedbackWidget />

      {/* Admin link — super admins only (desktop) */}
      {isAdmin && (
        <a
          href="/admin"
          className="fixed bottom-4 left-4 z-30 hidden md:flex items-center gap-1.5 text-[9px] px-2 py-1.5 rounded-lg uppercase tracking-widest font-semibold transition-opacity hover:opacity-100"
          style={{
            background: "rgba(239,68,68,0.08)",
            color:      "#ef4444",
            border:     "1px solid rgba(239,68,68,0.15)",
            opacity:    0.6,
          }}
        >
          <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138..." />
          </svg>
          Admin
        </a>
      )}
    </div>
  )
}
