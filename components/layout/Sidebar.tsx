"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"

const NAV = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    href: "/generator",
    label: "Nueva ficha",
    dot: true,
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
      </svg>
    ),
  },
  {
    href: "/conversations",
    label: "Mensajes",
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
  },
  {
    href: "/leads",
    label: "CRM / Leads",
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    href: "/properties",
    label: "Propiedades",
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    href: "/calendar",
    label: "Calendario",
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    ),
  },
  {
    href: "/team",
    label: "Equipo",
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    href: "/history",
    label: "Historial",
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    href: "/settings",
    label: "Configuración",
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
]

interface Props { user: User }

export default function Sidebar({ user }: Props) {
  const pathname = usePathname()
  const router   = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
  }

  const avatarLetter = (user.user_metadata?.full_name ?? user.email ?? "U")[0].toUpperCase()
  const email        = user.email ?? ""

  return (
    /* sidebar-dark scopes all CSS vars to dark palette */
    <aside
      className="sidebar-dark w-[220px] shrink-0 flex flex-col h-full"
      style={{ background: "var(--bg)", borderRight: "1px solid var(--border)" }}
    >
      {/* ── Logo ──────────────────────────────── */}
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center gap-3">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: "var(--gold)", boxShadow: "0 2px 10px rgba(184,149,106,0.3)" }}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="#111009" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
              PropAI
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div
                className="w-1 h-1 rounded-full"
                style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
              />
              <p className="text-[9px] tracking-widest" style={{ color: "var(--text-4)", letterSpacing: "0.16em" }}>
                ALMA AI
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Nav ───────────────────────────────── */}
      <nav className="flex-1 px-3 space-y-0.5">
        {NAV.map((item) => {
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-2.5 py-2.5 rounded-lg text-sm transition-all duration-150"
              style={{
                paddingLeft: active ? "8px" : "10px",
                paddingRight: "10px",
                ...(active ? {
                  background: "var(--gold-subtle)",
                  borderLeft: "2px solid var(--gold)",
                  color: "var(--gold)",
                } : {
                  color: "var(--text-3)",
                }),
              }}
            >
              <span style={{ color: active ? "var(--gold)" : "var(--text-4)" }}>
                {item.icon}
              </span>
              <span className="flex-1 text-sm" style={{ fontWeight: active ? 500 : 400 }}>
                {item.label}
              </span>
              {item.dot && !active && (
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--gold)" }} />
              )}
            </Link>
          )
        })}
      </nav>

      {/* ── Plan card ─────────────────────────── */}
      <div className="px-3 pb-3">
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}
        >
          <p className="text-[9px] uppercase tracking-widest mb-0.5" style={{ color: "var(--text-4)", letterSpacing: "0.16em" }}>
            Plan actual
          </p>
          <p className="text-sm font-semibold mb-3" style={{ color: "var(--text-1)" }}>Starter</p>

          <div className="flex items-baseline gap-1.5 mb-1.5">
            <span className="text-lg font-bold" style={{ color: "var(--text-1)" }}>5</span>
            <span className="text-xs" style={{ color: "var(--text-3)" }}>/ 10 créditos</span>
          </div>

          <div className="h-1 rounded-full mb-4" style={{ background: "var(--border-2)" }}>
            <div
              className="h-full rounded-full"
              style={{ width: "50%", background: "var(--gold)", boxShadow: "0 0 6px var(--gold-glow)" }}
            />
          </div>

          <Link
            href="/settings"
            className="flex items-center justify-center gap-1.5 w-full rounded-lg text-xs font-medium py-2 transition-colors"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            Actualizar plan
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </Link>
        </div>
      </div>

      {/* ── User ──────────────────────────────── */}
      <div className="px-3 pb-4 pt-2 space-y-0.5" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="flex items-center gap-2.5 px-3 py-2">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
            style={{ background: "var(--gold-dim)", color: "var(--gold)" }}
          >
            {avatarLetter}
          </div>
          <span className="text-xs flex-1 truncate" style={{ color: "var(--text-3)" }}>
            {email}
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors text-xs"
          style={{ color: "var(--text-4)" }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
