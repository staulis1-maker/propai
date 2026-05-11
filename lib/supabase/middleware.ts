import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

// ── Super admin check (env-var based, never DB-driven) ───────────────────────

function isSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const raw = process.env.SUPER_ADMIN_EMAILS ?? ""
  if (!raw) return false
  return raw.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase())
}

// ── Route classification ─────────────────────────────────────────────────────

function classify(pathname: string) {
  // Auth routes: redirect logged-in users away (OAuth login, signup, password reset)
  const isOAuthRoute = pathname.startsWith("/login") ||
                       pathname.startsWith("/signup") ||
                       pathname.startsWith("/reset-password")

  // Auth flow routes: need session but are part of auth (update-password after reset)
  // NOT in isAuthRoute so unauthenticated users are redirected to login
  const isUpdatePwRoute = pathname.startsWith("/update-password")

  // Routes that never require authentication
  const isPublicRoute = pathname === "/" ||
    pathname.startsWith("/privacy") ||
    pathname.startsWith("/terms")   ||
    pathname.startsWith("/help")    ||
    pathname.startsWith("/invite")  // Workspace invite pages — user sees invite, then logs in

  const isApiRoute   = pathname.startsWith("/api")
  const isAdminRoute = pathname.startsWith("/admin")
  const isAuthCbRoute = pathname.startsWith("/auth/")  // /auth/callback, /auth/confirm

  return { isOAuthRoute, isUpdatePwRoute, isPublicRoute, isApiRoute, isAdminRoute, isAuthCbRoute }
}

// ── Main middleware ───────────────────────────────────────────────────────────

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl
  const { isOAuthRoute, isPublicRoute, isApiRoute, isAdminRoute, isAuthCbRoute } = classify(pathname)

  const isUnprotected = isOAuthRoute || isPublicRoute || isApiRoute || isAuthCbRoute

  // Unauthenticated → login (protects all dashboard, admin, update-password routes)
  if (!user && !isUnprotected) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  // Authenticated on OAuth/signup/reset pages → dashboard
  if (user && isOAuthRoute) {
    const url = request.nextUrl.clone()
    url.pathname = "/dashboard"
    return NextResponse.redirect(url)
  }

  // Admin routes → super admin only (second layer after layout check)
  if (isAdminRoute && user && !isSuperAdminEmail(user.email)) {
    const url = request.nextUrl.clone()
    url.pathname = "/dashboard"
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
