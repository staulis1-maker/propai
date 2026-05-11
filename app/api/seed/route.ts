import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

/**
 * Demo workspace seed — DEVELOPMENT ONLY.
 *
 * Creates realistic demo data for testing and investor demos.
 * Requires the demo user to already exist in Supabase Auth.
 *
 * Usage:
 *   curl -X POST http://localhost:3000/api/seed \
 *     -H "Content-Type: application/json" \
 *     -d '{"email": "you@yourdomain.com", "secret": "dev-seed"}'
 *
 * Set SEED_SECRET env var to enable in production (not recommended).
 */

const SEED_SECRET = process.env.SEED_SECRET ?? "dev-seed"
const ENABLED_IN_PROD = !!process.env.SEED_SECRET

export async function POST(request: NextRequest) {
  const isProd = process.env.NODE_ENV === "production"
  if (isProd && !ENABLED_IN_PROD) {
    return NextResponse.json({ error: "Seed disabled in production" }, { status: 403 })
  }

  let body: { email?: string; secret?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  if (body.secret !== SEED_SECRET) {
    return NextResponse.json({ error: "Invalid seed secret" }, { status: 403 })
  }

  if (!body.email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 })
  }

  try {
    const admin = createAdminClient()

    // ── Look up the user ──────────────────────────────────────────────────────
    const { data: { users }, error: userErr } = await admin.auth.admin.listUsers()
    if (userErr) throw userErr

    const user = users.find((u) => u.email === body.email)
    if (!user) {
      return NextResponse.json(
        { error: `User '${body.email}' not found. Create the account first via /signup.` },
        { status: 404 }
      )
    }

    const userId = user.id
    const actorName = user.user_metadata?.full_name ?? body.email

    // ── Create workspace ──────────────────────────────────────────────────────
    const workspaceName = "Agencia Demo PropAI"
    const { data: wsData, error: wsErr } = await admin
      .from("workspaces")
      .insert({
        name:         workspaceName,
        slug:         "agencia-demo-propai",
        owner_id:     userId,
        plan:         "pro",
        avatar_color: "#c9a96e",
      })
      .select("id")
      .single()
    if (wsErr) throw wsErr
    const workspaceId = wsData.id

    // ── Owner membership ──────────────────────────────────────────────────────
    await admin.from("workspace_members").insert({
      workspace_id: workspaceId,
      user_id:      userId,
      role:         "owner",
      status:       "active",
      display_name: actorName,
    })

    // ── Subscription ──────────────────────────────────────────────────────────
    const now = new Date()
    const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString()
    await admin.from("user_subscriptions").upsert({
      user_id:         userId,
      plan:            "pro",
      status:          "active",
      used_this_month: 0,
      monthly_limit:   100,
      period_end:      periodEnd,
    }, { onConflict: "user_id" })

    // ── Leads ─────────────────────────────────────────────────────────────────
    const leads = [
      { name: "María González",  email: "m.gonzalez@email.com", phone: "+56912345678", stage: "initial",    source: "referido",   notes: "Busca departamento 2D en Providencia, presupuesto 3.500 UF." },
      { name: "Carlos Rodríguez",email: "c.rodriguez@email.com",phone: "+56923456789", stage: "contacted",  source: "portal",     notes: "Interesado en casas en Lo Barnechea. Tiene preaprobación bancaria." },
      { name: "Ana Martínez",    email: "a.martinez@email.com", phone: "+56934567890", stage: "negotiation",source: "instagram",   notes: "Vio la casa de Los Militares. Espera contraoferta." },
      { name: "Jorge Pérez",     email: "j.perez@email.com",   phone: "+56945678901", stage: "closed_won",  source: "google",    notes: "Cerró compra departamento Isidora. Comisión cobrada." },
      { name: "Laura Silva",     email: "l.silva@email.com",   phone: "+56956789012", stage: "closed_lost", source: "referido",  notes: "Optó por otra corredora. Mantener contacto para futuras oportunidades." },
      { name: "Roberto Vega",    email: "r.vega@email.com",    phone: "+56967890123", stage: "proposal",    source: "portal",    notes: "Propuesta enviada. Necesita confirmación de su banco." },
    ]

    const { data: leadsData } = await admin.from("leads").insert(
      leads.map((l) => ({
        workspace_id: workspaceId,
        user_id:      userId,
        name:         l.name,
        email:        l.email,
        phone:        l.phone,
        stage:        l.stage,
        source:       l.source,
        notes:        l.notes,
        tags:         [],
      }))
    ).select("id")

    // ── Listings ──────────────────────────────────────────────────────────────
    const listings = [
      {
        title:       "Departamento 3D en Providencia",
        address:     "Av. Providencia 1250, piso 8",
        commune:     "Providencia",
        region:      "Región Metropolitana",
        type:        "apartment",
        operation:   "sale",
        price:       2800,
        currency:    "UF",
        area:        85,
        bedrooms:    3,
        bathrooms:   2,
        description: "Departamento luminoso con vista despejada, cocina americana integrada, estacionamiento y bodega. Edificio con piscina y gimnasio. Excelente ubicación, a pasos del metro.",
        status:      "published",
      },
      {
        title:       "Casa 4D en Lo Barnechea",
        address:     "Los Militares 6800",
        commune:     "Lo Barnechea",
        region:      "Región Metropolitana",
        type:        "house",
        operation:   "sale",
        price:       5500,
        currency:    "UF",
        area:        220,
        bedrooms:    4,
        bathrooms:   3,
        description: "Amplia casa en condominio cerrado, jardín privado, quincho y piscina. Suite principal con walking closet. Cocina equipada. Colegio y supermercado a 5 minutos.",
        status:      "published",
      },
      {
        title:       "Oficina Comercial en Las Condes",
        address:     "Isidora Goyenechea 3000, piso 14",
        commune:     "Las Condes",
        region:      "Región Metropolitana",
        type:        "office",
        operation:   "rent",
        price:       1200,
        currency:    "UF",
        area:        65,
        bedrooms:    0,
        bathrooms:   1,
        description: "Oficina ejecutiva en edificio clase A con recepción compartida, sala de reuniones disponible, parking de visitas. Certificación LEED. Vistas panorámicas de la ciudad.",
        status:      "draft",
      },
    ]

    await admin.from("listings").insert(
      listings.map((l) => ({
        workspace_id: workspaceId,
        user_id:      userId,
        title:        l.title,
        address:      l.address,
        commune:      l.commune,
        region:       l.region,
        type:         l.type,
        operation:    l.operation,
        price:        l.price,
        currency:     l.currency,
        area:         l.area,
        bedrooms:     l.bedrooms,
        bathrooms:    l.bathrooms,
        description:  l.description,
        status:       l.status,
        features:     [],
        images:       [],
      }))
    )

    // ── Appointments ──────────────────────────────────────────────────────────
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    const tomorrow  = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    const nextWeek  = new Date(now.getTime() + 7  * 24 * 60 * 60 * 1000)

    function dateAt(base: Date, hour: number): string {
      const d = new Date(base)
      d.setHours(hour, 0, 0, 0)
      return d.toISOString()
    }

    const appointments = [
      {
        title:       "Visita propiedad — Providencia 1250",
        type:        "visit",
        start_at:    dateAt(yesterday, 11),
        end_at:      dateAt(yesterday, 12),
        contact_name: "María González",
        notes:       "Cliente interesada en el departamento del piso 8.",
        status:      "completed",
      },
      {
        title:       "Reunión — Revisión oferta",
        type:        "meeting",
        start_at:    dateAt(tomorrow, 10),
        end_at:      dateAt(tomorrow, 11),
        contact_name: "Ana Martínez",
        notes:       "Revisar contraoferta y condiciones de cierre.",
        status:      "scheduled",
      },
      {
        title:       "Llamada de seguimiento — Carlos",
        type:        "call",
        start_at:    dateAt(nextWeek, 15),
        end_at:      dateAt(nextWeek, 15),
        contact_name: "Carlos Rodríguez",
        notes:       "Confirmar preaprobación y agendar visita Lo Barnechea.",
        status:      "scheduled",
      },
    ]

    const leadId = leadsData?.[0]?.id ?? null

    await admin.from("appointments").insert(
      appointments.map((a) => ({
        workspace_id:  workspaceId,
        user_id:       userId,
        lead_id:       leadId,
        title:         a.title,
        type:          a.type,
        start_at:      a.start_at,
        end_at:        a.end_at,
        contact_name:  a.contact_name,
        notes:         a.notes,
        status:        a.status,
      }))
    )

    return NextResponse.json({
      ok: true,
      message: `Demo workspace '${workspaceName}' created for ${body.email}`,
      workspaceId,
      seeded: {
        leads:        leads.length,
        listings:     listings.length,
        appointments: appointments.length,
      },
    })
  } catch (err) {
    console.error("[Seed] Error:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    )
  }
}
