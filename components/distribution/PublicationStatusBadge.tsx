import type { PublicationStatus } from "@/types/publication"
import { PUBLICATION_STATUS_LABELS, PUBLICATION_STATUS_COLORS } from "@/types/publication"

interface Props {
  status:  PublicationStatus
  size?:   "xs" | "sm" | "md"
  pulse?:  boolean
}

const STATUS_DOTS: Record<PublicationStatus, boolean> = {
  draft:     false,
  ready:     false,
  published: true,
  archived:  false,
  hidden:    false,
}

export function PublicationStatusBadge({ status, size = "sm", pulse }: Props) {
  const color  = PUBLICATION_STATUS_COLORS[status]
  const label  = PUBLICATION_STATUS_LABELS[status]
  const dotted = STATUS_DOTS[status]

  const paddings = { xs: "px-1.5 py-0.5", sm: "px-2 py-0.5", md: "px-2.5 py-1" }
  const fontSizes = { xs: "text-[9px]", sm: "text-[10px]", md: "text-xs" }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md font-medium ${paddings[size]} ${fontSizes[size]}`}
      style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}
    >
      {dotted && (
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{
            background: color,
            animation: pulse ? "alma-breathe 2s ease-in-out infinite" : "none",
          }}
        />
      )}
      {label}
    </span>
  )
}
