import Link from "next/link"

interface Props {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: {
    label:  string
    href?:  string
    onClick?: () => void
  }
}

function DefaultIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  )
}

export function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div
      className="flex flex-col items-center justify-center py-20 px-8 text-center rounded-[--radius]"
      style={{ border: "1px dashed var(--border-2)", background: "var(--surface-2)" }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
        style={{
          background: "var(--gold-subtle)",
          border:     "1px solid var(--gold-dim)",
          color:      "var(--gold)",
        }}
      >
        {icon ?? <DefaultIcon />}
      </div>

      <p className="text-sm font-medium mb-1.5" style={{ color: "var(--text-1)" }}>
        {title}
      </p>

      {description && (
        <p className="text-xs mb-5 max-w-xs leading-relaxed" style={{ color: "var(--text-3)" }}>
          {description}
        </p>
      )}

      {action && (
        action.href ? (
          <Link
            href={action.href}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 h-8 rounded-[--radius-sm] transition-colors"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            {action.label}
          </Link>
        ) : (
          <button
            onClick={action.onClick}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 h-8 rounded-[--radius-sm] transition-colors"
            style={{ background: "var(--gold)", color: "#111009" }}
          >
            {action.label}
          </button>
        )
      )}
    </div>
  )
}
