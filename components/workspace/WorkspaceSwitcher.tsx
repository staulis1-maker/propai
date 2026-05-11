"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import type { Workspace } from "@/types/workspace"

interface Props {
  workspaces: Workspace[]
  activeId:   string | null
  onSwitch:   (id: string | null) => void
}

function WorkspaceAvatar({ name, color, size = 22 }: { name: string; color: string; size?: number }) {
  const letter = name[0]?.toUpperCase() ?? "W"
  return (
    <div
      className="shrink-0 rounded-md flex items-center justify-center text-xs font-bold"
      style={{ width: size, height: size, background: `${color}20`, color, border: `1px solid ${color}40`, fontSize: size * 0.45 }}
    >
      {letter}
    </div>
  )
}

export function WorkspaceSwitcher({ workspaces, activeId, onSwitch }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const active = workspaces.find((w) => w.id === activeId) ?? null

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-left"
        style={{ background: open ? "var(--surface)" : "transparent" }}
      >
        {active ? (
          <WorkspaceAvatar name={active.name} color={active.avatarColor} />
        ) : (
          <div
            className="w-[22px] h-[22px] rounded-md flex items-center justify-center shrink-0"
            style={{ background: "var(--gold-dim)", border: "1px solid var(--gold-dim)" }}
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="var(--text-4)" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium truncate" style={{ color: "var(--text-2)" }}>
            {active?.name ?? "Personal"}
          </p>
          <p className="text-[10px] truncate" style={{ color: "var(--text-4)" }}>
            {active?.currentUserRole ?? "Solo"}
          </p>
        </div>
        <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ color: "var(--text-4)" }}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute left-0 right-0 top-full mt-1 rounded-xl py-1 z-50 shadow-xl"
          style={{ background: "var(--bg)", border: "1px solid var(--border)" }}
        >
          {/* Personal option */}
          <button
            onClick={() => { onSwitch(null); setOpen(false) }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors"
            style={{
              background: !activeId ? "var(--gold-subtle)" : "transparent",
              color: !activeId ? "var(--gold)" : "var(--text-2)",
            }}
          >
            <div
              className="w-[22px] h-[22px] rounded-md flex items-center justify-center shrink-0"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <span className="text-xs font-medium">Personal</span>
            {!activeId && (
              <svg className="w-3 h-3 ml-auto shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>

          {workspaces.length > 0 && (
            <div className="my-1" style={{ height: 1, background: "var(--border)" }} />
          )}

          {workspaces.map((ws) => (
            <button
              key={ws.id}
              onClick={() => { onSwitch(ws.id); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors"
              style={{
                background: activeId === ws.id ? "var(--gold-subtle)" : "transparent",
                color: activeId === ws.id ? "var(--gold)" : "var(--text-2)",
              }}
            >
              <WorkspaceAvatar name={ws.name} color={ws.avatarColor} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{ws.name}</p>
                <p className="text-[10px]" style={{ color: "var(--text-4)" }}>{ws.currentUserRole}</p>
              </div>
              {activeId === ws.id && (
                <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}

          <div className="my-1" style={{ height: 1, background: "var(--border)" }} />

          <button
            onClick={() => { setOpen(false); router.push("/team?new=1") }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors"
            style={{ color: "var(--text-3)" }}
          >
            <div
              className="w-[22px] h-[22px] rounded-md flex items-center justify-center shrink-0"
              style={{ border: "1px dashed var(--border-2)" }}
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <span className="text-xs">Nuevo workspace</span>
          </button>
        </div>
      )}
    </div>
  )
}
