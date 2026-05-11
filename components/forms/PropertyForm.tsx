"use client"

import { useState, useEffect, useMemo } from "react"
import type { PropertyFormData } from "@/types/property"
import type { Listing } from "@/types/listing"
import { Button } from "@/components/ui/Button"
import { AlmaTip } from "@/components/alma/AlmaTip"
import { useAnalytics } from "@/hooks/useAnalytics"

const COMMUNES = [
  "Buin","Calera de Tango","Cerrillos","Cerro Navia","Colina","Conchalí",
  "El Bosque","El Monte","Estación Central","Huechuraba","Independencia",
  "Isla de Maipo","La Cisterna","La Florida","La Granja","La Pintana",
  "La Reina","Lampa","Las Condes","Lo Barnechea","Lo Espejo","Lo Prado",
  "Macul","Maipú","Miraflores","Ñuñoa","Padre Hurtado","Paine",
  "Pedro Aguirre Cerda","Peñaflor","Peñalolén","Pirque","Providencia",
  "Pudahuel","Puente Alto","Quilicura","Recoleta","Renca","San Bernardo",
  "San José de Maipo","San Miguel","San Ramón","Santiago Centro",
  "Talagante","Tiltil","Vitacura",
].sort()

const AMENITIES = [
  { value: "piscina",      label: "Piscina" },
  { value: "gimnasio",     label: "Gimnasio" },
  { value: "quincho",      label: "Quincho" },
  { value: "terraza",      label: "Terraza" },
  { value: "jardin",       label: "Jardín" },
  { value: "bodega",       label: "Bodega" },
  { value: "conserjeria",  label: "Conserjería 24h" },
  { value: "ascensor",     label: "Ascensor" },
  { value: "sala_eventos", label: "Sala de eventos" },
  { value: "juegos_ninos", label: "Juegos infantiles" },
]

const INITIAL: PropertyFormData = {
  type: "departamento", operation: "venta", commune: "", address: "",
  price: 0, currency: "UF", squareMeters: 0, bedrooms: 1, bathrooms: 1,
  parkingSpots: 0, amenities: [], basicDescription: "",
}

// Real Chilean example property — shows the product's output quality
const DEMO: PropertyFormData = {
  type:             "departamento",
  operation:        "venta",
  commune:          "Las Condes",
  address:          "Av. Apoquindo 4500",
  price:            6500,
  currency:         "UF",
  squareMeters:     85,
  bedrooms:         3,
  bathrooms:        2,
  parkingSpots:     1,
  amenities:        ["piscina", "gimnasio", "terraza", "conserjeria"],
  basicDescription: "Departamento de 3 dormitorios en piso 12 con vista a la cordillera. Edificio moderno de 2019, terminaciones de primera calidad. Cocina americana con granito, piso flotante en living y dormitorios. Orientado al norte, muy luminoso todo el día. A 2 cuadras del metro Escuela Militar y cerca de colegios y comercio. Sector Apoquindo alto, tranquilo y seguro.",
}

// ─── Alma tip logic ──────────────────────────────────────────────

function useAlmaTip(form: PropertyFormData): string {
  return useMemo(() => {
    if (form.basicDescription.length > 80) {
      return "usará tu descripción como inspiración editorial para crear el contenido."
    }
    if (form.amenities.length >= 3) {
      return "destacará los amenities seleccionados como atributos premium en el copy."
    }
    if (form.amenities.length > 0) {
      const label = AMENITIES.find((a) => a.value === form.amenities[0])?.label ?? form.amenities[0]
      return `destacará ${label} en el copy para aumentar el valor percibido de la propiedad.`
    }
    if (form.commune) {
      return `adaptará el tono y vocabulario editorial al mercado inmobiliario de ${form.commune}.`
    }
    return "recomienda agregar amenities y una descripción detallada para obtener el mejor resultado."
  }, [form.commune, form.amenities, form.basicDescription])
}

// ─── Sub-components ─────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-[--text-3]">{title}</p>
      {children}
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-xs font-medium text-[--text-2] mb-1.5">{children}</label>
}

const inputCls = `
  w-full bg-[--surface-2] border border-[--border] text-[--text-1] text-sm
  rounded-[--radius-sm] px-3 py-2 transition-colors duration-100
  focus:outline-none focus:border-[--gold-dim]
  placeholder:text-[--text-3]
`

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={inputCls} {...props} />
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={inputCls} {...props} />
}

// ─── Main component ─────────────────────────────────────────────

interface Props {
  onSubmit?:    (formData: PropertyFormData) => Promise<void>
  onResult?:    (listing: Listing) => void
  onSubmitStart?: () => void
  demoTrigger?: number
}

