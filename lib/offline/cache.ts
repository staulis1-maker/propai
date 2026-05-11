// Offline-first preparation layer.
// Request queue + cache strategy. Not wired to a service worker yet —
// that's a future step once Supabase realtime sync is scoped.

export const CACHE_NAME    = "propai-v1"
export const STATIC_ASSETS = `${CACHE_NAME}-static`
export const API_CACHE     = `${CACHE_NAME}-api`

// Pages pre-cached on install
export const PRECACHE_URLS = [
  "/dashboard",
  "/leads",
  "/calendar",
  "/properties",
  "/offline",
]

// URLs that should use cache-first (static assets)
export const CACHE_FIRST_PATTERNS = [
  /\/_next\/static\//,
  /\/icons\//,
  /\/fonts\//,
]

// URLs that use network-first with cache fallback
export const NETWORK_FIRST_PATTERNS = [
  /\/api\/appointments/,
  /\/api\/leads/,
  /\/api\/notifications/,
]

// ─── Queued mutations (for offline retry) ───────────────

export interface QueuedRequest {
  id:        string
  url:       string
  method:    "POST" | "PATCH" | "PUT" | "DELETE"
  body:      string | null
  headers:   Record<string, string>
  timestamp: number
  retries:   number
}

const QUEUE_KEY = "propai-offline-queue"

export function enqueue(req: Omit<QueuedRequest, "id" | "timestamp" | "retries">): void {
  if (typeof window === "undefined") return
  const queue = getQueue()
  queue.push({
    ...req,
    id:        crypto.randomUUID(),
    timestamp: Date.now(),
    retries:   0,
  })
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue))
}

export function getQueue(): QueuedRequest[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) ?? "[]")
  } catch {
    return []
  }
}

export function dequeue(id: string): void {
  if (typeof window === "undefined") return
  const queue = getQueue().filter((r) => r.id !== id)
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue))
}

// Drain the queue when connection is restored
export async function drainQueue(): Promise<{ succeeded: number; failed: number }> {
  const queue = getQueue()
  let succeeded = 0
  let failed    = 0

  for (const req of queue) {
    try {
      const res = await fetch(req.url, {
        method:  req.method,
        body:    req.body,
        headers: req.headers,
      })
      if (res.ok) {
        dequeue(req.id)
        succeeded++
      } else {
        failed++
      }
    } catch {
      failed++
    }
  }

  return { succeeded, failed }
}

// ─── Online/offline detection hook prep ─────────────────

export function isOnline(): boolean {
  if (typeof window === "undefined") return true
  return navigator.onLine
}

export function registerConnectivityHandlers(
  onOnline:  () => void,
  onOffline: () => void
): () => void {
  window.addEventListener("online",  onOnline)
  window.addEventListener("offline", onOffline)
  return () => {
    window.removeEventListener("online",  onOnline)
    window.removeEventListener("offline", onOffline)
  }
}

// ─── Local cache helpers (for optimistic UI) ────────────

type CacheStore = Record<string, { data: unknown; ts: number }>
const STORE_KEY = "propai-local-cache"
const TTL_MS    = 5 * 60 * 1000 // 5 minutes

export function cacheSet(key: string, data: unknown): void {
  if (typeof window === "undefined") return
  try {
    const store: CacheStore = JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}")
    store[key] = { data, ts: Date.now() }
    localStorage.setItem(STORE_KEY, JSON.stringify(store))
  } catch { /* quota exceeded — silently skip */ }
}

export function cacheGet<T>(key: string): T | null {
  if (typeof window === "undefined") return null
  try {
    const store: CacheStore = JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}")
    const entry = store[key]
    if (!entry) return null
    if (Date.now() - entry.ts > TTL_MS) return null
    return entry.data as T
  } catch {
    return null
  }
}

export function cacheClear(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(STORE_KEY)
}
