"use client"

import type { Assignment } from "@/types/workspace"

interface Props {
  assignments: Assignment[]
  compact?:    boolean
}

export function AssignmentBadge({ assignments, compact }: Props) {
  if (assignments.length === 0) return null

  const first = assignments[0]
  const name  = first.assigneeName ?? first.assigneeEmail ?? "Asignado"
  const initial = name[0].toUpperCase()
  const extra   = assignments.length - 1

  if (compact) {
    return (
      <div className="flex items-center gap-1">
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
          style={{ background: "var(--gold-dim)", color: "var(--gold)", border: "1px solid var(--gold-dim)" }}
          title={name}
        >
          {initial}
        </div>
        {extra > 0 && (
          <span className="text-[10px]" style={{ color: "var(--text-4)" }}>+{extra}</span>
        )}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5">
      <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ color: "var(--text-4)" }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
      <span className="text-xs" style={{ color: "var(--text-3)" }}>
        {name}{extra > 0 ? ` +${extra}` : ""}
      </span>
    </div>
  )
}
