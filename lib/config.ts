// Central config — validated at module load in production
// Never import in client components — server-only

export const config = {
  supabase: {
    url:              process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    anonKey:          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    serviceRoleKey:   process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
    isConfigured:     !!(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_URL !== "your-project-url"
    ),
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY ?? "",
  },
  app: {
    url:    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    isDev:  process.env.NODE_ENV === "development",
    isProd: process.env.NODE_ENV === "production",
  },
} as const

// Called by root middleware once per process in production to warn about missing config
let _validated = false
export function validateProductionConfig() {
  if (process.env.NODE_ENV !== "production") return
  if (_validated) return
  _validated = true

  const required = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "ANTHROPIC_API_KEY",
    "SUPER_ADMIN_EMAILS",
  ]

  const missing = required.filter((k) => {
    const v = process.env[k]
    return !v || v === "your-project-url" || v === "your-anon-key" || v === "your-anthropic-key"
  })

  if (missing.length > 0) {
    console.error(
      `[PropAI] WARNING — Missing or placeholder env vars: ${missing.join(", ")}. ` +
      `Configure them in Vercel → Project Settings → Environment Variables.`
    )
    // Do NOT throw — allow the app to serve static pages and show proper errors per route
  }
}
