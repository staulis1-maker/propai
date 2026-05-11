"use client"

import { usePathname } from "next/navigation"
import type { User } from "@supabase/supabase-js"

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/generator": "Nueva ficha",
  "/history":   "Historial",
  "/settings":  "Configuración",
}

interface Props { user?: User }

export default function TopBar({ user }: Props) {
  const pathname = usePathname()
  const title = PAGE_TITLES[pathname] ?? ""
  const letter = (user?.user_metadata?.full_name ?? user?.email ?? "U")[0].toUpperCase()

  return (
    <header
      className="h-14 shrink-0 flex items-center justify-between px-6"
      style={{ borderBottom: "1px solid var(--border)", background: "var(--surface)", backdropFilter: "blur(12px)" }}
    >
      <h1 className="text-sm font-medium" style={{ color: "var(--text-2)" }}>{title}</h1>

      <div className="flex items-center gap-3">
        {/* Bell */}
        <button
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
          style={{ color: "var(--text-3)" }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </button>

        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
          style={{ background: "var(--surface-3)", color: "var(--text-2)", border: "1px solid var(--border-2)" }}
        >
          {letter}
        </div>
      </div>
    </header>
  )
}
