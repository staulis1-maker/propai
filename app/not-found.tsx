import Link from "next/link"

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{ background: "var(--bg)" }}
    >
      <p
        className="font-serif text-7xl font-bold mb-4"
        style={{ color: "var(--gold)", opacity: 0.4 }}
      >
        404
      </p>
      <h1 className="text-lg font-semibold mb-2" style={{ color: "var(--text-1)" }}>
        Página no encontrada
      </h1>
      <p className="text-sm mb-8" style={{ color: "var(--text-3)" }}>
        La página que buscas no existe o fue movida.
      </p>
      <Link
        href="/dashboard"
        className="inline-flex items-center h-9 px-5 rounded-lg text-sm font-medium"
        style={{ background: "var(--gold)", color: "#0a0a09" }}
      >
        Ir al dashboard
      </Link>
    </div>
  )
}
