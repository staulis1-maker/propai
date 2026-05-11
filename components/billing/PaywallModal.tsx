"use client"

import { useEffect } from "react"
import Link from "next/link"
import type { UserSubscription } from "@/types/subscription"
import { PLANS } from "@/types/subscription"

interface Props {
  subscription: UserSubscription
  onClose: () => void
}

export function PaywallModal({ subscription, onClose }: Props) {
  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  const pct = Math.min(100, (subscription.usedThisMonth / subscription.monthlyLimit) * 100)
  const resetDate = new Date(subscription.currentPeriodEnd).toLocaleDateString("es-CL", {
    day: "numeric", month: "long",
  })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-lg rounded-2xl overflow-hidden"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border-2)",
          boxShadow: "0 32px 64px rgba(0,0,0,0.6), var(--shadow-gold)",
          animation: "fade-in-up 0.25s ease-out",
        }}
      >
        {/* Header */}
        <div
          className="relative px-8 pt-8 pb-6 text-center"
          style={{ background: "linear-gradient(180deg, rgba(201,169,110,0.08) 0%, transparent 100%)" }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-lg transition-colors"
            style={{ color: "var(--text-4)", background: "var(--surface-2)" }}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Icon */}
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: "var(--gold-subtle)", border: "1px solid var(--gold-dim)" }}
          >
            <svg className="w-7 h-7" style={{ color: "var(--gold)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l3-8 4.5 5L15 6l4.5 8M3 17h18M5 21h14" />
            </svg>
          </div>

          <h2 className="font-serif text-xl mb-1" style={{ color: "var(--text-1)" }}>
            Límite mensual alcanzado
          </h2>
          <p className="text-sm" style={{ color: "var(--text-3)" }}>
            Has usado {subscription.usedThisMonth}/{subscription.monthlyLimit} generaciones este mes.
            Se reinicia el {resetDate}.
          </p>

          {/* Usage bar */}
          <div className="mt-4 h-1.5 rounded-full mx-8" style={{ background: "var(--border-2)" }}>
            <div
              className="h-full rounded-full"
              style={{ width: `${pct}%`, background: "var(--gold)", boxShadow: "0 0 8px rgba(201,169,110,0.5)" }}
            />
          </div>
        </div>

        {/* Plan comparison */}
        <div className="px-8 py-6">
          <p className="text-[10px] uppercase tracking-widest mb-4 text-center" style={{ color: "var(--text-4)", letterSpacing: "0.15em" }}>
            Comparación de planes
          </p>

          <div className="grid grid-cols-2 gap-3">
            {/* Current plan */}
            <div
              className="rounded-xl p-4"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold" style={{ color: "var(--text-2)" }}>
                  {PLANS[subscription.plan].displayName}
                </p>
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded"
                  style={{ background: "var(--surface-3)", color: "var(--text-3)" }}
                >
                  Actual
                </span>
              </div>
              <p className="text-2xl font-bold mb-1" style={{ color: "var(--text-1)" }}>
                {PLANS[subscription.plan].priceCLP === 0 ? "Gratis" : `$${PLANS[subscription.plan].priceCLP.toLocaleString("es-CL")}`}
              </p>
              <ul className="space-y-1.5 mt-3">
                {PLANS[subscription.plan].features.map((f) => (
                  <li key={f} className="text-xs flex items-center gap-1.5" style={{ color: "var(--text-3)" }}>
                    <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Pro plan */}
            <div
              className="rounded-xl p-4"
              style={{
                background: "var(--gold-subtle)",
                border: "1px solid var(--gold-dim)",
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold" style={{ color: "var(--gold)" }}>
                  {PLANS.pro.displayName}
                </p>
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                  style={{ background: "var(--gold-dim)", color: "var(--gold)" }}
                >
                  Recomendado
                </span>
              </div>
              <p className="text-2xl font-bold mb-1" style={{ color: "var(--text-1)" }}>
                ${PLANS.pro.priceCLP.toLocaleString("es-CL")}
                <span className="text-sm font-normal ml-1" style={{ color: "var(--text-3)" }}>/mes</span>
              </p>
              <ul className="space-y-1.5 mt-3">
                {PLANS.pro.features.map((f) => (
                  <li key={f} className="text-xs flex items-center gap-1.5" style={{ color: "var(--text-2)" }}>
                    <svg className="w-3 h-3 shrink-0" style={{ color: "var(--gold)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-8 pb-8 space-y-3">
          <Link
            href="/settings"
            className="flex items-center justify-center gap-2 w-full h-11 rounded-xl text-sm font-semibold transition-colors"
            style={{ background: "var(--gold)", color: "#0a0a09", boxShadow: "var(--shadow-gold)" }}
            onClick={onClose}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Actualizar a Pro
          </Link>
          <button
            onClick={onClose}
            className="w-full h-9 rounded-xl text-sm transition-colors"
            style={{ color: "var(--text-3)", background: "transparent" }}
          >
            Continuar con Starter — reinicia el {resetDate}
          </button>
        </div>
      </div>
    </div>
  )
}
