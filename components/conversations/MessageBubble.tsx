import type { Message } from "@/types/conversation"

interface Props {
  message: Message
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return "Hoy"
  if (date.toDateString() === yesterday.toDateString()) return "Ayer"
  return date.toLocaleDateString("es-CL", { day: "numeric", month: "long" })
}

interface DateDividerProps {
  dateStr: string
}

export function DateDivider({ dateStr }: DateDividerProps) {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
      <p className="text-[10px] uppercase tracking-wider px-2" style={{ color: "var(--text-4)" }}>
        {formatDate(dateStr)}
      </p>
      <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
    </div>
  )
}

export default function MessageBubble({ message }: Props) {
  const isOutbound = message.direction === "outbound"

  return (
    <div className={`flex ${isOutbound ? "justify-end" : "justify-start"} mb-2`}>
      <div style={{ maxWidth: "72%" }}>
        <div
          className="px-4 py-2.5 rounded-2xl text-sm leading-relaxed"
          style={
            isOutbound
              ? {
                  background:          "var(--gold)",
                  color:               "#111009",
                  borderBottomRightRadius: "4px",
                }
              : {
                  background:       "var(--surface)",
                  color:            "var(--text-1)",
                  border:           "1px solid var(--border)",
                  borderBottomLeftRadius: "4px",
                }
          }
        >
          {message.content}
        </div>

        <div className={`flex items-center gap-1.5 mt-1 ${isOutbound ? "justify-end" : "justify-start"}`}>
          <p className="text-[10px]" style={{ color: "var(--text-4)" }}>
            {formatTime(message.createdAt)}
          </p>
          {message.isAiGenerated && (
            <span
              className="text-[9px] px-1.5 py-0.5 rounded-full"
              style={{ background: "var(--gold-trace)", color: "var(--gold)", border: "1px solid var(--gold-dim)" }}
            >
              Alma
            </span>
          )}
          {isOutbound && message.status === "read" && (
            <svg className="w-3 h-3" style={{ color: "var(--gold)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
      </div>
    </div>
  )
}
