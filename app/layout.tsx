import type { Metadata, Viewport } from "next"
import { Geist } from "next/font/google"
import { Cormorant_Garamond } from "next/font/google"
import { ToastProvider } from "@/components/ui/Toast"
import { PHProvider } from "@/providers/PostHogProvider"
import "./globals.css"

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
})

// Editorial luxury — Aman/Bali aesthetic
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
})

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://propai.cl"

export const metadata: Metadata = {
  title: {
    default:  "PropAI — Fichas inmobiliarias con Alma AI",
    template: "%s · PropAI",
  },
  description:
    "Alma AI analiza tu propiedad y genera fichas profesionales, copy para portales y redes sociales en menos de 30 segundos. Para corredores independientes en Chile.",
  keywords:  ["propiedades", "IA", "inteligencia artificial", "corredor", "Chile", "fichas inmobiliarias", "Alma AI"],
  authors:   [{ name: "PropAI" }],
  metadataBase: new URL(APP_URL),
  alternates: { canonical: "/" },
  openGraph: {
    type:        "website",
    locale:      "es_CL",
    url:         APP_URL,
    title:       "PropAI — Fichas inmobiliarias con Alma AI",
    description: "Alma analiza tu propiedad y genera contenido profesional en segundos.",
    siteName:    "PropAI",
    images: [{
      url:    "/og.png",
      width:  1200,
      height: 630,
      alt:    "PropAI — Fichas inmobiliarias con Alma AI",
    }],
  },
  twitter: {
    card:        "summary_large_image",
    title:       "PropAI · Alma AI",
    description: "Fichas inmobiliarias profesionales generadas por Alma AI para corredores en Chile.",
    images:      ["/og.png"],
  },
  robots:   { index: true, follow: true },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable:         true,
    title:           "PropAI",
    statusBarStyle:  "black-translucent",
  },
}

export const viewport: Viewport = {
  themeColor:     "#100f0d",
  width:          "device-width",
  initialScale:   1,
  maximumScale:   1,
  userScalable:   false,
  viewportFit:    "cover",   // Respect iPhone notch + home indicator
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`h-full ${geist.variable} ${cormorant.variable}`}>
      <body className="h-full">
        <PHProvider>
          <ToastProvider>{children}</ToastProvider>
        </PHProvider>
      </body>
    </html>
  )
}
