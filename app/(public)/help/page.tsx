import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Centro de Ayuda · PropAI",
}

const FAQ = [
  {
    q: "¿Cómo genero mi primera ficha?",
    a: "Ve a Nueva ficha en el menú lateral, completa los datos de la propiedad (tipo, superficie, precio, comuna, características) y presiona 'Generar con Alma AI'. En menos de 30 segundos tendrás título, descripción, copy para portales y redes sociales.",
  },
  {
    q: "¿Puedo editar el contenido generado por Alma AI?",
    a: "Sí. Todo el contenido generado es tuyo y editable. Alma AI genera un borrador optimizado que puedes ajustar libremente antes de publicar.",
  },
  {
    q: "¿Cuántas fichas puedo generar?",
    a: "El plan Starter incluye 10 fichas al mes. El plan Pro incluye 100 fichas mensuales. Los créditos se reinician el primer día de cada mes.",
  },
  {
    q: "¿Qué es el CRM de leads?",
    a: "El CRM te permite registrar y gestionar tus clientes potenciales, hacer seguimiento del pipeline, asignar tareas y ver el historial de contacto. Ve a CRM / Leads en el menú.",
  },
  {
    q: "¿Cómo funciona el calendario y las citas?",
    a: "En Agenda puedes crear citas de tipo visita, reunión, llamada o seguimiento. Alma AI detecta conflictos horarios y te sugiere el mejor horario para agendar.",
  },
  {
    q: "¿Cómo invito a mi equipo?",
    a: "Ve a Equipo en el menú lateral. Puedes crear un workspace compartido e invitar colaboradores con roles de Administrador, Agente o Asistente.",
  },
  {
    q: "¿Mis datos están seguros?",
    a: "Sí. Usamos cifrado en tránsito (HTTPS), autenticación JWT segura y políticas de seguridad a nivel de fila en la base de datos. Lee nuestra Política de Privacidad para más detalles.",
  },
  {
    q: "¿Puedo cancelar mi plan Pro?",
    a: "Sí, en cualquier momento desde Configuración > Plan. Tu acceso Pro se mantiene hasta el fin del período pagado.",
  },
  {
    q: "¿PropAI se integra con portales como Portal Inmobiliario o Yapo?",
    a: "La distribución multiportal está en desarrollo activo. Actualmente puedes preparar y optimizar tu ficha para publicación manual. La sincronización automática con portales llegará en las próximas versiones.",
  },
  {
    q: "¿Cómo reporto un bug o sugiero una mejora?",
    a: "Usa el botón de Feedback que aparece en la esquina inferior derecha de la plataforma. También puedes escribirnos a soporte@propai.cl.",
  },
]

export default function HelpPage() {
  return (
    <div>
      <p className="text-xs uppercase tracking-widest mb-3 font-semibold" style={{ color: "var(--gold)", letterSpacing: "0.16em" }}>
        Ayuda
      </p>
      <h1 className="font-serif text-3xl mb-2" style={{ color: "var(--text-1)" }}>
        Centro de ayuda
      </h1>
      <p className="text-sm mb-10" style={{ color: "var(--text-3)" }}>
        Respuestas rápidas para las preguntas más frecuentes.
      </p>

      {/* Contact card */}
      <div
        className="rounded-xl p-5 mb-10 flex items-start gap-4"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: "var(--gold-subtle)", color: "var(--gold)" }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium mb-1" style={{ color: "var(--text-1)" }}>¿No encuentras lo que buscas?</p>
          <p className="text-xs mb-2" style={{ color: "var(--text-3)" }}>
            Escríbenos directamente y te respondemos en menos de 24 horas.
          </p>
          <a
            href="mailto:soporte@propai.cl"
            className="text-xs font-medium"
            style={{ color: "var(--gold)" }}
          >
            soporte@propai.cl →
          </a>
        </div>
      </div>

      {/* FAQ */}
      <div className="space-y-4">
        {FAQ.map((item, i) => (
          <details
            key={i}
            className="rounded-xl overflow-hidden group"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <summary
              className="flex items-center justify-between px-5 py-4 cursor-pointer text-sm font-medium list-none"
              style={{ color: "var(--text-1)" }}
            >
              {item.q}
              <svg
                className="w-4 h-4 shrink-0 ml-3 transition-transform group-open:rotate-180"
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                style={{ color: "var(--text-4)" }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="px-5 pb-4">
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-3)" }}>{item.a}</p>
            </div>
          </details>
        ))}
      </div>

      {/* Links */}
      <div className="mt-10 flex gap-4 text-xs" style={{ color: "var(--text-4)" }}>
        <Link href="/privacy" style={{ color: "var(--text-4)" }}>Privacidad</Link>
        <Link href="/terms"   style={{ color: "var(--text-4)" }}>Términos</Link>
      </div>
    </div>
  )
}
