import { type NextRequest, NextResponse } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"
import { validateProductionConfig } from "@/lib/config"

// Validate required env vars on first request in production (fails fast)
validateProductionConfig()

export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  // If Supabase is not yet configured (local dev without credentials), allow all requests
  if (!supabaseUrl || supabaseUrl === "your-project-url") {
    return NextResponse.next({ request })
  }

  return updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static  (Next.js build assets)
     * - _next/image   (Next.js image optimization)
     * - favicon.ico, icons/, manifest (PWA assets)
     * - static image files
     */
    "/((?!_next/static|_next/image|favicon.ico|icons/|manifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
