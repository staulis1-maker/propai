interface Props {
  message: string
  className?: string
}

export function AlmaTip({ message, className = "" }: Props) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-[--radius-sm] px-3.5 py-2.5 ${className}`}
      style={{
        background: "var(--gold-trace)",
        border:     "1px solid var(--gold-dim)",
      }}
    >
      {/* breathing dot */}
      <div className="mt-[3px] shrink-0 w-3.5 h-3.5 flex items-center justify-center">
        <div
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: "var(--gold)", animation: "alma-breathe 3s ease-in-out infinite" }}
        />
      </div>

      <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-2)" }}>
        <span className="font-semibold" style={{ color: "var(--gold)" }}>Alma</span>{" "}
        {message}
      </p>
    </div>
  )
}
