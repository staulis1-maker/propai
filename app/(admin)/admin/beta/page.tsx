"use client"

import { useState, useEffect } from "react"
import type { BetaInvite } from "@/types/admin"

const GOLD   = "#B8956A"
const TEXT1  = "#EAE3D9"
const TEXT2  = "#9E9388"
const TEXT3  = "#625C55"
const TEXT4  = "#3E3A35"
const SURF   = "#181512"
const BORDER = "rgba(255,248,230,0.07)"

const STATUS_COLORS: Record<string, string> = {
  pending:   GOLD,
  used:      "#22c55e",
  expired:   "#6b7280",
  cancelled: "#ef4444",
}

const STATUS_LABELS: Record<string, string> = {
  pending:   "Pendiente",
  used:      "Usado",
  expired:   "Expirado",
  cancelled: "Cancelado",
}

export default function AdminBetaPage() {
  const [invites,  setInvites]  = useState<BetaInvite[]>([])
  const [loading,  setLoading]  = useState(true)
  const [creating, setCreating] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState({ email: "", notes: "" })
  const [copied,   setCopied]   = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const res = await fetch("/api/admin/beta")
    const d   = await res.json()
    setInvites(d.invites ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function createInvite() {
    setCreating(true)
    try {
      const res = await fetch("/api/admin/beta", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email: form.email || undefined, notes: form.notes || undefined }),
      })
      const d = await res.json()
      if (d.invite) {
        setInvites((prev) => [d.invite, ...prev])
        setForm({ email: "", notes: "" })
        setShowForm(false)
      }
    } finally {
      setCreating(false)
    }
  }

  async function cancelInvite(id: string) {
    await fetch("/api/admin/beta", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ action: "cancel", id }),
    })
    setInvites((prev) => prev.map((i) => i.id === id ? { ...i, status: "cancelled" } : i))
  }

  function copyToken(token: string) {
    navigator.clipboard.writeText(token)
    setCopied(token)
    setTimeout(() => setCopied(null), 2000)
  }

  const pending = invites.filter((i) => i.status === "pending").length
  const used    = invites.filter((i) => i.status === "used").length

  return (
    <div className="px-8 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-[10px] uppercase tracking-widest mb-1 font-semibold" style={{ color: TEXT4, letterSpacing: "0.14em" }}>
            Control de acceso
          </p>
          <h1 className="text-2xl font-semibold" style={{ color: TEXT1 }}>
            Beta Access
          </h1>
          <p className="text-xs mt-1" style={{ color: TEXT3 }}>
            {pending} activos · {used} usados
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium"
          style={{ background: GOLD, color: "#111009" }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Crear invite
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div
          className="rounded-xl p-5 mb-5"
          style={{ background: SURF, border: `1px solid ${GOLD}30` }}
        >
          <p className="text-sm font-semibold mb-4" style={{ color: TEXT1 }}>Nuevo invite de beta</p>
          <div className="space-y-3">
            <input
              type="email"
              placeholder="Email (opcional — asigna a usuario específico)"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full rounded-xl text-sm px-4 py-2.5"
              style={{ background: "#111009", border: `1px solid ${BORDER}`, color: TEXT1, outline: "none" }}
            />
            <textarea
              placeholder="Notas internas (opcional)"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              rows={2}
              className="w-full rounded-xl text-sm px-4 py-2.5 resize-none"
              style={{ background: "#111009", border: `1px solid ${BORDER}`, color: TEXT1, outline: "none" }}
            />
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setShowForm(false)}
              className="flex-1 py-2 rounded-xl text-sm"
              style={{ background: "rgba(255,255,255,0.04)", color: TEXT3, border: `1px solid ${BORDER}` }}
            >
              Cancelar
            </button>
            <button
              onClick={createInvite}
              disabled={creating}
              className="flex-1 py-2 rounded-xl text-sm font-medium"
              style={{ background: GOLD, color: "#111009", opacity: creating ? 0.7 : 1 }}
            >
              {creating ? "Creando..." : "Crear token"}
            </button>
          </div>
        </div>
      )}

      {/* Invites table */}
      <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${BORDER}` }}>
        <div
          className="grid text-[10px] uppercase tracking-widest font-semibold px-5 py-3"
          style={{
            gridTemplateColumns: "1.5fr 2fr 1fr 1fr 1fr",
            background: "#111009",
            color: TEXT4,
            letterSpacing: "0.12em",
            borderBottom: `1px solid ${BORDER}`,
          }}
        >
          <div>Token</div>
          <div>Email / Notas</div>
          <div>Estado</div>
          <div>Creado</div>
          <div>Acción</div>
        </div>

        {loading ? (
          <div className="py-12 text-center" style={{ background: SURF }}>
            <p className="text-sm" style={{ color: TEXT3 }}>Cargando...</p>
          </div>
        ) : invites.length === 0 ? (
          <div className="py-12 text-center" style={{ background: SURF }}>
            <p className="text-sm" style={{ color: TEXT3 }}>Sin invites creados aún</p>
          </div>
        ) : (
          <div style={{ background: SURF }}>
            {invites.map((inv, i) => {
              const sc = STATUS_COLORS[inv.status] ?? TEXT3
              return (
                <div
                  key={inv.id}
                  className="grid items-center px-5 py-3.5"
                  style={{
                    gridTemplateColumns: "1.5fr 2fr 1fr 1fr 1fr",
                    borderTop: i > 0 ? `1px solid ${BORDER}` : "none",
                    opacity:   inv.status === "cancelled" ? 0.45 : 1,
                  }}
                >
                  {/* Token */}
                  <div className="flex items-center gap-2">
                    <code className="text-xs font-mono" style={{ color: GOLD }}>
                      {inv.token}
                    </code>
                    <button
                      onClick={() => copyToken(inv.token)}
                      className="text-[10px] px-1.5 py-0.5 rounded"
                      style={{ background: `${GOLD}10`, color: copied === inv.token ? "#22c55e" : GOLD }}
                    >
                      {copied === inv.token ? "✓" : "Copiar"}
                    </button>
                  </div>

                  {/* Email / Notes */}
                  <div>
                    {inv.email && (
                      <p className="text-xs truncate" style={{ color: TEXT2 }}>{inv.email}</p>
                    )}
                    {inv.notes && (
                      <p className="text-[10px] truncate" style={{ color: TEXT3 }}>{inv.notes}</p>
                    )}
                    {!inv.email && !inv.notes && (
                      <p className="text-[10px]" style={{ color: TEXT4 }}>Sin asignar</p>
                    )}
                  </div>

                  {/* Status */}
                  <div>
                    <span
                      className="text-[10px] font-semibold px-2 py-1 rounded"
                      style={{ background: `${sc}15`, color: sc }}
                    >
                      {STATUS_LABELS[inv.status]}
                    </span>
                  </div>

                  {/* Created */}
                  <div>
                    <p className="text-xs" style={{ color: TEXT3 }}>
                      {new Date(inv.createdAt).toLocaleDateString("es-CL", { day: "numeric", month: "short" })}
                    </p>
                  </div>

                  {/* Action */}
                  <div>
                    {inv.status === "pending" && (
                      <button
                        onClick={() => cancelInvite(inv.id)}
                        className="text-[10px] px-2 py-1 rounded"
                        style={{ background: "rgba(239,68,68,0.08)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.15)" }}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Info */}
      <div
        className="mt-5 rounded-xl p-4"
        style={{ background: `${GOLD}08`, border: `1px solid ${GOLD}20` }}
      >
        <p className="text-xs" style={{ color: TEXT2 }}>
          Los tokens de beta expiran a los 30 días. Copia el token y envíalo al usuario por email.
          El usuario lo ingresa durante el registro para activar su cuenta.
        </p>
      </div>
    </div>
  )
}
