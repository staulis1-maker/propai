import { Skeleton } from "@/components/ui/Skeleton"

// ── Base block primitives ─────────────────────────────────────────────────────

function SkeletonCard({ lines = 2, className = "" }: { lines?: number; className?: string }) {
  return (
    <div
      className={`rounded-xl p-5 ${className}`}
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
    >
      <Skeleton className="h-3 w-24 mb-3" />
      <Skeleton className="h-7 w-16 mb-1" />
      {lines > 1 && <Skeleton className="h-2.5 w-32 mt-2" />}
    </div>
  )
}

function SkeletonRow() {
  return (
    <div
      className="rounded-xl px-5 py-4 flex items-center gap-4"
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
    >
      <Skeleton className="w-8 h-8 rounded-lg shrink-0" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-40" />
        <Skeleton className="h-2.5 w-24" />
      </div>
      <Skeleton className="h-5 w-16 rounded-full" />
      <Skeleton className="h-7 w-7 rounded-lg" />
    </div>
  )
}

// ── Page-level skeleton layouts ───────────────────────────────────────────────

/** Dashboard home — stat cards + two-column content grid */
export function DashboardPageSkeleton() {
  return (
    <div className="px-4 md:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <Skeleton className="h-3 w-20 mb-2" />
        <Skeleton className="h-7 w-52 mb-1.5" />
        <Skeleton className="h-3 w-72" />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>

      {/* Two-column content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-3">
          <Skeleton className="h-4 w-32 mb-2" />
          {[0, 1, 2, 3].map((i) => <SkeletonRow key={i} />)}
        </div>
        <div className="space-y-4">
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </div>
      </div>
    </div>
  )
}

/** Leads / CRM page — search row + table */
export function LeadsPageSkeleton() {
  return (
    <div className="px-4 md:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-3 w-16 mb-2" />
          <Skeleton className="h-6 w-36" />
        </div>
        <Skeleton className="h-9 w-32 rounded-xl" />
      </div>

      {/* Search + filters */}
      <div className="flex gap-3">
        <Skeleton className="h-10 flex-1 rounded-xl" />
        <Skeleton className="h-10 w-28 rounded-xl" />
        <Skeleton className="h-10 w-28 rounded-xl" />
      </div>

      {/* Pipeline stage tabs */}
      <div className="flex gap-2">
        {[80, 96, 112, 96, 80].map((w, i) => (
          <Skeleton key={i} className="h-8 rounded-lg" style={{ width: w }} />
        ))}
      </div>

      {/* Rows */}
      <div className="space-y-2">
        {[0, 1, 2, 3, 4, 5].map((i) => <SkeletonRow key={i} />)}
      </div>
    </div>
  )
}

/** Properties / listings page — grid of cards */
export function PropertiesPageSkeleton() {
  return (
    <div className="px-4 md:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-3 w-20 mb-2" />
          <Skeleton className="h-6 w-40" />
        </div>
        <Skeleton className="h-9 w-36 rounded-xl" />
      </div>

      {/* Search */}
      <Skeleton className="h-10 w-full md:w-80 rounded-xl" />

      {/* Card grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="rounded-xl overflow-hidden"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <Skeleton className="h-40 w-full rounded-none" />
            <div className="p-4 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <div className="flex gap-2 mt-3">
                <Skeleton className="h-5 w-14 rounded-full" />
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Calendar page — view switcher + grid */
export function CalendarPageSkeleton() {
  return (
    <div className="px-4 md:px-8 py-8 space-y-6">
      {/* Header + view switcher */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-14 rounded-lg" />
          <Skeleton className="h-8 w-16 rounded-lg" />
          <Skeleton className="h-8 w-16 rounded-lg" />
        </div>
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-px rounded-xl overflow-hidden" style={{ background: "var(--border)" }}>
        {/* Day headers */}
        {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => (
          <div key={d} className="py-2 px-3" style={{ background: "var(--surface-2)" }}>
            <Skeleton className="h-3 w-6" />
          </div>
        ))}
        {/* Day cells */}
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} className="h-24 p-2 space-y-1.5" style={{ background: "var(--surface)" }}>
            <Skeleton className="h-3 w-5" />
            {i % 5 === 0 && <Skeleton className="h-5 w-full rounded" />}
            {i % 7 === 3 && <Skeleton className="h-5 w-3/4 rounded" />}
          </div>
        ))}
      </div>
    </div>
  )
}

/** AI Generator — form + output two-column */
export function GeneratorPageSkeleton() {
  return (
    <div className="px-4 md:px-8 py-8">
      <div className="max-w-5xl mx-auto">
        <Skeleton className="h-3 w-16 mb-2" />
        <Skeleton className="h-6 w-56 mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form side */}
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i}>
                <Skeleton className="h-3 w-24 mb-1.5" />
                <Skeleton className={`w-full rounded-xl ${i === 3 ? "h-28" : "h-10"}`} />
              </div>
            ))}
            <Skeleton className="h-11 w-full rounded-xl mt-2" />
          </div>

          {/* Output side */}
          <div
            className="rounded-xl p-6 space-y-4"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <Skeleton className="h-4 w-32" />
            {[90, 100, 60, 100, 80, 100, 70].map((w, i) => (
              <Skeleton key={i} className="h-3" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
