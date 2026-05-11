"use client"

import type { PublicationStatus } from "@/types/publication"

type Step = {
  id:    string
  label: string
  desc:  string
}

const STEPS: Step[] = [
  { id: "draft",     label: "Borrador",           desc: "Ficha generada con Alma"         },
  { id: "optimize",  label: "Optimización",        desc: "Checklist pre-publicación"        },
  { id: "ready",     label: "Lista",               desc: "Aprobada para publicar"           },
  { id: "published", label: "Distribuida",          desc: "Activa en portales"              },
]

function statusToStep(status: PublicationStatus): number {
  if (status === "published") return 3
  if (status === "ready")     return 2
  if (status === "draft")     return 0
  return 0
}

interface Props {
  status:   PublicationStatus
  onStep?:  (stepId: string) => void
}

export function WorkflowStepper({ status, onStep }: Props) {
  const currentStep = statusToStep(status)

  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, i) => {
        const completed = i < currentStep
        const active    = i === currentStep
        const future    = i > currentStep

        const color = completed || active ? "var(--gold)" : "var(--text-4)"
        const bg    = completed ? "var(--gold)" : active ? "var(--gold-subtle)" : "var(--surface)"
        const border = completed || active ? "1px solid var(--gold)" : "1px solid var(--border)"

        return (
          <div key={step.id} className="flex items-center">
            {/* Step node */}
            <button
              onClick={() => onStep?.(step.id)}
              disabled={!onStep}
              className="flex flex-col items-center gap-1.5 group"
              style={{ minWidth: 80 }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                style={{ background: bg, border, color: completed ? "#111009" : color }}
              >
                {completed ? (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : i + 1}
              </div>
              <div className="text-center">
                <p
                  className="text-[10px] font-semibold leading-tight"
                  style={{ color: active ? "var(--text-1)" : future ? "var(--text-4)" : "var(--text-2)" }}
                >
                  {step.label}
                </p>
                {active && (
                  <p className="text-[9px] mt-0.5 leading-tight" style={{ color: "var(--text-4)" }}>
                    {step.desc}
                  </p>
                )}
              </div>
            </button>

            {/* Connector */}
            {i < STEPS.length - 1 && (
              <div
                className="flex-1 h-px mx-1 transition-all"
                style={{
                  background: i < currentStep ? "var(--gold)" : "var(--border-2)",
                  minWidth: 20,
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
