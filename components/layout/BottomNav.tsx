"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

// Dark palette (matches sidebar)
const DARK = {
  bg:       "#0E0D0B",
  border:   "rgba(255,248,230,0.07)",
  text:     "#3E3A35",
  active:   "#B8956A",
  surface:  "#181512",
  surface2: "#201D18",
  text2:    "#9E9388",
}

const PRIMARY_NAV = [
  {
    href:  "/dashboard",
    label: "Inicio",
    icon: (active: boolean) => (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    href:  "/leads",
    label: "CRM",
    icon: (active: boolean) => (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    href:  "/calendar",
    label: "Agenda",
    icon: (active: boolean) => (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    ),
  },
  {
    href:  "/properties",
    label: "Fichas",
    icon: (active: boolean) => (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    href:  "__more",
    label: "Más",
    icon: (_active: boolean) => (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <circle cx="5"  cy="12" r="1.2" fill="currentColor" />
        <circle cx="12" cy="12" r="1.2" fill="currentColor" />
        <circle cx="19" cy="12" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
]

const MORE_ITEMS = [
  { href: "/conversations", label: "Mensajes",       icon: "💬" },
  { href: "/team",          label: "Equipo",          icon: "👥" },
  { href: "/generator",     label: "Nueva ficha IA",  icon: "✦" },
  { href: "/history",       label: "Historial",       icon: "🕐" },
  { href: "/settings",      label: "Configuración",   icon: "⚙" },
]

export function BottomNav() {
  const pathname     = usePathname()
  const router       = useRouter()
  const [moreOpen, setMoreOpen] = useState(false)

  const isActive = (href: string) =>
    href !== "__more" && (pathname === href || (href !== "/dashboard" && pathname.startsWith(href)))

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <>
      {/* More sheet backdrop */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-40"
          style={{ background: "rgba(0,0,0,0.55)" }}
          onClick={() => setMoreOpen(false)}
        />
      )}

      {/* More sheet */}
      {moreOpen && (
        <div
          className="fixed left-0 right-0 z-50 rounded-t-2xl overflow-hidden"
          style={{
            bottom:     0,
            background: DARK.surface,
            border:     `1px solid ${DARK.border}`,
            borderBottom: "none",
            animation:  "slide-up 0.22s ease-out",
          }}
        >
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-8 h-1 rounded-full" style={{ background: DARK.border }} />
          </div>

          {/* Alma branding */}
          <div className="px-5 pt-2 pb-3 flex items-center gap-2">
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: DARK.active, animation: "alma-breathe 3s ease-in-out infinite" }}
            />
            <span className="text-[9px] uppercase tracking-widest font-semibold" style={{ color: DARK.active, letterSpacing: "0.16em" }}>
              ALMA AI
            </span>
          </div>

          {/* Items */}
          <div className="px-3 pb-4 space-y-0.5">
            {MORE_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 px-4 py-3.5 rounded-xl"
                style={{
                  background: pathname === item.href ? `${DARK.active}12` : "transparent",
                  color:      pathname === item.href ? DARK.active : DARK.text2,
                }}
              >
                <span className="text-sm">{item.icon}</span>
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            ))}

            {/* Separator */}
            <div className="py-2">
              <div style={{ height: 1, background: DARK.border }} />
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left"
              style={{ color: "#6b7280" }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="text-sm">Cerrar sesión</span>
            </button>
          </div>

          {/* Safe area padding */}
          <div style={{ height: "env(safe-area-inset-bottom, 0px)", background: DARK.surface }} />
        </div>
      )}

      {/* Bottom navigation bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 flex md:hidden"
        style={{
          background:  DARK.bg,
          borderTop:   `1px solid ${DARK.border}`,
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        {PRIMARY_NAV.map((item) => {
          const active = item.href === "__more" ? false : isActive(item.href)
          return (
            <button
              key={item.href}
              onClick={() => {
                if (item.href === "__more") { setMoreOpen(true); return }
                router.push(item.href)
              }}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 min-h-[56px] relative transition-colors"
              style={{ color: active ? DARK.active : DARK.text }}
            >
              {item.icon(active)}
              <span
                className="text-[9px] tracking-wide"
                style={{
                  color:      active ? DARK.active : DARK.text,
                  fontWeight: active ? 600 : 400,
                  letterSpacing: "0.04em",
                }}
              >
                {item.label}
              </span>
              {/* Active indicator */}
              {active && (
                <div
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full"
                  style={{ background: DARK.active }}
                />
              )}
            </button>
          )
        })}
      </nav>
    </>
  )
}