export default function PropertyForm({ onSubmit, onResult, onSubmitStart, demoTrigger }: Props) {
  const [form, setForm]       = useState<PropertyFormData>(INITIAL)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const { track, EVENTS }     = useAnalytics()
  const almaTip               = useAlmaTip(form)

  // External demo trigger (from WelcomeModal "Cargar ejemplo")
  useEffect(() => {
    if (demoTrigger && demoTrigger > 0) {
      setForm(DEMO)
    }
  }, [demoTrigger])

  function set<K extends keyof PropertyFormData>(key: K, value: PropertyFormData[K]) {
    setForm((p) => ({ ...p, [key]: value }))
  }

  function toggleAmenity(val: string) {
    setForm((p) => ({
      ...p,
      amenities: p.amenities.includes(val)
        ? p.amenities.filter((a) => a !== val)
        : [...p.amenities, val],
    }))
  }

  function fillDemo() {
    setForm(DEMO)
    track(EVENTS.GENERATION_DEMO_FILLED)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    onSubmitStart?.()

    if (onSubmit) {
      await onSubmit(form)
      return
    }

    try {
      const res  = await fetch("/api/generate-listing", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(form),
      })
      const data = await res.json() as { listing?: Listing; error?: string }
      if (!res.ok) { setError(data.error ?? "Error al generar"); setLoading(false); return }
      if (data.listing && onResult) onResult(data.listing)
    } catch {
      setError("Error de conexión. Intenta nuevamente.")
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">

      {/* Demo fill pill */}
      <div className="flex justify-end -mb-4">
        <button
          type="button"
          onClick={fillDemo}
          className="flex items-center gap-1 text-[11px] transition-colors"
          style={{ color: "var(--text-3)" }}
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          Cargar ejemplo
        </button>
      </div>

      <Section title="Operación">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Tipo de propiedad</Label>
            <Select value={form.type} onChange={(e) => set("type", e.target.value as PropertyFormData["type"])}>
              <option value="departamento">Departamento</option>
              <option value="casa">Casa</option>
              <option value="oficina">Oficina</option>
              <option value="local_comercial">Local comercial</option>
              <option value="terreno">Terreno</option>
              <option value="bodega">Bodega</option>
            </Select>
          </div>
          <div>
            <Label>Operación</Label>
            <Select value={form.operation} onChange={(e) => set("operation", e.target.value as PropertyFormData["operation"])}>
              <option value="venta">Venta</option>
              <option value="arriendo">Arriendo</option>
            </Select>
          </div>
        </div>
      </Section>

      <div className="h-px bg-[--border]" />

      <Section title="Ubicación">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Comuna</Label>
            <Select value={form.commune} onChange={(e) => set("commune", e.target.value)}>
              <option value="">Selecciona comuna</option>
              {COMMUNES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
          <div>
            <Label>Dirección referencial</Label>
            <Input
              type="text"
              placeholder="Av. Apoquindo 1234"
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
            />
          </div>
        </div>
      </Section>

      <div className="h-px bg-[--border]" />

      <Section title="Precio">
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <Label>Valor</Label>
            <Input
              type="number"
              placeholder="0"
              value={form.price || ""}
              onChange={(e) => set("price", Number(e.target.value))}
            />
          </div>
          <div>
            <Label>Moneda</Label>
            <Select value={form.currency} onChange={(e) => set("currency", e.target.value as "CLP" | "UF")}>
              <option value="UF">UF</option>
              <option value="CLP">CLP</option>
            </Select>
          </div>
        </div>
      </Section>

      <div className="h-px bg-[--border]" />

      <Section title="Características">
        <div className="grid grid-cols-4 gap-3">
          {([
            { label: "m²",              key: "squareMeters" as const, placeholder: "0" },
            { label: "Dormitorios",     key: "bedrooms"     as const, placeholder: "1" },
            { label: "Baños",           key: "bathrooms"    as const, placeholder: "1" },
            { label: "Estacionamientos",key: "parkingSpots" as const, placeholder: "0" },
          ] as const).map((f) => (
            <div key={f.key}>
              <Label>{f.label}</Label>
              <Input
                type="number"
                min="0"
                placeholder={f.placeholder}
                value={form[f.key] || ""}
                onChange={(e) => set(f.key, Number(e.target.value))}
              />
            </div>
          ))}
        </div>
      </Section>

      <div className="h-px bg-[--border]" />

      <Section title="Amenities">
        <div className="flex flex-wrap gap-2">
          {AMENITIES.map((a) => {
            const active = form.amenities.includes(a.value)
            return (
              <button
                key={a.value}
                type="button"
                onClick={() => toggleAmenity(a.value)}
                className="px-3 py-1.5 rounded-[--radius-sm] text-xs font-medium border transition-colors"
                style={active ? {
                  background:  "var(--gold-subtle)",
                  borderColor: "var(--gold-dim)",
                  color:       "var(--gold)",
                } : {
                  background:  "transparent",
                  borderColor: "var(--border)",
                  color:       "var(--text-3)",
                }}
              >
                {a.label}
              </button>
            )
          })}
        </div>
      </Section>

      <div className="h-px bg-[--border]" />

      <Section title="Descripción del corredor">
        <div>
          <textarea
            className={`${inputCls} resize-none leading-relaxed`}
            rows={4}
            placeholder="Describe la propiedad: características especiales, estado, entorno, orientación, vistas, lo que la hace destacar sobre otras similares..."
            value={form.basicDescription}
            onChange={(e) => set("basicDescription", e.target.value)}
          />
        </div>
      </Section>

      {/* Alma contextual tip */}
      <AlmaTip message={almaTip} />

      {error && (
        <div className="flex items-start gap-3 border text-xs px-4 py-3 rounded-[--radius-sm]"
          style={{ background: "rgba(239,68,68,0.06)", borderColor: "rgba(239,68,68,0.25)", color: "#dc2626" }}
        >
          <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          {error}
        </div>
      )}

      <Button type="submit" size="lg" loading={loading} className="w-full">
        {!loading && (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        )}
        {loading ? "Generando ficha..." : "Generar ficha con Alma"}
      </Button>
    </form>
  )
}
