"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import type { Lead, LeadNote } from "@/types/lead"
import type { Task, TaskFormData } from "@/types/task"
import { LEAD_STATUS_LABELS, LEAD_STATUS_ORDER, LEAD_STATUS_COLORS } from "@/types/lead"
import LeadForm from "@/components/crm/LeadForm"
import { TaskList } from "@/components/crm/TaskList"
import { AlmaCrmInsights } from "@/components/crm/AlmaCrmInsights"
import type { LeadFormData } from "@/types/lead"

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("es-CL", {
    day:   "numeric",
    month: "long",
    year:  "numeric",
    hour:  "2-digit",
    minute: "2-digit",
  })
}

function formatBudget(lead: Lead): string {
  if (!lead.budgetMin && !lead.budgetMax) return "Sin especificar"
  const c = lead.currency
  if (lead.budgetMin && lead.budgetMax)
    return `${lead.budgetMin.toLocaleString("es-CL")} – ${lead.budgetMax.toLocaleString("es-CL")} ${c}`
  if (lead.budgetMax) return `Hasta ${lead.budgetMax.toLocaleString("es-CL")} ${c}`
  return `Desde ${lead.budgetMin!.toLocaleString("es-CL")} ${c}`
}

export default function LeadProfilePage() {
  const { id }    = useParams<{ id: string }>()
  const router    = useRouter()

  const [lead, setLead]         = useState<Lead | null>(null)
  const [notes, setNotes]       = useState<LeadNote[]>([])
  const [tasks, setTasks]       = useState<Task[]>([])
  const [loading, setLoading]   = useState(true)
  const [showEdit, setShowEdit] = useState(false)
  const [noteText, setNoteText] = useState("")
  const [addingNote, setAddingNote] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch(`/api/leads/${id}`).then((r) => r.json()),
      fetch(`/api/leads/${id}/notes`).then((r) => r.json()),
      fetch(`/api/tasks?leadId=${id}`).then((r) => r.json()),
    ]).then(([leadData, notesData, tasksData]) => {
      if (leadData.lead) setLead(leadData.lead)
      if (notesData.notes) setNotes(notesData.notes)
      if (tasksData.tasks) setTasks(tasksData.tasks.filter((t: Task) => t.leadId === id))
    }).finally(() => setLoading(false))
  }, [id])

  const handleUpdate = useCallback(async (form: LeadFormData) => {
    const res  = await fetch(`/api/leads/${id}`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    setLead(data.lead)
  }, [id])

  async function handleStatusChange(status: Lead["status"]) {
    if (!lead) return
    setLead({ ...lead, status })
    await fetch(`/api/leads/${id}/status`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ status }),
    })
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault()
    if (!noteText.trim()) return
    setAddingNote(true)
    const res  = await fetch(`/api/leads/${id}/notes`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ content: noteText.trim() }),
    })
    const data = await res.json()
    if (res.ok) {
      setNotes((prev) => [data.note, ...prev])
      setNoteText("")
    }
    setAddingNote(false)
  }

  const handleCreateTask = useCallback(async (form: TaskFormData) => {
    const res  = await fetch("/api/tasks", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ ...form, leadId: id }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    setTasks((prev) => [data.task, ...prev])
  }, [id])

  const handleCompleteTask = useCallback(async (taskId: string) => {
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: "done" } : t))
    await fetch(`/api/tasks/${taskId}`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ status: "done" }),
    })
  }, [])

  const handleDeleteTask = useCallback(async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
    await fetch(`/api/tasks/${taskId}`, { method: "DELETE" })
  }, [])

  async function handleDelete() {
    if (!confirm("¿Eliminar este lead permanentemente?")) return
    await fetch(`/api/leads/${id}`, { method: "DELETE" })
    router.push("/leads")
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-8 py-10">
        <div className="h-40 rounded-xl animate-pulse" style={{ background: "var(--surface-2)" }} />
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="max-w-3xl mx-auto px-8 py-10 text-center">
        <p style={{ color: "var(--text-3)" }}>Lead no encontrado.</p>
        <Link href="/leads" className="text-sm mt-2 inline-block" style={{ color: "var(--gold)" }}>
          ← Volver al pipeline
        </Link>
      </div>
    )
  }

  const statusColor = LEAD_STATUS_COLORS[lead.status]

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      {/* Back */}
      <Link
        href="/leads"
        className="flex items-center gap-1.5 text-xs mb-6 transition-opacity hover:opacity-70"
        style={{ color: "var(--text-3)" }}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Pipeline de leads
      </Link>

      {/* Header card */}
      <div
        className="rounded-[--radius-lg] p-6 mb-6"
        style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "var(--shadow-card)" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-semibold shrink-0"
              style={{ background: "var(--gold-trace)", color: "var(--gold)" }}
            >
              {lead.name[0].toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
                {lead.name}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                {lead.email && (
                  <a href={`mailto:${lead.email}`} className="text-sm" style={{ color: "var(--text-3)" }}>
                    {lead.email}
                  </a>
                )}
                {lead.phone && (
                  <a href={`tel:${lead.phone}`} className="text-sm" style={{ color: "var(--text-3)" }}>
                    {lead.phone}
                  </a>
                )}
              </div>
              {lead.source && (
                <p className="text-[10px] uppercase tracking-wider mt-1.5" style={{ color: "var(--text-4)" }}>
                  {lead.source}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowEdit(true)}
              className="text-xs px-3 h-8 rounded-[--radius-sm] transition-colors"
              style={{ border: "1px solid var(--border)", color: "var(--text-2)", background: "var(--surface)" }}
            >
              Editar
            </button>
            <button
              onClick={handleDelete}
              className="text-xs px-3 h-8 rounded-[--radius-sm] transition-colors"
              style={{ border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", background: "rgba(239,68,68,0.04)" }}
            >
              Eliminar
            </button>
          </div>
        </div>

        {/* Pipeline status selector */}
        <div className="mt-5 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
          <p className="text-[10px] uppercase tracking-widest mb-3" style={{ color: "var(--text-4)" }}>
            Estado del pipeline
          </p>
          <div className="flex gap-2 flex-wrap">
            {LEAD_STATUS_ORDER.map((s) => {
              const active = lead.status === s
              return (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  className="flex items-center gap-1.5 text-xs px-3 h-7 rounded-full transition-all"
                  style={{
                    background:  active ? `${LEAD_STATUS_COLORS[s]}20` : "var(--surface-2)",
                    border:      `1px solid ${active ? LEAD_STATUS_COLORS[s] : "var(--border)"}`,
                    color:       active ? LEAD_STATUS_COLORS[s] : "var(--text-3)",
                    fontWeight:  active ? 500 : 400,
                  }}
                >
                  {active && (
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: LEAD_STATUS_COLORS[s] }} />
                  )}
                  {LEAD_STATUS_LABELS[s]}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-6">
        {/* Left column — details */}
        <div className="col-span-3 space-y-6">
          {/* Alma insights (single lead) */}
          <AlmaCrmInsights leads={[lead]} />

          {/* Property interest */}
          <section
            className="rounded-xl p-5"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <h3 className="text-xs font-medium uppercase tracking-widest mb-4" style={{ color: "var(--text-4)" }}>
              Interés de propiedad
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs mb-0.5" style={{ color: "var(--text-4)" }}>Operación</p>
                <p style={{ color: "var(--text-1)" }}>
                  {lead.interestType === "buy" ? "Compra" : lead.interestType === "rent" ? "Arriendo" : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs mb-0.5" style={{ color: "var(--text-4)" }}>Comuna</p>
                <p style={{ color: "var(--text-1)" }}>{lead.interestCommune ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs mb-0.5" style={{ color: "var(--text-4)" }}>Presupuesto</p>
                <p style={{ color: "var(--text-1)" }}>{formatBudget(lead)}</p>
              </div>
              <div>
                <p className="text-xs mb-0.5" style={{ color: "var(--text-4)" }}>Tipo de propiedad</p>
                <p style={{ color: "var(--text-1)" }}>{lead.propertyTypeInterest ?? "—"}</p>
              </div>
            </div>

            {lead.notes && (
              <div className="mt-4 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
                <p className="text-xs mb-1.5" style={{ color: "var(--text-4)" }}>Notas internas</p>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{lead.notes}</p>
              </div>
            )}
          </section>

          {/* Timeline / Notes */}
          <section
            className="rounded-xl p-5"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <h3 className="text-xs font-medium uppercase tracking-widest mb-4" style={{ color: "var(--text-4)" }}>
              Timeline de contacto
            </h3>

            <form onSubmit={handleAddNote} className="flex gap-2 mb-4">
              <input
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Agrega una nota..."
                className="flex-1 px-3 h-9 text-sm rounded-[--radius-sm] outline-none"
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-1)" }}
              />
              <button
                type="submit"
                disabled={addingNote || !noteText.trim()}
                className="text-xs font-medium px-3 h-9 rounded-[--radius-sm] transition-opacity disabled:opacity-50"
                style={{ background: "var(--gold)", color: "#111009" }}
              >
                {addingNote ? "..." : "Agregar"}
              </button>
            </form>

            <div className="space-y-3">
              {/* Created event */}
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--text-4)" }} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: "var(--text-2)" }}>Lead creado</p>
                  <p className="text-[10px]" style={{ color: "var(--text-4)" }}>{formatDate(lead.createdAt)}</p>
                </div>
              </div>

              {notes.map((note) => (
                <div key={note.id} className="flex items-start gap-3">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: "var(--gold-trace)", border: "1px solid var(--gold-dim)" }}
                  >
                    <svg className="w-3 h-3" style={{ color: "var(--gold)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: "var(--text-1)" }}>{note.content}</p>
                    <p className="text-[10px] mt-0.5" style={{ color: "var(--text-4)" }}>{formatDate(note.createdAt)}</p>
                  </div>
                </div>
              ))}

              {notes.length === 0 && (
                <p className="text-xs" style={{ color: "var(--text-4)" }}>Sin notas aún.</p>
              )}
            </div>
          </section>
        </div>

        {/* Right column — tasks */}
        <div className="col-span-2 space-y-6">
          <section
            className="rounded-xl p-5"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <h3 className="text-xs font-medium uppercase tracking-widest mb-4" style={{ color: "var(--text-4)" }}>
              Tareas
            </h3>
            <TaskList
              tasks={tasks}
              leadId={id}
              onComplete={handleCompleteTask}
              onDelete={handleDeleteTask}
              onCreate={handleCreateTask}
            />
          </section>

          {/* Meta */}
          <section
            className="rounded-xl p-5"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <h3 className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: "var(--text-4)" }}>
              Información
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span style={{ color: "var(--text-4)" }}>Creado</span>
                <span style={{ color: "var(--text-2)" }}>
                  {new Date(lead.createdAt).toLocaleDateString("es-CL")}
                </span>
              </div>
              {lead.lastContactAt && (
                <div className="flex justify-between">
                  <span style={{ color: "var(--text-4)" }}>Último contacto</span>
                  <span style={{ color: "var(--text-2)" }}>
                    {new Date(lead.lastContactAt).toLocaleDateString("es-CL")}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span style={{ color: "var(--text-4)" }}>Estado</span>
                <span style={{ color: statusColor, fontWeight: 500 }}>
                  {LEAD_STATUS_LABELS[lead.status]}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {showEdit && (
        <LeadForm
          initial={lead}
          onSave={handleUpdate}
          onClose={() => setShowEdit(false)}
        />
      )}
    </div>
  )
}
