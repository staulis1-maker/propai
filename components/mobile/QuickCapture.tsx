"use client"

import { useState, useRef } from "react"

type CaptureType = "lead" | "appointment" | "task" | "note"

const ACTIONS: Array<{ type: CaptureType; label: string; sublabel: string; color: string; icon: string }> = [
  { type: "lead",        label: "Nuevo lead",   sublabel: "Agregar contacto al CRM",     color: "#c9a96e", icon: "👤" },
  { type: "appointment", label: "Nueva cita",   sublabel: "Agendar visita o reunión",    color: "#3b82f6", icon: "📅" },
  { type: "task",        label: "Nueva tarea",  sublabel: "Recordatorio rápido",         color: "#8b5cf6", icon: "✓"  },
  { type: "note",        label: "Nota rápida",  sublabel: "Apuntar idea o información",  color: "#22c55e", icon: "📝" },
]

const DARK = {
  bg:      "#0E0D0B",
  surface: "#181512",
  border:  "rgba(255,248,230,0.07)",
  text1:   "#EAE3D9",
  text2:   "#9E9388",
  text3:   "#3E3A35",
  gold:    "#B8956A",
}

export function QuickCapture() {
  const [open,       setOpen]       = useState(false)
  const [capturing,  setCapturing]  = useState<CaptureType | null>(null)
  const [value,      setValue]      = useState("")
  const [saving,     setSaving]     = useState(false)
  const [done,       setDone]       = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  function openCapture(type: CaptureType) {
    setCapturing(type)
    setValue("")
    setDone(false)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  function closeAll() {
    setOpen(false)
    setCapturing(null)
    setValue("")
    setDone(false)
  }

  async function handleSave() {
    if (!value.trim() || !capturing) return
    setSaving(true)
    try {
      const payload: Record<string, unknown> = {}
      let url = ""

      if (capturing === "lead") {
        url = "/api/leads"
        payload.name   = value.trim()
        payload.status = "new"
      } else if (capturing === "appointment") {
        const start = new Date(); start.setMinutes(0, 0, 0); start.setHours(start.getHours() + 1)
        const end   = new Date(start.getTime() + 60 * 60000)
        url = "/api/appointments"
        payload.title       = value.trim()
        payload.type        = "meeting"
        payload.startAt     = start.toISOString()
        payload.endAt       = end.toISOString()
        payload.durationMin = 60
      } else if (capturing === "task") {
        url = "/api/tasks"
        payload.title = value.trim()
        payload.type  = "other"
        payload.dueAt = new Date(Date.now() + 24 * 3600000).toISOString()
      } else if (capturing === "note") {
        // Store as a generic task with type "other" + note prefix
        url = "/api/tasks"
        payload.title = `📝 ${value.trim()}`
        payload.type  = "other"
        payload.dueAt = new Date(Date.now() + 24 * 3600000).toISOString()
      }

      if (url) {
        await fetch(url, {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify(payload),
        })
      }

      setDone(true)
      setTimeout(closeAll, 900)
    } finally {
      setSaving(false)
    }
  }

  const action = ACTIONS.find((a) => a.type === capturing)

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: "rgba(0,0,0,0.6)" }}
          onClick={closeAll}
        />
      )}

      {/* Bottom sheet */}
      {open && (
        <div
          className="fixed left-0 right-0 z-50 rounded-t-2xl md:hidden"
          style={{
            bottom:     "calc(56px + env(safe-area-inset-bottom, 0px))",
            background: DARK.bg,
            border:     `1px solid ${DARK.border}`,
            borderBottom: "none",
            animation:  "slide-up 0.22s ease-out",
          }}
        >
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-8 h-1 rounded-full" style={{ background: DARK.border }} />
          </div>

          {!capturing ? (
            /* Action picker */
            <div className="px-4 pb-5">
              <p className="text-[10px] uppercase tracking-widest mb-3 font-semibold" style={{ color: DARK.text3, letterSpacing: "0.14em" }}>
                Captura rápida
              </p>
              <div className="grid grid-cols-2 gap-2">
                {ACTIONS.map((a) => (
                  <button
                    key={a.type}
                    onClick={() => openCapture(a.type)}
                    className="flex items-start gap-2.5 p-3.5 rounded-xl text-left"
                    style={{ background: DARK.surface, border: `1px solid ${DARK.border}` }}
                  >
                    <span className="text-xl">{a.icon}</span>
                    <div>
                      <p className="text-xs font-semibold" style={{ color: DARK.text1 }}>{a.label}</p>
                      <p className="text-[10px] mt-0.5" style={{ color: DARK.text2 }}>{a.sublabel}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Mini form */
            <div className="px-4 pb-5">
              <div className="flex items-center gap-2 mb-3">
                <button onClick={() => setCapturing(null)} style={{ color: DARK.text2 }}>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <span className="text-xs font-semibold" style={{ color: action?.color }}>{action?.label}</span>
              </div>

              {done ? (
                <div className="py-4 text-center">
                  <p className="text-2xl mb-1">✓</p>
                  <p className="text-xs" style={{ color: action?.color }}>Guardado</p>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSave()}
                    placeholder={
                      capturing === "lead"        ? "Nombre del lead..."  :
                      capturing === "appointment" ? "Título de la cita..." :
                      capturing === "task"        ? "¿Qué hay que hacer?" :
                                                   "Escribe tu nota..."
                    }
                    className="flex-1 rounded-xl text-sm px-4 py-3"
                    style={{
                      background: DARK.surface,
                      border:     `1px solid ${action?.color ?? DARK.border}40`,
                      color:      DARK.text1,
                      outline:    "none",
                    }}
                  />
                  <button
                    onClick={handleSave}
                    disabled={!value.trim() || saving}
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-opacity"
                    style={{
                      background: action?.color ?? DARK.gold,
                      color:      "#111009",
                      opacity:    !value.trim() || saving ? 0.45 : 1,
                    }}
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-[#111009]/40 border-t-[#111009] rounded-full animate-spin" />
                    ) : (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* FAB button — hidden on desktop */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed z-40 md:hidden flex items-center justify-center rounded-full shadow-lg transition-all active:scale-95"
        style={{
          width:   "52px",
          height:  "52px",
          right:   "16px",
          bottom:  `calc(72px + env(safe-area-inset-bottom, 0px))`,
          background: open ? "#1C1814" : "var(--gold)",
          border:     open ? "1px solid var(--border)" : "none",
          boxShadow:  "0 4px 20px rgba(154,117,80,0.35)",
        }}
      >
        <svg
          className="w-5 h-5 transition-transform duration-200"
          fill="none"
          viewBox="0 0 24 24"
          stroke={open ? "var(--text-3)" : "#111009"}
          strokeWidth={2.2}
          style={{ transform: open ? "rotate(45deg)" : "none" }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </>
  )
}
