"use client"

import { usePathname } from "next/navigation"
import type { User } from "@supabase/supabase-js"

const PAGE_TITLES: Record<string, string> = {
  "/dashboard":   "Dashboard",
  "/generator":   "Nueva ficha",
  "/conversations": "Mensajes",
  "/leads":       "CRM",
  "/properties":  "Propiedades",
  "/calendar":    "Agenda",
  "/team":        "Equipo",
  "/history":     "Historial",
  "/settings":    "Configuración",
}

interface Props { user: User }

export function MobileHeader({ user }: Props) {
  const pathname = usePathname()

  // Match sub-routes (e.g. /leads/123 → "CRM")
  const title =
    PAGE_TITLES[pathname] ??
    Object.entries(PAGE_TITLES).find(([p]) => p !== "/dashboard" && pathname.startsWith(p))?.[1] ??
    "PropAI"

  const letter = (user.user_metadata?.full_name ?? user.email ?? "U")[0].toUpperCase()

  return (
    <header
      className="flex md:hidden items-center justify-between px-4 h-[52px] shrink-0"
      style={{
        background:   "var(--surface)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      {/* Left: Logo mark + title */}
      <div className="flex items-center gap-2.5">
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: "var(--gold)", boxShadow: "0 1px 8px rgba(154,117,80,0.3)" }}
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="#111009" strokeWidth={2.4}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </div>
        <h1 className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
          {title}
        </h1>
      </div>

      {/* Right: Alma + Bell + Avatar */}
      <div className="flex items-center gap-2">
        {/* Alma dot */}
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full" style={{ background: "var(--gold-subtle)" }}>
          <div
            className="w-1 h-1 rounded-full"
            style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
          />
          <span className="text-[8px] tracking-widest font-semibold" style={{ color: "var(--gold)", letterSpacing: "0.16em" }}>
            ALMA
          </span>
        </div>

        {/* Notification bell */}
        <button
          className="w-8 h-8 flex items-center justify-center rounded-lg"
          style={{ color: "var(--text-3)" }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </button>

        {/* Avatar */}
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
          style={{ background: "var(--gold-dim)", color: "var(--gold)", border: "1px solid var(--gold-dim)" }}
        >
          {letter}
        </div>
      </div>
    </header>
  )
}
