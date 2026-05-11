export function Skeleton({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`animate-pulse rounded-lg bg-white/5 ${className}`} style={style} />
  )
}

export function ListingResultSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between pb-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-7 w-24 rounded-md" />
      </div>
      {[
        { label: "h-4 w-16", body: "h-6 w-3/4" },
        { label: "h-4 w-24", body: "h-28 w-full" },
        { label: "h-4 w-20", body: "h-8 w-2/3" },
        { label: "h-4 w-28", body: "h-20 w-full" },
      ].map((block, i) => (
        <div key={i} className="border border-[--border] rounded-[--radius] p-5 space-y-3">
          <div className="flex justify-between items-center">
            <Skeleton className={`${block.label}`} />
            <Skeleton className="h-4 w-12" />
          </div>
          <Skeleton className={block.body} />
        </div>
      ))}
    </div>
  )
}
