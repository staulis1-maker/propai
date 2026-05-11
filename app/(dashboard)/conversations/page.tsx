import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getConversations } from "@/services/conversations"
import { getLeads } from "@/services/leads"
import ConversationInbox from "@/components/conversations/ConversationInbox"
import type { Conversation } from "@/types/conversation"
import type { Lead } from "@/types/lead"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

export default async function ConversationsPage() {
  if (!SUPABASE_CONFIGURED) {
    return (
      <div className="flex flex-col h-[calc(100vh-64px)]">
        <div className="px-8 pt-8 pb-4 shrink-0">
          <p className="text-[10px] uppercase tracking-widest font-medium mb-1" style={{ color: "var(--text-3)" }}>
            Mensajes
          </p>
          <h2 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
            Conversaciones
          </h2>
        </div>
        <div className="flex-1 px-8 pb-8">
          <ConversationInbox initialConversations={[]} />
        </div>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [conversations, leads] = await Promise.all([
    getConversations(supabase, user.id).catch(() => [] as Conversation[]),
    getLeads(supabase, user.id).catch(() => [] as Lead[]),
  ])

  // Hydrate conversations with lead data for health scoring
  const leadMap = Object.fromEntries(leads.map((l) => [l.id, l]))
  const hydratedConversations = conversations.map((conv) => ({
    ...conv,
    lead: leadMap[conv.leadId] as Lead | undefined,
  }))

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 64px)" }}>
      <div className="px-8 pt-8 pb-4 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-widest font-medium mb-1" style={{ color: "var(--text-3)" }}>
              Mensajes
            </p>
            <h2 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
              Conversaciones
            </h2>
          </div>

          {/* Pending badge */}
          {conversations.filter((c) => c.status === "pending_reply").length > 0 && (
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)" }}
            >
              <div className="w-2 h-2 rounded-full" style={{ background: "#ef4444", animation: "alma-breathe 2s ease-in-out infinite" }} />
              <p className="text-xs font-medium" style={{ color: "#ef4444" }}>
                {conversations.filter((c) => c.status === "pending_reply").length} sin responder
              </p>
            </div>
          )}
        </div>

        {/* Alma context tip */}
        {leads.length > 0 && conversations.length === 0 && (
          <div
            className="mt-4 flex items-start gap-2 p-3 rounded-xl"
            style={{ background: "var(--gold-trace)", border: "1px solid var(--gold-dim)" }}
          >
            <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }} />
            <p className="text-xs" style={{ color: "var(--text-2)" }}>
              <span style={{ color: "var(--gold)" }}>Alma</span> — Crea una conversación desde el perfil de un lead para registrar tu historial de mensajes y activar las sugerencias de seguimiento.
            </p>
          </div>
        )}
      </div>

      <div className="flex-1 px-8 pb-8 overflow-hidden">
        <ConversationInbox initialConversations={hydratedConversations} />
      </div>
    </div>
  )
}
