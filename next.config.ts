import type { NextConfig } from "next"

const isProd = process.env.NODE_ENV === "production"

// In production, remove 'unsafe-eval' (only needed for Next.js dev hot reload).
// 'unsafe-inline' is still required for Next.js hydration scripts.
const scriptSrc = isProd
  ? "script-src 'self' 'unsafe-inline'"
  : "script-src 'self' 'unsafe-eval' 'unsafe-inline'"

// Include PostHog if analytics are configured
const postHogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com"

const SECURITY_HEADERS = [
  { key: "X-DNS-Prefetch-Control",  value: "on" },
  { key: "X-Frame-Options",          value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options",   value: "nosniff" },
  { key: "Referrer-Policy",          value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy",       value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      scriptSrc,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https: lh3.googleusercontent.com",
      `connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.anthropic.com ${postHogHost}`,
      "frame-ancestors 'none'",
    ].join("; "),
  },
]

const nextConfig: NextConfig = {
  // ── Security headers ────────────────────────────────────────
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }]
  },

  // ── Image optimization ──────────────────────────────────────
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },

  // ── Build output ────────────────────────────────────────────
  output: "standalone",   // Required for Vercel / Docker optimization

  // ── Performance ─────────────────────────────────────────────
  compress: true,
  poweredByHeader: false,   // Remove X-Powered-By: Next.js
  reactStrictMode: true,

  // ── Logging (Next.js 15+) ────────────────────────────────────
  logging: {
    fetches: { fullUrl: process.env.NODE_ENV === "development" },
  },
}

export default nextConfig
