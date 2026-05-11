"use client"

interface Props {
  selectedIds:    string[]
  total:          number
  onSelectAll:    () => void
  onClearAll:     () => void
  onArchive:      () => void
  onDuplicate:    () => void
  onChangeStatus: (status: string) => void
  loading?:       boolean
}

export function BulkOperationsBar({
  selectedIds, total, onSelectAll, onClearAll, onArchive, onDuplicate, onChangeStatus, loading
}: Props) {
  if (selectedIds.length === 0) return null

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl"
      style={{
        background: "var(--bg)",
        border:     "1px solid var(--border)",
        boxShadow:  "0 8px 40px rgba(0,0,0,0.4)",
        minWidth:   360,
      }}
    >
      {/* Count */}
      <div className="flex items-center gap-2 pr-3" style={{ borderRight: "1px solid var(--border)" }}>
        <div
          className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold"
          style={{ background: "var(--gold)", color: "#111009" }}
        >
          {selectedIds.length}
        </div>
        <span className="text-xs" style={{ color: "var(--text-3)" }}>
          seleccionada{selectedIds.length > 1 ? "s" : ""}
        </span>
        {selectedIds.length < total && (
          <button onClick={onSelectAll} className="text-xs ml-1" style={{ color: "var(--gold)" }}>
            Todas ({total})
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-1">
        <button
          onClick={onDuplicate}
          disabled={loading || selectedIds.length !== 1}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-opacity"
          style={{
            background: "var(--surface)",
            color:      "var(--text-2)",
            border:     "1px solid var(--border)",
            opacity:    selectedIds.length !== 1 ? 0.4 : 1,
          }}
          title="Solo disponible para 1 listing"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          Duplicar
        </button>

        <button
          onClick={onArchive}
          disabled={loading}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-opacity"
          style={{ background: "var(--surface)", color: "var(--text-2)", border: "1px solid var(--border)" }}
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
          </svg>
          Archivar
        </button>

        <select
          onChange={(e) => { if (e.target.value) { onChangeStatus(e.target.value); e.target.value = "" } }}
          disabled={loading}
          className="px-2.5 py-1.5 rounded-lg text-xs outline-none cursor-pointer"
          style={{ background: "var(--surface)", color: "var(--text-2)", border: "1px solid var(--border)" }}
          defaultValue=""
        >
          <option value="" disabled>Cambiar estado →</option>
          <option value="draft">Borrador</option>
          <option value="ready">Lista para publicar</option>
          <option value="hidden">Ocultar</option>
          <option value="archived">Archivar</option>
        </select>
      </div>

      {/* Close */}
      <button
        onClick={onClearAll}
        className="p-1.5 rounded-lg"
        style={{ color: "var(--text-4)" }}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}
