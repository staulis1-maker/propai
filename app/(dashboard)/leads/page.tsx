import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getLeads } from "@/services/leads"
import PipelineBoard from "@/components/crm/PipelineBoard"

const SUPABASE_CONFIGURED =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"

export default async function LeadsPage() {
  if (!SUPABASE_CONFIGURED) {
    return (
      <div className="max-w-5xl mx-auto px-8 py-10">
        <div className="mb-8">
          <p className="text-[10px] uppercase tracking-widest font-medium mb-1" style={{ color: "var(--text-3)" }}>
            CRM
          </p>
          <h2 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
            Pipeline de leads
          </h2>
          <p className="text-sm mt-1.5" style={{ color: "var(--text-3)" }}>
            Conecta Supabase para gestionar tus leads.
          </p>
        </div>
        <PipelineBoard initialLeads={[]} />
      </div>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const leads = await getLeads(supabase, user.id).catch(() => [])

  return (
    <div className="max-w-full mx-auto px-8 py-10">
      <div className="mb-6">
        <p className="text-[10px] uppercase tracking-widest font-medium mb-1" style={{ color: "var(--text-3)" }}>
          CRM
        </p>
        <h2 className="text-xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
          Pipeline de leads
        </h2>
        <p className="text-sm mt-1.5" style={{ color: "var(--text-3)" }}>
          Gestiona tus clientes y avanza en el pipeline de ventas.
        </p>
      </div>

      <PipelineBoard initialLeads={leads} />
    </div>
  )
}
