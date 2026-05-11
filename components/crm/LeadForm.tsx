"use client"

import { useState } from "react"
import type { Lead, LeadFormData, LeadStatus } from "@/types/lead"
import { LEAD_STATUS_LABELS, LEAD_STATUS_ORDER } from "@/types/lead"

interface Props {
  initial?: Lead
  onSave:  (data: LeadFormData) => Promise<void>
  onClose: () => void
}

const EMPTY: LeadFormData = {
  name:                 "",
  email:                "",
  phone:                "",
  status:               "new",
  interestType:         "",
  interestCommune:      "",
  budgetMin:            "",
  budgetMax:            "",
  currency:             "UF",
  propertyTypeInterest: "",
  source:               "",
  notes:                "",
}

function leadToForm(lead: Lead): LeadFormData {
  return {
    name:                 lead.name,
    email:                lead.email ?? "",
    phone:                lead.phone ?? "",
    status:               lead.status,
    interestType:         lead.interestType ?? "",
    interestCommune:      lead.interestCommune ?? "",
    budgetMin:            lead.budgetMin?.toString() ?? "",
    budgetMax:            lead.budgetMax?.toString() ?? "",
    currency:             lead.currency,
    propertyTypeInterest: lead.propertyTypeInterest ?? "",
    source:               lead.source ?? "",
    notes:                lead.notes,
  }
}

const inputStyle = {
  background:  "var(--surface-2)",
  border:      "1px solid var(--border)",
  color:       "var(--text-1)",
  borderRadius: "var(--radius-sm)",
}

export default function LeadForm({ initial, onSave, onClose }: Props) {
  const [form, setForm]       = useState<LeadFormData>(initial ? leadToForm(initial) : EMPTY)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState<string | null>(null)

  function set<K extends keyof LeadFormData>(key: K, value: LeadFormData[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) { setError("El nombre es requerido"); return }
    setSaving(true)
    setError(null)
    try {
      await onSave(form)
      onClose()
    } catch (err) {
      setError(String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-lg rounded-[--radius-lg] overflow-hidden"
        style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
            {initial ? "Editar lead" : "Nuevo lead"}
          </h2>
          <button onClick={onClose} style={{ color: "var(--text-4)" }}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Name */}
          <div>
            <label className="block text-xs mb-1.5" style={{ color: "var(--text-3)" }}>Nombre *</label>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="María González"
              className="w-full px-3 h-9 text-sm outline-none focus:border-[var(--gold)]"
              style={inputStyle}
            />
          </div>

          {/* Email + Phone */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs mb-1.5" style={{ color: "var(--text-3)" }}>Email</label>
              <input
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                type="email"
                placeholder="maria@email.com"
                className="w-full px-3 h-9 text-sm outline-none focus:border-[var(--gold)]"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: "var(--text-3)" }}>Teléfono</label>
              <input
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+56 9 1234 5678"
                className="w-full px-3 h-9 text-sm outline-none focus:border-[var(--gold)]"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs mb-1.5" style={{ color: "var(--text-3)" }}>Estado</label>
            <select
              value={form.status}
              onChange={(e) => set("status", e.target.value as LeadStatus)}
              className="w-full px-3 h-9 text-sm outline-none focus:border-[var(--gold)]"
              style={inputStyle}
            >
              {LEAD_STATUS_ORDER.map((s) => (
                <option key={s} value={s}>{LEAD_STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>

          {/* Interest */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs mb-1.5" style={{ color: "var(--text-3)" }}>Operación</label>
              <select
                value={form.interestType}
                onChange={(e) => set("interestType", e.target.value as LeadFormData["interestType"])}
                className="w-full px-3 h-9 text-sm outline-none focus:border-[var(--gold)]"
                style={inputStyle}
              >
                <option value="">Sin especificar</option>
                <option value="buy">Compra</option>
                <option value="rent">Arriendo</option>
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: "var(--text-3)" }}>Comuna de interés</label>
              <input
                value={form.interestCommune}
                onChange={(e) => set("interestCommune", e.target.value)}
                placeholder="Las Condes"
                className="w-full px-3 h-9 text-sm outline-none focus:border-[var(--gold)]"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Budget */}
          <div>
            <label className="block text-xs mb-1.5" style={{ color: "var(--text-3)" }}>Presupuesto</label>
            <div className="flex gap-2">
              <input
                value={form.budgetMin}
                onChange={(e) => set("budgetMin", e.target.value)}
                placeholder="Mínimo"
                type="number"
                className="flex-1 px-3 h-9 text-sm outline-none focus:border-[var(--gold)]"
                style={inputStyle}
              />
              <input
                value={form.budgetMax}
                onChange={(e) => set("budgetMax", e.target.value)}
                placeholder="Máximo"
                type="number"
                className="flex-1 px-3 h-9 text-sm outline-none focus:border-[var(--gold)]"
                style={inputStyle}
              />
              <select
                value={form.currency}
                onChange={(e) => set("currency", e.target.value as "UF" | "CLP")}
                className="px-2 h-9 text-sm outline-none focus:border-[var(--gold)]"
                style={inputStyle}
              >
                <option value="UF">UF</option>
                <option value="CLP">CLP</option>
              </select>
            </div>
          </div>

          {/* Source */}
          <div>
            <label className="block text-xs mb-1.5" style={{ color: "var(--text-3)" }}>Fuente</label>
            <select
              value={form.source}
              onChange={(e) => set("source", e.target.value)}
              className="w-full px-3 h-9 text-sm outline-none focus:border-[var(--gold)]"
              style={inputStyle}
            >
              <option value="">Sin especificar</option>
              <option value="portal_inmobiliario">Portal Inmobiliario</option>
              <option value="yapo">Yapo</option>
              <option value="toctoc">TocToc</option>
              <option value="instagram">Instagram</option>
              <option value="facebook">Facebook</option>
              <option value="referral">Referido</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">Email</option>
              <option value="other">Otro</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs mb-1.5" style={{ color: "var(--text-3)" }}>Notas</label>
            <textarea
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Detalles relevantes sobre el cliente..."
              rows={3}
              className="w-full px-3 py-2 text-sm outline-none focus:border-[var(--gold)] resize-none"
              style={inputStyle}
            />
          </div>

          {error && (
            <p className="text-xs" style={{ color: "#ef4444" }}>{error}</p>
          )}
        </form>

        {/* Footer */}
        <div
          className="flex items-center justify-end gap-2.5 px-5 py-4"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <button
            onClick={onClose}
            className="text-xs px-4 h-8 rounded-[--radius-sm] transition-colors"
            style={{ color: "var(--text-3)", border: "1px solid var(--border)", background: "var(--surface)" }}
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit as unknown as React.MouseEventHandler}
            disabled={saving}
            className="text-xs font-medium px-4 h-8 rounded-[--radius-sm] transition-opacity disabled:opacity-60"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            {saving ? "Guardando..." : initial ? "Guardar cambios" : "Crear lead"}
          </button>
        </div>
      </div>
    </div>
  )
}
