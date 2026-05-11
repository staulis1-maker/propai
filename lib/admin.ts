// Super admin identification — env-var based, never database-driven.
// A database role can be escalated by compromising the DB.
// An env var cannot be changed without infrastructure access.

export function isSuperAdmin(email: string | null | undefined): boolean {
  if (!email) return false
  const raw = process.env.SUPER_ADMIN_EMAILS ?? ""
  if (!raw) return false
  const list = raw.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
  return list.includes(email.toLowerCase())
}

// For use in API route guards
export function assertSuperAdmin(email: string | null | undefined): void {
  if (!isSuperAdmin(email)) {
    throw new Error("Forbidden: super admin access required")
  }
}
