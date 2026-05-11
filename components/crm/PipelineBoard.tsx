"use client"

import { useState, useCallback } from "react"
import type { Lead, LeadStatus } from "@/types/lead"
import { LEAD_STATUS_LABELS, LEAD_STATUS_ORDER, LEAD_STATUS_COLORS } from "@/types/lead"
import type { LeadFormData } from "@/types/lead"
import LeadCard from "./LeadCard"
import LeadForm from "./LeadForm"
import { AlmaCrmInsights } from "./AlmaCrmInsights"

interface Props {
  initialLeads: Lead[]
}

export default function PipelineBoard({ initialLeads }: Props) {
  const [leads, setLeads]         = useState<Lead[]>(initialLeads)
  const [showForm, setShowForm]   = useState(false)
  const [editingLead, setEditing] = useState<Lead | null>(null)
  const [dragging, setDragging]   = useState<string | null>(null)
  const [dragOver, setDragOver]   = useState<LeadStatus | null>(null)
  const [search, setSearch]       = useState("")

  const filtered = search.trim()
    ? leads.filter((l) =>
        l.name.toLowerCase().includes(search.toLowerCase()) ||
        l.email?.toLowerCase().includes(search.toLowerCase()) ||
        l.interestCommune?.toLowerCase().includes(search.toLowerCase())
      )
    : leads

  const byStatus = LEAD_STATUS_ORDER.reduce((acc, status) => {
    acc[status] = filtered.filter((l) => l.status === status)
    return acc
  }, {} as Record<LeadStatus, Lead[]>)

  // ── Drag and drop ───────────────────────────────────────────────

  function handleDragStart(e: React.DragEvent, leadId: string) {
    setDragging(leadId)
    e.dataTransfer.effectAllowed = "move"
  }

  function handleDragOver(e: React.DragEvent, status: LeadStatus) {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setDragOver(status)
  }

  function handleDrop(e: React.DragEvent, status: LeadStatus) {
    e.preventDefault()
    setDragOver(null)
    if (!dragging) return
    const lead = leads.find((l) => l.id === dragging)
    if (!lead || lead.status === status) { setDragging(null); return }

    // Optimistic update
    setLeads((prev) => prev.map((l) => l.id === dragging ? { ...l, status } : l))
    setDragging(null)

    fetch(`/api/leads/${dragging}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch(() => {
      // Revert on error
      setLeads((prev) => prev.map((l) => l.id === lead.id ? lead : l))
    })
  }

  // ── CRUD ─────────────────────────────────────────────────────────

  const handleCreate = useCallback(async (form: LeadFormData) => {
    const res  = await fetch("/api/leads", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? "Error creando lead")
    setLeads((prev) => [data.lead, ...prev])
  }, [])

  const handleUpdate = useCallback(async (form: LeadFormData) => {
    if (!editingLead) return
    const res  = await fetch(`/api/leads/${editingLead.id}`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? "Error actualizando lead")
    setLeads((prev) => prev.map((l) => l.id === editingLead.id ? data.lead : l))
  }, [editingLead])

  function handleDeleteLead(leadId: string) {
    if (!confirm("¿Eliminar este lead?")) return
    setLeads((prev) => prev.filter((l) => l.id !== leadId))
    fetch(`/api/leads/${leadId}`, { method: "DELETE" }).catch(() => {
      // Silent — RLS will protect anyway
    })
  }

  return (
    <div>
      {/* Alma CRM Insights */}
      <AlmaCrmInsights leads={leads} />

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div
          className="flex items-center gap-2 flex-1 max-w-xs px-3 h-9 rounded-[--radius-sm]"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <svg className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--text-4)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar leads..."
            className="flex-1 text-sm bg-transparent outline-none"
            style={{ color: "var(--text-1)" }}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: "var(--text-4)" }}>
            {leads.length} lead{leads.length !== 1 ? "s" : ""}
          </span>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 text-xs font-medium px-3 h-9 rounded-[--radius-sm] transition-opacity hover:opacity-90"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Nuevo lead
          </button>
        </div>
      </div>

      {/* Kanban columns */}
      <div className="flex gap-3 overflow-x-auto pb-4" style={{ minHeight: "60vh" }}>
        {LEAD_STATUS_ORDER.map((status) => {
          const colLeads  = byStatus[status]
          const isOver    = dragOver === status
          const statusColor = LEAD_STATUS_COLORS[status]

          return (
            <div
              key={status}
              className="flex flex-col rounded-[--radius-lg] shrink-0 transition-colors duration-150"
              style={{
                width:      "220px",
                background: isOver ? "var(--gold-trace)" : "var(--surface-2)",
                border:     `1px solid ${isOver ? "var(--gold-dim)" : "var(--border)"}`,
                padding:    "12px",
              }}
              onDragOver={(e) => handleDragOver(e, status)}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => handleDrop(e, status)}
            >
              {/* Column header */}
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full" style={{ background: statusColor }} />
                <p className="text-xs font-medium flex-1" style={{ color: "var(--text-2)" }}>
                  {LEAD_STATUS_LABELS[status]}
                </p>
                <span
                  className="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                  style={{ background: "var(--surface)", color: "var(--text-4)", border: "1px solid var(--border)" }}
                >
                  {colLeads.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 space-y-2">
                {colLeads.map((lead) => (
                  <div key={lead.id} className="group/card relative">
                    <LeadCard lead={lead} onDragStart={handleDragStart} />
                    {/* Edit/delete hover actions */}
                    <div className="absolute top-2 right-2 hidden group-hover/card:flex gap-1">
                      <button
                        onClick={() => setEditing(lead)}
                        className="w-5 h-5 rounded flex items-center justify-center transition-colors"
                        style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-4)" }}
                      >
                        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteLead(lead.id)}
                        className="w-5 h-5 rounded flex items-center justify-center transition-colors"
                        style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "#ef4444" }}
                      >
                        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}

                {colLeads.length === 0 && (
                  <div
                    className="h-16 rounded-lg flex items-center justify-center border-dashed"
                    style={{ border: "1px dashed var(--border-2)", color: "var(--text-4)" }}
                  >
                    <p className="text-xs">Arrastra aquí</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Modals */}
      {showForm && (
        <LeadForm onSave={handleCreate} onClose={() => setShowForm(false)} />
      )}
      {editingLead && (
        <LeadForm
          initial={editingLead}
          onSave={handleUpdate}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
