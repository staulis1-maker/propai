import type { ButtonHTMLAttributes } from "react"

type Variant = "primary" | "secondary" | "ghost" | "danger"
type Size = "sm" | "md" | "lg"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

const variants: Record<Variant, string> = {
  primary:   "border-transparent text-[#0a0a09] font-semibold",
  secondary: "bg-transparent hover:bg-white/5 text-[--text-1] border-[--border-2]",
  ghost:     "bg-transparent hover:bg-white/5 text-[--text-2] hover:text-[--text-1] border-transparent",
  danger:    "bg-transparent hover:bg-red-950/50 text-red-400 hover:text-red-300 border-[--border]",
}

const sizes: Record<Size, string> = {
  sm: "h-7  px-3  text-xs  gap-1.5",
  md: "h-9  px-4  text-sm  gap-2",
  lg: "h-11 px-5  text-sm  gap-2.5",
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  className = "",
  ...props
}: ButtonProps) {
  const isPrimary = variant === "primary"

  return (
    <button
      disabled={disabled || loading}
      style={isPrimary ? {
        background: "var(--gold)",
        boxShadow: "0 1px 0 rgba(255,255,255,0.12) inset, var(--shadow-gold)",
      } : undefined}
      onMouseOver={isPrimary ? (e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--gold-hover)" } : undefined}
      onMouseOut={isPrimary ? (e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--gold)" } : undefined}
      className={`
        inline-flex items-center justify-center font-medium rounded-[--radius-sm]
        border transition-colors duration-150
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {loading && (
        <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  )
}
