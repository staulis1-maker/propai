type BadgeVariant = "default" | "success" | "warning" | "gold"

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
}

const variants: Record<BadgeVariant, { className: string; style?: React.CSSProperties }> = {
  default: { className: "bg-white/5 text-[--text-2] border-[--border]" },
  success: { className: "bg-green-950/50 text-green-400 border-green-900" },
  warning: { className: "bg-amber-950/50 text-amber-400 border-amber-900" },
  gold:    { className: "border", style: { background: "var(--gold-subtle)", color: "var(--gold)", borderColor: "var(--gold-dim)" } },
}

export function Badge({ children, variant = "default" }: BadgeProps) {
  const { className, style } = variants[variant]
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${className}`}
      style={style}
    >
      {children}
    </span>
  )
}
