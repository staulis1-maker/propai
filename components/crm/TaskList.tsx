"use client"

import { useState } from "react"
import type { Task, TaskFormData, TaskType } from "@/types/task"
import { TASK_TYPE_LABELS } from "@/types/task"

interface Props {
  tasks:    Task[]
  leadId?:  string
  onComplete: (taskId: string) => void
  onDelete:   (taskId: string) => void
  onCreate:   (form: TaskFormData) => Promise<void>
}

const inputStyle = {
  background:   "var(--surface-2)",
  border:       "1px solid var(--border)",
  color:        "var(--text-1)",
  borderRadius: "var(--radius-sm)",
}

function formatDue(dueAt: string): { label: string; isOverdue: boolean } {
  const date  = new Date(dueAt)
  const now   = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const due   = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diff  = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  if (diff < 0) return { label: `Vencida hace ${Math.abs(diff)}d`, isOverdue: true }
  if (diff === 0) return { label: "Hoy", isOverdue: false }
  if (diff === 1) return { label: "Mañana", isOverdue: false }
  return {
    label: date.toLocaleDateString("es-CL", { day: "numeric", month: "short" }),
    isOverdue: false,
  }
}

function tomorrow(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(10, 0, 0, 0)
  return d.toISOString().slice(0, 16)
}

export function TaskList({ tasks, leadId, onComplete, onDelete, onCreate }: Props) {
  const [showForm, setShowForm]   = useState(false)
  const [saving, setSaving]       = useState(false)
  const [form, setForm]           = useState<TaskFormData>({
    title:       "",
    description: "",
    type:        "followup",
    dueAt:       tomorrow(),
    leadId:      leadId ?? "",
    listingId:   "",
  })

  const pending   = tasks.filter((t) => t.status === "pending")
  const completed = tasks.filter((t) => t.status === "done")

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)
    try {
      await onCreate(form)
      setForm({ ...form, title: "", description: "" })
      setShowForm(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      {/* Pending tasks */}
      <div className="space-y-2 mb-4">
        {pending.length === 0 && !showForm && (
          <p className="text-xs py-3 text-center" style={{ color: "var(--text-4)" }}>
            Sin tareas pendientes
          </p>
        )}
        {pending.map((task) => {
          const { label, isOverdue } = formatDue(task.dueAt)
          return (
            <div
              key={task.id}
              className="flex items-start gap-3 p-3 rounded-lg group"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
            >
              <button
                onClick={() => onComplete(task.id)}
                className="mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors hover:border-[var(--gold)] hover:bg-[var(--gold-trace)]"
                style={{ borderColor: "var(--border-2)" }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm" style={{ color: "var(--text-1)" }}>{task.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-4)" }}>
                    {TASK_TYPE_LABELS[task.type]}
                  </span>
                  <span className="text-[10px]" style={{ color: isOverdue ? "#ef4444" : "var(--text-4)" }}>
                    {label}
                  </span>
                </div>
              </div>
              <button
                onClick={() => onDelete(task.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: "var(--text-4)" }}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )
        })}
      </div>

      {/* Add task form */}
      {showForm ? (
        <form onSubmit={handleCreate} className="space-y-2.5 p-3 rounded-lg" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
          <input
            autoFocus
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Título de la tarea..."
            className="w-full px-3 h-8 text-sm outline-none"
            style={inputStyle}
          />
          <div className="flex gap-2">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as TaskType })}
              className="flex-1 px-2 h-8 text-xs outline-none"
              style={inputStyle}
            >
              {(Object.entries(TASK_TYPE_LABELS) as [TaskType, string][]).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
            <input
              type="datetime-local"
              value={form.dueAt}
              onChange={(e) => setForm({ ...form, dueAt: e.target.value })}
              className="flex-1 px-2 h-8 text-xs outline-none"
              style={inputStyle}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 h-8 text-xs rounded-[--radius-sm] transition-colors"
              style={{ border: "1px solid var(--border)", color: "var(--text-3)", background: "var(--surface)" }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !form.title.trim()}
              className="flex-1 h-8 text-xs font-medium rounded-[--radius-sm] transition-opacity disabled:opacity-50"
              style={{ background: "var(--gold)", color: "#111009" }}
            >
              {saving ? "..." : "Agregar"}
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 text-xs transition-colors hover:opacity-80"
          style={{ color: "var(--text-3)" }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Agregar tarea
        </button>
      )}

      {/* Completed tasks (collapsed) */}
      {completed.length > 0 && (
        <details className="mt-4">
          <summary className="text-xs cursor-pointer" style={{ color: "var(--text-4)" }}>
            {completed.length} completada{completed.length > 1 ? "s" : ""}
          </summary>
          <div className="mt-2 space-y-1.5">
            {completed.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-2.5 rounded-lg opacity-50"
                style={{ background: "var(--surface-2)" }}
              >
                <div
                  className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: "#22c55e" }}
                >
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-xs line-through flex-1" style={{ color: "var(--text-3)" }}>{task.title}</p>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  )
}
