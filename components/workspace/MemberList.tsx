"use client"

import { useState } from "react"
import type { WorkspaceMember, WorkspaceRole } from "@/types/workspace"
import { ROLE_LABELS, ROLE_COLORS } from "@/types/workspace"

interface Props {
  members:         WorkspaceMember[]
  currentUserId:   string
  currentUserRole: WorkspaceRole
  workspaceId:     string
  onRemoved:       (userId: string) => void
  onRoleChanged:   (userId: string, role: WorkspaceRole) => void
}

const ROLES: WorkspaceRole[] = ["admin", "agent", "assistant"]

export function MemberList({ members, currentUserId, currentUserRole, workspaceId, onRemoved, onRoleChanged }: Props) {
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const canManage = ["owner", "admin"].includes(currentUserRole)

  async function handleRoleChange(member: WorkspaceMember, role: WorkspaceRole) {
    setLoadingId(member.userId)
    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: member.userId, role }),
      })
      if (res.ok) onRoleChanged(member.userId, role)
    } finally {
      setLoadingId(null)
    }
  }

  async function handleRemove(member: WorkspaceMember) {
    if (!confirm(`¿Eliminar a ${member.displayName ?? member.email ?? "este miembro"} del workspace?`)) return
    setLoadingId(member.userId)
    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/members?userId=${member.userId}`, {
        method: "DELETE",
      })
      if (res.ok) onRemoved(member.userId)
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="space-y-1">
      {members.map((member) => {
        const isMe      = member.userId === currentUserId
        const isOwner   = member.role === "owner"
        const loading   = loadingId === member.userId
        const color     = ROLE_COLORS[member.role]
        const initial   = (member.displayName ?? member.email ?? "?")[0].toUpperCase()

        return (
          <div
            key={member.id}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
            style={{ background: isMe ? "var(--gold-subtle)" : "transparent", border: isMe ? "1px solid var(--gold-dim)" : "1px solid transparent" }}
          >
            {/* Avatar */}
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0"
              style={{ background: `${color}18`, color }}
            >
              {initial}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>
                {member.displayName ?? member.email ?? "Miembro"}
                {isMe && <span className="ml-1.5 text-[10px]" style={{ color: "var(--text-4)" }}>(tú)</span>}
              </p>
              {member.email && member.displayName && (
                <p className="text-xs truncate" style={{ color: "var(--text-4)" }}>{member.email}</p>
              )}
            </div>

            {/* Role */}
            {canManage && !isOwner && !isMe ? (
              <select
                value={member.role}
                onChange={(e) => handleRoleChange(member, e.target.value as WorkspaceRole)}
                disabled={loading}
                className="text-xs rounded-md px-2 py-1 outline-none"
                style={{ background: `${color}15`, color, border: `1px solid ${color}30`, cursor: "pointer" }}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r} style={{ background: "var(--bg)", color: "var(--text-1)" }}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            ) : (
              <span
                className="text-xs px-2 py-1 rounded-md"
                style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}
              >
                {ROLE_LABELS[member.role]}
              </span>
            )}

            {/* Remove */}
            {canManage && !isOwner && !isMe && (
              <button
                onClick={() => handleRemove(member)}
                disabled={loading}
                className="p-1 rounded-md transition-colors"
                style={{ color: "var(--text-4)" }}
                title="Eliminar miembro"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}
