export type PlanType = "starter" | "pro"

export interface UserProfile {
  id: string
  email: string
  fullName: string | null
  avatarUrl: string | null
  plan: PlanType
  generationsUsed: number
  generationsLimit: number
  createdAt: string
}
