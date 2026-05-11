import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { getUserListings } from "@/services/listings"
import { EmptyState } from "@/components/ui/EmptyState"
import { Badge } from "@/components/ui/Badge"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

function HistoryIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

export default async function HistoryPage() {
  if (!SUPABASE_CONFIGURED) {
    return (
      <div className="max-w-3xl mx-auto px-8 py-10">
        <EmptyState
          title="Historial no disponible"
          description="Configura Supabase para guardar y ver tus fichas generadas."
          icon={<HistoryIcon />}
          action={{ label: "Generar ficha →", href: "/generator" }}
        />
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-8 py-10">
        <EmptyState title="No autenticado" description="Inicia sesión para ver tu historial." />
      </div>
    )
  }

  let listings: Awaited<ReturnType<typeof getUserListings>> = []
  try { listings = await getUserListings(supabase, user.id) } catch { /* handled below */ }

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8" style={{ animation: "fade-in-up 0.3s ease-out" }}>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[--text-3] font-medium mb-1">Fichas</p>
          <h2 className="text-xl font-semibold text-[--text-1] tracking-tight">Historial</h2>
        </div>
        <Link
          href="/generator"
          className="inline-flex items-center gap-2 text-sm font-semibold px-4 h-8 rounded-[--radius-sm] transition-colors"
          style={{ background: "var(--gold)", color: "#0a0a09", boxShadow: "var(--shadow-gold)" }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Nueva
        </Link>
      </div>

      {listings.length === 0 ? (
        <EmptyState
          icon={<HistoryIcon />}
          title="Aún no has generado fichas"
          description="Alma generará título, descripción, copy para portales y redes sociales en menos de 30 segundos."
          action={{ label: "Generar primera ficha", href: "/generator" }}
        />
      ) : (
        <div style={{ animation: "fade-in-up 0.35s ease-out 50ms both" }}>
          <p className="text-xs text-[--text-3] mb-4">
            {listings.length} ficha{listings.length !== 1 ? "s" : ""} generada{listings.length !== 1 ? "s" : ""}
          </p>
          <div
            className="rounded-[--radius] overflow-hidden divide-y"
            style={{ border: "1px solid var(--border)", background: "var(--surface)", borderColor: "var(--border)" }}
          >
            {listings.map((listing) => (
              <div
                key={listing.id}
                className="px-5 py-4 transition-colors"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium mb-1 transition-colors" style={{ color: "var(--text-1)" }}>
                      {listing.generatedTitle}
                    </p>
                    <p className="text-xs mb-2.5 line-clamp-1" style={{ color: "var(--text-3)" }}>
                      {listing.generatedShortDesc}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge>{listing.propertyType}</Badge>
                      <Badge>{listing.operation}</Badge>
                      <span className="text-xs" style={{ color: "var(--text-3)" }}>{listing.commune}</span>
                      <span className="text-xs" style={{ color: "var(--text-4)" }}>·</span>
                      <span className="text-xs" style={{ color: "var(--text-3)" }}>{listing.squareMeters} m²</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                      {listing.price.toLocaleString("es-CL")} {listing.currency}
                    </p>
                    <p className="text-xs mt-1" style={{ color: "var(--text-3)" }}>
                      {new Date(listing.createdAt).toLocaleDateString("es-CL", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
