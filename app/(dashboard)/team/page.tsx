"use client"

import { Suspense, useState, useEffect, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import type { Workspace, WorkspaceMember, WorkspaceInvite, WorkspaceRole, ActivityEvent } from "@/types/workspace"
import { ROLE_LABELS, ROLE_COLORS, ROLE_PERMISSIONS } from "@/types/workspace"
import { MemberList }      from "@/components/workspace/MemberList"
import { InviteForm }      from "@/components/workspace/InviteForm"
import { ActivityFeed }    from "@/components/workspace/ActivityFeed"
import { TeamAnalytics }   from "@/components/workspace/TeamAnalytics"
import { AlmaTeamInsights } from "@/components/workspace/AlmaTeamInsights"

type Tab = "members" | "activity" | "analytics"

const AVATAR_COLORS = ["#c9a96e", "#3b82f6", "#22c55e", "#8b5cf6", "#ef4444", "#f59e0b"]

/* ─── Create Workspace Modal ─────────────────────────────────── */
function CreateWorkspaceModal({ onCreated, onClose }: {
  onCreated: (ws: Workspace) => void
  onClose:   () => void
}) {
  const [name, setName]       = useState("")
  const [color, setColor]     = useState(AVATAR_COLORS[0])
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/workspaces", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name: name.trim(), avatarColor: color }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      onCreated(data.workspace)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creando workspace")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
      <div
        className="w-full max-w-sm rounded-2xl p-6"
        style={{ background: "var(--bg)", border: "1px solid var(--border)" }}
      >
        <h2 className="text-base font-semibold mb-4" style={{ color: "var(--text-1)" }}>Nuevo workspace</h2>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-xs mb-1.5 block" style={{ color: "var(--text-3)" }}>Nombre del equipo</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Equipo Las Condes"
              autoFocus
              style={{
                width: "100%", background: "var(--surface)", border: "1px solid var(--border)",
                color: "var(--text-1)", borderRadius: 8, fontSize: 13, padding: "8px 12px", outline: "none",
              }}
            />
          </div>

          <div>
            <label className="text-xs mb-1.5 block" style={{ color: "var(--text-3)" }}>Color del workspace</label>
            <div className="flex gap-2">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="w-7 h-7 rounded-full transition-transform"
                  style={{
                    background: c,
                    transform: color === c ? "scale(1.25)" : "scale(1)",
                    boxShadow: color === c ? `0 0 0 2px var(--bg), 0 0 0 4px ${c}` : "none",
                  }}
                />
              ))}
            </div>
          </div>

          {error && <p className="text-xs" style={{ color: "#ef4444" }}>{error}</p>}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg text-sm"
              style={{ background: "var(--surface)", color: "var(--text-2)", border: "1px solid var(--border)" }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="flex-1 px-4 py-2 rounded-lg text-sm font-medium"
              style={{ background: "var(--gold)", color: "#111009", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Creando..." : "Crear workspace"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Page ───────────────────────────────────────────────────── */
function TeamPageContent() {
  const searchParams = useSearchParams()

  const [workspaces, setWorkspaces]     = useState<Workspace[]>([])
  const [activeWs, setActiveWs]         = useState<Workspace | null>(null)
  const [members, setMembers]           = useState<WorkspaceMember[]>([])
  const [invites, setInvites]           = useState<WorkspaceInvite[]>([])
  const [events, setEvents]             = useState<ActivityEvent[]>([])
  const [tab, setTab]                   = useState<Tab>("members")
  const [showCreate, setShowCreate]     = useState(searchParams.get("new") === "1")
  const [showInvite, setShowInvite]     = useState(false)
  const [loadingWs, setLoadingWs]       = useState(true)
  const [loadingData, setLoadingData]   = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string>("")

  // Load workspaces
  useEffect(() => {
    setLoadingWs(true)
    fetch("/api/workspaces")
      .then((r) => r.json())
      .then((d) => {
        setWorkspaces(d.workspaces ?? [])
        if (d.workspaces?.length > 0) setActiveWs(d.workspaces[0])
        setLoadingWs(false)
      })
      .catch(() => setLoadingWs(false))

    // Get current user id from session
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => { if (d.userId) setCurrentUserId(d.userId) })
      .catch(() => {})
  }, [])

  // Load workspace data when active changes
  const loadWorkspaceData = useCallback(async (ws: Workspace) => {
    setLoadingData(true)
    try {
      const [membersRes, invitesRes, activityRes] = await Promise.all([
        fetch(`/api/workspaces/${ws.id}/members`),
        fetch(`/api/workspaces/${ws.id}/invite`),
        fetch(`/api/workspaces/${ws.id}/activity`),
      ])
      const [membersData, invitesData, activityData] = await Promise.all([
        membersRes.json(), invitesRes.json(), activityRes.json(),
      ])
      setMembers(membersData.members ?? [])
      setInvites(invitesData.invites ?? [])
      setEvents(activityData.events  ?? [])
    } finally {
      setLoadingData(false)
    }
  }, [])

  useEffect(() => {
    if (activeWs) loadWorkspaceData(activeWs)
  }, [activeWs?.id])

  const currentRole = activeWs?.currentUserRole ?? "agent"
  const perms       = ROLE_PERMISSIONS[currentRole]

  // ── empty state
  if (!loadingWs && workspaces.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        {showCreate && (
          <CreateWorkspaceModal
            onCreated={(ws) => {
              setWorkspaces([ws])
              setActiveWs(ws)
              setShowCreate(false)
            }}
            onClose={() => setShowCreate(false)}
          />
        )}
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
          style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}
        >
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="var(--gold)" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold mb-1.5" style={{ color: "var(--text-1)" }}>Sin workspaces todavía</h2>
        <p className="text-sm text-center mb-6 max-w-xs" style={{ color: "var(--text-3)" }}>
          Crea un workspace para compartir leads, fichas y conversaciones con tu equipo.
        </p>
        <button
          onClick={() => setShowCreate(true)}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold"
          style={{ background: "var(--gold)", color: "#111009" }}
        >
          Crear workspace
        </button>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto" style={{ animation: "fade-in-up 0.3s ease-out" }}>
      {showCreate && (
        <CreateWorkspaceModal
          onCreated={(ws) => {
            setWorkspaces((p) => [ws, ...p])
            setActiveWs(ws)
            setShowCreate(false)
          }}
          onClose={() => setShowCreate(false)}
        />
      )}

      {/* ── Header */}
      <div className="px-8 pt-7 pb-5 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: "var(--text-1)" }}>Equipo</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-4)" }}>
            Gestiona workspaces, miembros e invitaciones
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
          style={{ background: "var(--gold)", color: "#111009" }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Nuevo workspace
        </button>
      </div>

      <div className="px-8 space-y-5 pb-10">
        {/* ── Workspace selector tabs */}
        {workspaces.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {workspaces.map((ws) => (
              <button
                key={ws.id}
                onClick={() => setActiveWs(ws)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm shrink-0 transition-all"
                style={{
                  background: activeWs?.id === ws.id ? "var(--gold-subtle)" : "var(--surface)",
                  border:     `1px solid ${activeWs?.id === ws.id ? "var(--gold-dim)" : "var(--border)"}`,
                  color:      activeWs?.id === ws.id ? "var(--gold)" : "var(--text-2)",
                }}
              >
                <div
                  className="w-4 h-4 rounded-sm shrink-0"
                  style={{ background: ws.avatarColor }}
                />
                {ws.name}
                <span className="text-[10px] px-1.5 py-0.5 rounded-md" style={{ background: `${ROLE_COLORS[ws.currentUserRole ?? "agent"]}18`, color: ROLE_COLORS[ws.currentUserRole ?? "agent"] }}>
                  {ROLE_LABELS[ws.currentUserRole ?? "agent"]}
                </span>
              </button>
            ))}
          </div>
        )}

        {activeWs && (
          <>
            {/* ── Alma insights */}
            <AlmaTeamInsights members={members} events={events} />

            {/* ── Tabs */}
            <div className="flex gap-1" style={{ borderBottom: "1px solid var(--border)", paddingBottom: 0 }}>
              {(["members", "activity", "analytics"] as Tab[]).map((t) => {
                const labels: Record<Tab, string> = { members: "Miembros", activity: "Actividad", analytics: "Analytics" }
                return (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className="px-4 py-2.5 text-sm transition-colors relative"
                    style={{
                      color:       tab === t ? "var(--gold)" : "var(--text-3)",
                      fontWeight:  tab === t ? 500 : 400,
                      borderBottom: tab === t ? "2px solid var(--gold)" : "2px solid transparent",
                      marginBottom: -1,
                    }}
                  >
                    {labels[t]}
                    {t === "members" && members.length > 0 && (
                      <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: "var(--surface)", color: "var(--text-4)" }}>
                        {members.length}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* ── Members tab */}
            {tab === "members" && (
              <div className="space-y-5">
                {/* Members */}
                <div
                  className="rounded-[--radius-lg] p-5"
                  style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
                >
                  <p className="text-[10px] uppercase tracking-widest mb-4 font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
                    Miembros del equipo
                  </p>
                  {loadingData ? (
                    <div className="space-y-2">
                      {[1,2,3].map((i) => (
                        <div key={i} className="h-10 rounded-lg animate-pulse" style={{ background: "var(--border)" }} />
                      ))}
                    </div>
                  ) : (
                    <MemberList
                      members={members}
                      currentUserId={currentUserId}
                      currentUserRole={currentRole}
                      workspaceId={activeWs.id}
                      onRemoved={(userId) => setMembers((p) => p.filter((m) => m.userId !== userId))}
                      onRoleChanged={(userId, role) => setMembers((p) => p.map((m) => m.userId === userId ? { ...m, role } : m))}
                    />
                  )}
                </div>

                {/* Pending invites */}
                {(perms.canInvite || invites.length > 0) && (
                  <div
                    className="rounded-[--radius-lg] p-5"
                    style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
                        Invitaciones pendientes {invites.length > 0 && `(${invites.length})`}
                      </p>
                      {perms.canInvite && (
                        <button
                          onClick={() => setShowInvite((p) => !p)}
                          className="text-xs flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors"
                          style={{
                            background: showInvite ? "var(--gold-subtle)" : "transparent",
                            color: showInvite ? "var(--gold)" : "var(--text-3)",
                            border: "1px solid var(--border)",
                          }}
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                          </svg>
                          Invitar
                        </button>
                      )}
                    </div>

                    {showInvite && perms.canInvite && (
                      <div className="mb-4 pb-4" style={{ borderBottom: "1px solid var(--border)" }}>
                        <InviteForm
                          workspaceId={activeWs.id}
                          onInvited={(invite) => {
                            setInvites((p) => [invite, ...p])
                            setShowInvite(false)
                          }}
                        />
                      </div>
                    )}

                    {invites.length === 0 ? (
                      <p className="text-sm" style={{ color: "var(--text-4)" }}>Sin invitaciones pendientes</p>
                    ) : (
                      <div className="space-y-2">
                        {invites.map((invite) => (
                          <div
                            key={invite.id}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                            style={{ background: "var(--bg)", border: "1px solid var(--border)" }}
                          >
                            <div
                              className="w-7 h-7 rounded-full flex items-center justify-center text-xs"
                              style={{ background: "var(--border)", color: "var(--text-3)" }}
                            >
                              @
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate" style={{ color: "var(--text-1)" }}>{invite.email}</p>
                              <p className="text-[11px]" style={{ color: "var(--text-4)" }}>
                                Expira {new Date(invite.expiresAt).toLocaleDateString("es-CL")}
                              </p>
                            </div>
                            <span
                              className="text-[10px] px-2 py-0.5 rounded-md"
                              style={{ background: `${ROLE_COLORS[invite.role]}15`, color: ROLE_COLORS[invite.role] }}
                            >
                              {ROLE_LABELS[invite.role]}
                            </span>
                            {perms.canInvite && (
                              <button
                                onClick={async () => {
                                  await fetch(`/api/workspaces/${activeWs.id}/invite?inviteId=${invite.id}`, { method: "DELETE" })
                                  setInvites((p) => p.filter((i) => i.id !== invite.id))
                                }}
                                className="p-1 rounded-md"
                                style={{ color: "var(--text-4)" }}
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Invite link hint */}
                    {perms.canInvite && invites.length > 0 && (
                      <p className="text-xs mt-3" style={{ color: "var(--text-4)" }}>
                        Comparte el link de invitación directamente con el miembro invitado.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ── Activity tab */}
            {tab === "activity" && (
              <div
                className="rounded-[--radius-lg] p-5"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <p className="text-[10px] uppercase tracking-widest mb-4 font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
                  Actividad reciente
                </p>
                <ActivityFeed events={events} loading={loadingData} />
              </div>
            )}

            {/* ── Analytics tab */}
            {tab === "analytics" && (
              <div
                className="rounded-[--radius-lg] p-5"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <p className="text-[10px] uppercase tracking-widest mb-4 font-semibold" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
                  Analytics del equipo
                </p>
                <TeamAnalytics members={members} events={events} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function TeamPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--gold)" }} />
      </div>
    }>
      <TeamPageContent />
    </Suspense>
  )
}
