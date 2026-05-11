import type { Metadata } from "next"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getInviteByToken } from "@/services/workspaces"
import { AcceptInviteButton } from "./AcceptInviteButton"
import { ROLE_LABELS } from "@/types/workspace"

export const metadata: Metadata = {
  title: "Invitación a workspace · PropAI",
}

interface Props {
  params: Promise<{ token: string }>
}

export default async function InvitePage({ params }: Props) {
  const { token } = await params
  const supabase = await createClient()

  // Get current user (may be null — this page is public)
  const { data: { user } } = await supabase.auth.getUser()

  // Load invite
  const invite = await getInviteByToken(supabase, token)

  // ── Not found ─────────────────────────────────────────────────────────────
  if (!invite) {
    return (
      <div className="text-center py-8">
        <div
          className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-5"
          style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)" }}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} style={{ color: "#ef4444" }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h1 className="font-serif text-2xl mb-2" style={{ color: "var(--text-1)" }}>
          Invitación no válida
        </h1>
        <p className="text-sm mb-6" style={{ color: "var(--text-3)" }}>
          Este enlace ha expirado, fue cancelado, o ya fue usado.
        </p>
        <Link
          href="/dashboard"
          className="text-sm font-medium"
          style={{ color: "var(--gold)" }}
        >
          Ir al dashboard →
        </Link>
      </div>
    )
  }

  // ── Expired ───────────────────────────────────────────────────────────────
  const isExpired = invite.status === "expired" || new Date(invite.expiresAt) < new Date()
  const isUsed    = invite.status === "accepted"

  if (isExpired || isUsed) {
    return (
      <div className="text-center py-8">
        <div
          className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-5"
          style={{ background: "rgba(184,149,106,0.1)", border: "1px solid rgba(184,149,106,0.2)" }}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} style={{ color: "var(--gold)" }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="font-serif text-2xl mb-2" style={{ color: "var(--text-1)" }}>
          Invitación {isUsed ? "ya utilizada" : "expirada"}
        </h1>
        <p className="text-sm" style={{ color: "var(--text-3)" }}>
          {isUsed
            ? "Esta invitación ya fue aceptada."
            : "Este enlace venció. Solicita una nueva invitación al administrador del workspace."}
        </p>
      </div>
    )
  }

  // ── Valid invite ──────────────────────────────────────────────────────────
  const roleLabel = ROLE_LABELS[invite.role] ?? invite.role

  return (
    <div className="max-w-md mx-auto">
      {/* Alma badge */}
      <div className="flex items-center gap-2 mb-8">
        <div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }} />
        <span className="text-[10px] uppercase tracking-widest font-medium" style={{ color: "var(--gold)", letterSpacing: "0.16em" }}>
          ALMA AI · PROPAI
        </span>
      </div>

      {/* Invite card */}
      <div
        className="rounded-2xl p-8 mb-6"
        style={{
          background:  "var(--surface)",
          border:      "1px solid var(--border-2)",
          boxShadow:   "0 16px 48px rgba(0,0,0,0.2)",
        }}
      >
        {/* Workspace avatar */}
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center text-xl font-semibold mb-6"
          style={{ background: "var(--gold)", color: "#111009" }}
        >
          {(invite.workspaceName ?? "W").charAt(0).toUpperCase()}
        </div>

        <p className="text-xs uppercase tracking-widest mb-2 font-medium" style={{ color: "var(--text-4)", letterSpacing: "0.14em" }}>
          Invitación a workspace
        </p>
        <h1 className="font-serif text-2xl mb-1" style={{ color: "var(--text-1)" }}>
          {invite.workspaceName ?? "Workspace"}
        </h1>

        {invite.inviterName && (
          <p className="text-sm mb-6" style={{ color: "var(--text-3)" }}>
            <span style={{ color: "var(--text-2)" }}>{invite.inviterName}</span> te invitó a unirte como{" "}
            <span style={{ color: "var(--gold)" }}>{roleLabel}</span>.
          </p>
        )}

        <div
          className="rounded-xl px-4 py-3 mb-6"
          style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} style={{ color: "var(--gold)" }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span className="text-xs" style={{ color: "var(--text-3)" }}>
              Invitación enviada a: <strong style={{ color: "var(--text-2)" }}>{invite.email}</strong>
            </span>
          </div>
        </div>

        {/* CTA — changes based on auth state */}
        {user ? (
          <AcceptInviteButton token={token} workspaceId={invite.workspaceId ?? ""} />
        ) : (
          <div className="space-y-2">
            <Link
              href={`/signup?next=/invite/${token}`}
              className="w-full flex items-center justify-center h-11 rounded-xl text-sm font-medium"
              style={{ background: "var(--gold)", color: "#111009" }}
            >
              Crear cuenta y aceptar
            </Link>
            <Link
              href={`/login?next=/invite/${token}`}
              className="w-full flex items-center justify-center h-11 rounded-xl text-sm"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border-2)", color: "var(--text-2)" }}
            >
              Ya tengo cuenta — iniciar sesión
            </Link>
          </div>
        )}
      </div>

      <p className="text-center text-xs" style={{ color: "var(--text-4)" }}>
        Expira el{" "}
        {new Date(invite.expiresAt).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" })}
      </p>
    </div>
  )
}
