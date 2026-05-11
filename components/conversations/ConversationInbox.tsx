"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import type { Conversation, Message, ConversationStatus } from "@/types/conversation"
import type { Lead } from "@/types/lead"
import type { FollowUpSuggestion } from "@/types/automation"
import { CHANNEL_LABELS } from "@/types/conversation"
import { computeLeadHealth, computeFollowUpSuggestions } from "@/lib/scoring/leadHealth"
import MessageBubble, { DateDivider } from "./MessageBubble"
import { AlmaSuggestion } from "./AlmaSuggestion"
import { QuickReplies } from "./QuickReplies"
import { LeadHealthBadge } from "@/components/crm/LeadHealthBadge"

interface ConvWithLead extends Conversation {
  lead?: Lead
}

interface Props {
  initialConversations: ConvWithLead[]
}

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return "Sin mensajes"
  const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000)
  if (mins < 1)   return "Ahora"
  if (mins < 60)  return `Hace ${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)   return `Hace ${hrs}h`
  const days = Math.floor(hrs / 24)
  if (days < 7)   return `Hace ${days}d`
  return new Date(dateStr).toLocaleDateString("es-CL", { day: "numeric", month: "short" })
}

function shouldShowDate(messages: Message[], index: number): boolean {
  if (index === 0) return true
  const prev = new Date(messages[index - 1].createdAt).toDateString()
  const curr = new Date(messages[index].createdAt).toDateString()
  return prev !== curr
}

export default function ConversationInbox({ initialConversations }: Props) {
  const [conversations, setConversations] = useState<ConvWithLead[]>(initialConversations)
  const [activeId, setActiveId]           = useState<string | null>(
    initialConversations[0]?.id ?? null
  )
  const [messages, setMessages]           = useState<Message[]>([])
  const [loadingMsgs, setLoadingMsgs]     = useState(false)
  const [draft, setDraft]                 = useState("")
  const [sending, setSending]             = useState(false)
  const [showQuick, setShowQuick]         = useState(false)
  const [filter, setFilter]               = useState<ConversationStatus | "all">("all")
  const [suggestions, setSuggestions]     = useState<FollowUpSuggestion[]>([])
  const bottomRef  = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const activeConv = conversations.find((c) => c.id === activeId) ?? null

  // Load messages when active conversation changes
  useEffect(() => {
    if (!activeId) return
    setLoadingMsgs(true)
    setMessages([])

    fetch(`/api/conversations/${activeId}/messages`)
      .then((r) => r.json())
      .then((data) => setMessages(data.messages ?? []))
      .finally(() => setLoadingMsgs(false))
  }, [activeId])

  // Compute Alma suggestions for active conversation
  useEffect(() => {
    if (!activeConv?.lead) { setSuggestions([]); return }
    const s = computeFollowUpSuggestions(activeConv.lead, [activeConv])
    setSuggestions(s)
  }, [activeConv])

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = useCallback(async () => {
    if (!draft.trim() || !activeId || sending) return
    const content = draft.trim()
    setDraft("")
    setSending(true)

    // Optimistic UI
    const optimistic: Message = {
      id:             `opt_${Date.now()}`,
      conversationId: activeId,
      userId:         "me",
      direction:      "outbound",
      content,
      channel:        activeConv?.channel ?? "whatsapp",
      status:         "sent",
      externalId:     null,
      isAiGenerated:  false,
      createdAt:      new Date().toISOString(),
    }
    setMessages((prev) => [...prev, optimistic])

    try {
      const res  = await fetch(`/api/conversations/${activeId}/messages`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ content, direction: "outbound", channel: activeConv?.channel }),
      })
      const data = await res.json()
      if (res.ok) {
        setMessages((prev) => prev.map((m) => m.id === optimistic.id ? data.message : m))
        // Update conversation list
        setConversations((prev) => prev.map((c) =>
          c.id === activeId ? { ...c, lastMessageAt: data.message.createdAt, status: "active" } : c
        ))
      }
    } finally {
      setSending(false)
    }
  }, [draft, activeId, sending, activeConv])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSend()
    }
  }

  const filtered = filter === "all"
    ? conversations
    : conversations.filter((c) => c.status === filter)

  const health = activeConv?.lead
    ? computeLeadHealth(activeConv.lead, activeConv.lead ? [activeConv] : [])
    : null

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden rounded-[--radius-lg]" style={{ border: "1px solid var(--border)" }}>

      {/* ── Left panel — Conversation list ─────────────────────── */}
      <div
        className="w-72 shrink-0 flex flex-col"
        style={{ background: "var(--surface)", borderRight: "1px solid var(--border)" }}
      >
        {/* Header + filter */}
        <div className="p-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--text-1)" }}>Conversaciones</h3>
          <div className="flex gap-1">
            {(["all", "pending_reply", "active"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="flex-1 text-[10px] py-1 rounded-lg transition-colors"
                style={{
                  background: filter === f ? "var(--gold)" : "var(--surface-2)",
                  color:      filter === f ? "#111009" : "var(--text-3)",
                  fontWeight: filter === f ? 600 : 400,
                }}
              >
                {f === "all" ? "Todas" : f === "pending_reply" ? "Pendientes" : "Activas"}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-xs" style={{ color: "var(--text-4)" }}>Sin conversaciones</p>
            </div>
          ) : (
            filtered.map((conv) => {
              const convHealth = conv.lead
                ? computeLeadHealth(conv.lead, [conv])
                : null
              const active  = conv.id === activeId
              const pending = conv.status === "pending_reply"

              return (
                <button
                  key={conv.id}
                  onClick={() => setActiveId(conv.id)}
                  className="w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors"
                  style={{
                    background:   active ? "var(--gold-trace)" : "transparent",
                    borderLeft:   active ? "2px solid var(--gold)" : "2px solid transparent",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  {/* Avatar */}
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 mt-0.5"
                    style={{ background: "var(--gold-dim)", color: "var(--gold)" }}
                  >
                    {(conv.leadName ?? "?")[0].toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <p className="text-sm font-medium truncate" style={{ color: "var(--text-1)", fontWeight: pending ? 600 : 500 }}>
                        {conv.leadName ?? "Lead"}
                      </p>
                      <p className="text-[10px] shrink-0" style={{ color: "var(--text-4)" }}>
                        {timeAgo(conv.lastMessageAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-[11px] truncate flex-1" style={{ color: pending ? "var(--text-2)" : "var(--text-4)" }}>
                        {CHANNEL_LABELS[conv.channel]}
                        {conv.messageCount > 0 ? ` · ${conv.messageCount} msg` : ""}
                      </p>
                      {pending && (
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: "#ef4444" }} />
                      )}
                      {convHealth && (
                        <LeadHealthBadge health={convHealth} size="sm" />
                      )}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* ── Right panel — Chat ─────────────────────────────────── */}
      {activeConv ? (
        <div className="flex-1 flex flex-col min-w-0" style={{ background: "var(--bg)" }}>

          {/* Chat header */}
          <div
            className="flex items-center justify-between px-5 py-3.5 shrink-0"
            style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold"
                style={{ background: "var(--gold-trace)", color: "var(--gold)" }}
              >
                {(activeConv.leadName ?? "?")[0].toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                    {activeConv.leadName ?? "Lead"}
                  </p>
                  {health && <LeadHealthBadge health={health} size="sm" />}
                </div>
                <p className="text-xs" style={{ color: "var(--text-4)" }}>
                  {CHANNEL_LABELS[activeConv.channel]}
                  {activeConv.leadPhone ? ` · ${activeConv.leadPhone}` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/leads/${activeConv.leadId}`}
                className="text-xs px-3 h-7 rounded-[--radius-sm] transition-colors flex items-center"
                style={{ border: "1px solid var(--border)", color: "var(--text-3)", background: "var(--surface)" }}
              >
                Ver perfil →
              </Link>
              <button
                onClick={() => {
                  const nextStatus = activeConv.status === "pending_reply" ? "active" : "pending_reply"
                  fetch(`/api/conversations/${activeConv.id}`, {
                    method:  "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body:    JSON.stringify({ status: nextStatus }),
                  })
                  setConversations((prev) => prev.map((c) =>
                    c.id === activeConv.id ? { ...c, status: nextStatus } : c
                  ))
                }}
                className="text-xs px-3 h-7 rounded-[--radius-sm] transition-colors"
                style={{ border: "1px solid var(--border)", color: "var(--text-3)", background: "var(--surface)" }}
              >
                {activeConv.status === "pending_reply" ? "Marcar como respondida" : "Marcar pendiente"}
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {loadingMsgs ? (
              <div className="flex items-center justify-center h-full">
                <div className="w-2 h-2 rounded-full" style={{ background: "var(--gold)", animation: "alma-breathe 1.5s ease-in-out infinite" }} />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-2">
                <p className="text-sm" style={{ color: "var(--text-4)" }}>Sin mensajes aún</p>
                <p className="text-xs" style={{ color: "var(--text-4)" }}>Escribe el primer mensaje abajo</p>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div key={msg.id}>
                  {shouldShowDate(messages, i) && <DateDivider dateStr={msg.createdAt} />}
                  <MessageBubble message={msg} />
                </div>
              ))
            )}
            <div ref={bottomRef} />
          </div>

          {/* Composer area */}
          <div
            className="shrink-0 px-4 pt-3 pb-4"
            style={{ background: "var(--surface)", borderTop: "1px solid var(--border)" }}
          >
            {/* Alma suggestions */}
            {suggestions.map((s) => (
              <AlmaSuggestion
                key={s.id}
                suggestion={s}
                leadId={activeConv.leadId}
                onInsert={(text) => {
                  setDraft(text)
                  textareaRef.current?.focus()
                }}
              />
            ))}

            {/* Quick replies toggle */}
            {showQuick && (
              <QuickReplies onSelect={(msg) => { setDraft(msg); setShowQuick(false); textareaRef.current?.focus() }} />
            )}

            {/* Input row */}
            <div className="flex items-end gap-2">
              <button
                onClick={() => setShowQuick((v) => !v)}
                className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors mb-0.5"
                style={{
                  background: showQuick ? "var(--gold-trace)" : "var(--surface-2)",
                  border:     "1px solid var(--border)",
                  color:      showQuick ? "var(--gold)" : "var(--text-4)",
                }}
                title="Respuestas rápidas"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </button>

              <textarea
                ref={textareaRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Escribe un mensaje... (⌘Enter para enviar)"
                rows={2}
                className="flex-1 px-3 py-2.5 text-sm rounded-xl resize-none outline-none"
                style={{
                  background:  "var(--surface-2)",
                  border:      "1px solid var(--border)",
                  color:       "var(--text-1)",
                  lineHeight:  "1.5",
                  maxHeight:   "120px",
                }}
              />

              <button
                onClick={handleSend}
                disabled={!draft.trim() || sending}
                className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-opacity disabled:opacity-40 mb-0.5"
                style={{ background: "var(--gold)" }}
              >
                <svg className="w-4 h-4" style={{ color: "#111009" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>

            <p className="text-[10px] text-right mt-1.5" style={{ color: "var(--text-4)" }}>
              ⌘Enter para enviar · El mensaje se registra en el historial del lead
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center" style={{ background: "var(--bg)" }}>
          <div className="text-center">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3"
              style={{ background: "var(--gold-trace)", border: "1px solid var(--gold-dim)" }}
            >
              <div className="w-3 h-3 rounded-full" style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }} />
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: "var(--text-2)" }}>Selecciona una conversación</p>
            <p className="text-xs" style={{ color: "var(--text-4)" }}>Alma te ayuda a redactar el mensaje perfecto.</p>
          </div>
        </div>
      )}
    </div>
  )
}
