import { createBrowserClient } from "@supabase/ssr"

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
const SUPABASE_URL = rawUrl.startsWith("http") ? rawUrl : "http://localhost"
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder"

export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY)
}
