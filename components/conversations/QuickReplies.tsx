"use client"

interface QuickReply {
  id:      string
  label:   string
  message: string
}

const QUICK_REPLIES: QuickReply[] = [
  {
    id:      "how_are_you",
    label:   "¿Cómo vas?",
    message: "Hola, ¿cómo estás? ¿Seguís buscando propiedad o ya encontraste algo?",
  },
  {
    id:      "new_property",
    label:   "Nueva propiedad",
    message: "Hola, te escribo porque acabo de publicar una propiedad nueva que creo que te puede interesar. ¿Tienes un momento para que te cuente?",
  },
  {
    id:      "visit_confirm",
    label:   "Confirmar visita",
    message: "Hola, quería confirmar la visita que coordinamos. ¿Todo bien para la fecha acordada?",
  },
  {
    id:      "post_visit",
    label:   "Post-visita",
    message: "Hola, ¿qué te pareció la propiedad que vimos? ¿Tienes alguna pregunta o quieres ver otras opciones?",
  },
  {
    id:      "price_update",
    label:   "Actualización precio",
    message: "Hola, quería avisarte que hay una actualización en el precio de una propiedad que viste. ¿Te interesa que conversemos?",
  },
  {
    id:      "check_in",
    label:   "Check-in suave",
    message: "Hola, solo quería saludarte y saber cómo vas con la búsqueda. Cuando quieras avanzar, acá estoy.",
  },
]

interface Props {
  onSelect: (message: string) => void
}

export function QuickReplies({ onSelect }: Props) {
  return (
    <div className="mb-3">
      <p className="text-[10px] uppercase tracking-wider mb-2" style={{ color: "var(--text-4)" }}>
        Respuestas rápidas
      </p>
      <div className="flex flex-wrap gap-1.5">
        {QUICK_REPLIES.map((reply) => (
          <button
            key={reply.id}
            onClick={() => onSelect(reply.message)}
            className="text-[11px] px-2.5 py-1 rounded-full transition-all hover:border-[var(--gold)] hover:text-[var(--gold)]"
            style={{
              border:     "1px solid var(--border-2)",
              color:      "var(--text-3)",
              background: "var(--surface-2)",
            }}
          >
            {reply.label}
          </button>
        ))}
      </div>
    </div>
  )
}
