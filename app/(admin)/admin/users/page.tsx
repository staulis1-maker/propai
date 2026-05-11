"use client"

import { useState, useEffect, useCallback } from "react"
import type { AdminUser } from "@/types/admin"

const GOLD   = "#B8956A"
const TEXT1  = "#EAE3D9"
const TEXT2  = "#9E9388"
const TEXT3  = "#625C55"
const TEXT4  = "#3E3A35"
const SURF   = "#181512"
const BORDER = "rgba(255,248,230,0.07)"

const PLAN_COLORS = { starter: "#6b7280", pro: "#22c55e" }

export default function AdminUsersPage() {
  const [users,    setUsers]    = useState<AdminUser[]>([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState("")
  const [working,  setWorking]  = useState<string | null>(null) // userId of in-progress action

  const load = useCallback(async (q?: string) => {
    setLoading(true)
    try {
      const url = `/api/admin/users${q ? `?search=${encodeURIComponent(q)}` : ""}`
      const res = await fetch(url)
      const d   = await res.json()
      setUsers(d.users ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function action(userId: string, act: "changePlan" | "resetUsage" | "suspend", plan?: "starter" | "pro") {
    setWorking(userId)
    try {
      await fetch(`/api/admin/users/${userId}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ action: act, plan }),
      })
      await load(search || undefined)
    } finally {
      setWorking(null)
    }
  }

  const filtered = users.filter((u) =>
    !search ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.displayName ?? "").toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <p className="text-[10px] uppercase tracking-widest mb-1 font-semibold" style={{ color: TEXT4, letterSpacing: "0.14em" }}>
          Gestión de usuarios
        </p>
        <h1 className="text-2xl font-semibold" style={{ color: TEXT1 }}>
          Usuarios ({users.length})
        </h1>
      </div>

      {/* Search */}
      <div className="mb-5 flex gap-3">
        <input
          type="text"
          placeholder="Buscar por email o nombre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-xl text-sm px-4 py-2.5"
          style={{
            background: SURF,
            border:     `1px solid ${BORDER}`,
            color:      TEXT1,
            outline:    "none",
          }}
        />
        <button
          onClick={() => load(search || undefined)}
          className="px-4 py-2.5 rounded-xl text-sm font-medium"
          style={{ background: `${GOLD}15`, color: GOLD, border: `1px solid ${GOLD}25` }}
        >
          Buscar
        </button>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${BORDER}` }}>
        {/* Header */}
        <div
          className="grid text-[10px] uppercase tracking-widest font-semibold px-5 py-3"
          style={{
            gridTemplateColumns: "2fr 1fr 1.5fr 1fr 1.2fr",
            background: "#111009",
            color: TEXT4,
            letterSpacing: "0.12em",
            borderBottom: `1px solid ${BORDER}`,
          }}
        >
          <div>Usuario</div>
          <div>Plan</div>
          <div>Uso mensual</div>
          <div>Registro</div>
          <div>Acciones</div>
        </div>

        {loading ? (
          <div className="py-12 text-center" style={{ background: SURF }}>
            <p className="text-sm" style={{ color: TEXT3 }}>Cargando...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center" style={{ background: SURF }}>
            <p className="text-sm" style={{ color: TEXT3 }}>Sin usuarios</p>
          </div>
        ) : (
          <div style={{ background: SURF }}>
            {filtered.map((user, i) => {
              const usagePct = Math.min(100, Math.round((user.usedThisMonth / (user.monthlyLimit || 10)) * 100))
              const isWorking = working === user.id
              return (
                <div
                  key={user.id}
                  className="grid items-center px-5 py-3.5"
                  style={{
                    gridTemplateColumns: "2fr 1fr 1.5fr 1fr 1.2fr",
                    borderTop: i > 0 ? `1px solid ${BORDER}` : "none",
                  }}
                >
                  {/* User */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                      style={{ background: `${GOLD}15`, color: GOLD }}
                    >
                      {(user.displayName ?? user.email)[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate" style={{ color: TEXT1 }}>
                        {user.displayName ?? user.email}
                      </p>
                      {user.displayName && (
                        <p className="text-[10px] truncate" style={{ color: TEXT3 }}>{user.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Plan */}
                  <div>
                    <span
                      className="text-[10px] font-semibold px-2 py-1 rounded uppercase"
                      style={{
                        background: `${PLAN_COLORS[user.plan as keyof typeof PLAN_COLORS] ?? "#6b7280"}15`,
                        color:       PLAN_COLORS[user.plan as keyof typeof PLAN_COLORS] ?? "#6b7280",
                      }}
                    >
                      {user.plan}
                    </span>
                  </div>

                  {/* Usage */}
                  <div>
                    <p className="text-xs mb-1" style={{ color: TEXT2 }}>
                      {user.usedThisMonth} / {user.monthlyLimit}
                    </p>
                    <div className="h-1 rounded-full" style={{ background: "#201D18", width: 80 }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width:   `${usagePct}%`,
                          background: usagePct >= 90 ? "#ef4444" : GOLD,
                        }}
                      />
                    </div>
                  </div>

                  {/* Date */}
                  <div>
                    <p className="text-xs" style={{ color: TEXT3 }}>
                      {new Date(user.createdAt).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "2-digit" })}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5">
                    {isWorking ? (
                      <span className="text-xs" style={{ color: TEXT3 }}>...</span>
                    ) : (
                      <>
                        <button
                          onClick={() => action(user.id, "changePlan", user.plan === "pro" ? "starter" : "pro")}
                          className="text-[10px] px-2 py-1 rounded"
                          style={{ background: `${GOLD}10`, color: GOLD, border: `1px solid ${GOLD}20` }}
                        >
                          {user.plan === "pro" ? "→ Starter" : "→ Pro"}
                        </button>
                        <button
                          onClick={() => action(user.id, "resetUsage")}
                          className="text-[10px] px-2 py-1 rounded"
                          style={{ background: "rgba(255,255,255,0.04)", color: TEXT3, border: `1px solid ${BORDER}` }}
                        >
                          Reset uso
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
