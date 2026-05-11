export type PlanId = "starter" | "pro"
export type SubscriptionStatus = "active" | "cancelled" | "past_due"

export interface SubscriptionPlan {
  id: PlanId
  displayName: string
  monthlyLimit: number
  priceCLP: number
  features: string[]
}

export interface UserSubscription {
  id: string
  userId: string
  plan: PlanId
  status: SubscriptionStatus
  monthlyLimit: number
  usedThisMonth: number
  currentPeriodStart: string
  currentPeriodEnd: string
  createdAt: string
  updatedAt: string
}

export interface UsageCheckResult {
  allowed: boolean
  subscription: UserSubscription
  remaining: number
  resetDate: string
}

export const PLANS: Record<PlanId, SubscriptionPlan> = {
  starter: {
    id: "starter",
    displayName: "Starter",
    monthlyLimit: 10,
    priceCLP: 0,
    features: [
      "10 fichas al mes",
      "Todos los tipos de propiedad",
      "8 formatos de contenido",
      "Historial completo",
    ],
  },
  pro: {
    id: "pro",
    displayName: "Pro",
    monthlyLimit: 100,
    priceCLP: 19990,
    features: [
      "100 fichas al mes",
      "Export PDF brochure",
      "Integración Portal Inmobiliario",
      "Soporte prioritario",
    ],
  },
}
