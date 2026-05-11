import type { MetadataRoute } from "next"

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "https://propai.cl"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        // Public pages indexable
        allow: [
          "/",
          "/login",
          "/signup",
          "/reset-password",
          "/privacy",
          "/terms",
          "/help",
          "/invite/",
        ],
        // Block private/operational paths from indexing
        disallow: [
          "/api/",
          "/auth/",
          "/admin/",
          "/dashboard",
          "/leads",
          "/properties",
          "/calendar",
          "/generator",
          "/settings",
          "/team",
          "/conversations",
          "/history",
          "/update-password",
        ],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  }
}
