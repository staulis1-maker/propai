import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name:             "PropAI — Alma AI",
    short_name:       "PropAI",
    description:      "Tu asistente inmobiliario inteligente. CRM, calendario y fichas profesionales en un solo lugar.",
    start_url:        "/dashboard",
    scope:            "/",
    display:          "standalone",
    background_color: "#100f0d",
    theme_color:      "#100f0d",
    orientation:      "portrait-primary",
    categories:       ["business", "productivity"],
    lang:             "es",
    icons: [
      {
        src:     "/icons/icon-192.svg",
        sizes:   "any",
        type:    "image/svg+xml",
        purpose: "any",
      },
      {
        src:     "/icons/icon-512.svg",
        sizes:   "any",
        type:    "image/svg+xml",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name:        "Nueva cita",
        short_name:  "Cita",
        url:         "/calendar",
        description: "Crear una nueva cita",
        icons:       [{ src: "/icons/icon-192.svg", sizes: "any" }],
      },
      {
        name:        "Nuevo lead",
        short_name:  "Lead",
        url:         "/leads",
        description: "Agregar un nuevo lead",
        icons:       [{ src: "/icons/icon-192.svg", sizes: "any" }],
      },
      {
        name:        "Nueva ficha",
        short_name:  "Ficha",
        url:         "/generator",
        description: "Generar ficha con Alma AI",
        icons:       [{ src: "/icons/icon-192.svg", sizes: "any" }],
      },
    ],
  }
}
