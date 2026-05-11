"use client"

import { useState, useEffect } from "react"
import type { Appointment, AppointmentType, AppointmentStatus } from "@/types/calendar"
import { APPT_TYPE_LABELS, APPT_TYPE_COLORS } from "@/types/calendar"
import type { Lead } from "@/types/lead"

interface Props {
  open:        boolean
  initial?:    Partial<Appointment> & { startAt?: string }
  leads?:      Lead[]
  onSave:      (data: Record<string, unknown>) => Promise<void>
  onDelete?:   () => Promise<void>
  onClose:     () => void
}

const TYPES: AppointmentType[] = ["visit", "meeting", "call", "followup", "task", "block"]
const DURATIONS = [15, 30, 45, 60, 90, 120, 180]

function toLocalInputValue(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function addMinutes(iso: string, min: number): string {
  return new Date(new Date(iso).getTime() + min * 60000).toISOString()
}

export function AppointmentModal({ open, initial, leads = [], onSave, onDelete, onClose }: Props) {
  const isEdit = !!initial?.id

  const defaultStart = initial?.startAt ?? new Date().toISOString()
  const defaultEnd   = initial?.endAt   ?? addMinutes(defaultStart, 60)

  const [title,    setTitle]    = useState(initial?.title    ?? "")
  const [type,     setType]     = useState<AppointmentType>(initial?.type ?? "meeting")
  const [startAt,  setStartAt]  = useState(toLocalInputValue(defaultStart))
  const [duration, setDuration] = useState(initial?.durationMin ?? 60)
  const [location, setLocation] = useState(initial?.location  ?? "")
  const [notes,    setNotes]    = useState(initial?.notes     ?? "")
  const [leadId,   setLeadId]   = useState(initial?.leadId    ?? "")
  const [saving,   setSaving]   = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (open) {
      setTitle(initial?.title    ?? "")
      setType(initial?.type      ?? "meeting")
      setStartAt(toLocalInputValue(initial?.startAt ?? defaultStart))
      setDuration(initial?.durationMin ?? 60)
      setLocation(initial?.location    ?? "")
      setNotes(initial?.notes          ?? "")
      setLeadId(initial?.leadId        ?? "")
    }
  }, [open, initial?.id])

  if (!open) return null

  const color = APPT_TYPE_COLORS[type]

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    try {
      const start = new Date(startAt).toISOString()
      const end   = addMinutes(start, duration)
      await onSave({
        title:       title.trim(),
        type,
        startAt:     start,
        endAt:       end,
        durationMin: duration,
        leadId:      leadId || null,
        location:    location || null,
        notes:       notes || null,
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!onDelete || !confirm("¿Eliminar esta cita?")) return
    setDeleting(true)
    try { await onDelete() } finally { setDeleting(false) }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", background: "var(--bg)", border: "1px solid var(--border)",
    color: "var(--text-1)", borderRadius: 8, fontSize: 13, padding: "8px 12px", outline: "none",
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.65)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: "var(--bg)",
          border:     "1px solid var(--border)",
          boxShadow:  "0 24px 60px rgba(0,0,0,0.5)",
        }}
      >
        {/* Color strip */}
        <div className="h-1" style={{ background: color }} />

        {/* Header */}
        <div className="px-5 pt-4 pb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
            {isEdit ? "Editar cita" : "Nueva cita"}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg" style={{ color: "var(--text-4)" }}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSave} className="px-5 pb-5 space-y-3">
          {/* Type selector */}
          <div className="flex gap-1.5 flex-wrap">
            {TYPES.map((t) => {
              const tc = APPT_TYPE_COLORS[t]
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className="text-xs px-2.5 py-1.5 rounded-lg transition-all"
                  style={{
                    background: type === t ? `${tc}20` : "var(--surface)",
                    color:      type === t ? tc : "var(--text-3)",
                    border:     `1px solid ${type === t ? `${tc}40` : "var(--border)"}`,
                    fontWeight: type === t ? 500 : 400,
                  }}
                >
                  {APPT_TYPE_LABELS[t]}
                </button>
              )
            })}
          </div>

          {/* Title */}
          <input
            type="text"
            placeholder="Título de la cita"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
            style={inputStyle}
          />

          {/* Date/time + duration */}
          <div className="flex gap-2">
            <input
              type="datetime-local"
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
              required
              style={{ ...inputStyle, flex: 1 }}
            />
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              style={{ ...inputStyle, width: "auto", cursor: "pointer" }}
            >
              {DURATIONS.map((d) => (
                <option key={d} value={d}>
                  {d < 60 ? `${d}min` : `${d / 60}h`}
                </option>
              ))}
            </select>
          </div>

          {/* Lead */}
          {leads.length > 0 && (
            <select
              value={leadId}
              onChange={(e) => setLeadId(e.target.value)}
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              <option value="">Sin lead asociado</option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          )}

          {/* Location */}
          <input
            type="text"
            placeholder="Ubicación (opcional)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            style={inputStyle}
          />

          {/* Notes */}
          <textarea
            placeholder="Notas (opcional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            style={{ ...inputStyle, resize: "none" }}
          />

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            {isEdit && onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="px-3 py-2 rounded-lg text-sm"
                style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}
              >
                {deleting ? "..." : "Eliminar"}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg text-sm"
              style={{ background: "var(--surface)", color: "var(--text-2)", border: "1px solid var(--border)" }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="flex-1 py-2 rounded-lg text-sm font-medium transition-opacity"
              style={{ background: color, color: "#111009", opacity: saving ? 0.7 : 1 }}
            >
              {saving ? "Guardando..." : isEdit ? "Guardar" : "Crear cita"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
