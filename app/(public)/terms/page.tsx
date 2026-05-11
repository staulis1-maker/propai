import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Términos de Servicio · PropAI",
}

export default function TermsPage() {
  return (
    <article>
      <p className="text-xs uppercase tracking-widest mb-3 font-semibold" style={{ color: "var(--gold)", letterSpacing: "0.16em" }}>
        Legal
      </p>
      <h1 className="font-serif text-3xl mb-2" style={{ color: "var(--text-1)" }}>
        Términos de Servicio
      </h1>
      <p className="text-sm mb-10" style={{ color: "var(--text-4)" }}>
        Última actualización: 1 de mayo de 2025
      </p>

      <div className="space-y-8" style={{ color: "var(--text-2)" }}>
        <Section title="1. Aceptación de los términos">
          <p>
            Al acceder o usar PropAI, aceptas estos Términos de Servicio. Si no estás de acuerdo,
            no uses el servicio. Estos términos se rigen por las leyes de la República de Chile.
          </p>
        </Section>

        <Section title="2. Descripción del servicio">
          <p>
            PropAI es una plataforma SaaS que ofrece herramientas de inteligencia artificial para
            corredores de propiedades: generación de fichas, CRM, calendario, distribución multiportal
            y asistente Alma AI. El servicio está disponible en modalidad beta privada y puede estar
            sujeto a cambios.
          </p>
        </Section>

        <Section title="3. Acceso y cuentas">
          <ul>
            <li>Debes tener al menos 18 años para crear una cuenta.</li>
            <li>Eres responsable de mantener la seguridad de tus credenciales.</li>
            <li>No puedes compartir tu cuenta con terceros.</li>
            <li>Durante la beta, el acceso puede requerir una invitación.</li>
          </ul>
        </Section>

        <Section title="4. Planes y pagos">
          <p>
            PropAI ofrece un plan Starter (gratuito con límite de generaciones) y un plan Pro (de pago).
            Los precios están expresados en pesos chilenos (CLP) e incluyen IVA. Los pagos son no reembolsables
            salvo falla técnica atribuible a PropAI.
          </p>
        </Section>

        <Section title="5. Uso aceptable">
          <p>Al usar PropAI te comprometes a:</p>
          <ul>
            <li>No usar el servicio para actividades ilegales.</li>
            <li>No intentar acceder a cuentas ajenas ni datos de otros usuarios.</li>
            <li>No hacer reverse engineering ni intentar extraer el código fuente.</li>
            <li>No saturar el servicio con solicitudes automatizadas masivas.</li>
            <li>Usar el contenido generado por Alma AI de forma ética y veraz.</li>
          </ul>
        </Section>

        <Section title="6. Propiedad intelectual">
          <p>
            El contenido generado por Alma AI a partir de tus datos de propiedades es tuyo. PropAI
            conserva todos los derechos sobre la plataforma, su código, marca y tecnología subyacente.
          </p>
        </Section>

        <Section title="7. Disponibilidad del servicio">
          <p>
            Nos esforzamos por mantener el servicio disponible 24/7, pero no garantizamos uptime del 100%.
            Durante la beta, pueden ocurrir interrupciones planificadas para mejoras. Te notificaremos
            con anticipación cuando sea posible.
          </p>
        </Section>

        <Section title="8. Limitación de responsabilidad">
          <p>
            PropAI no es responsable por pérdidas derivadas de: errores en el contenido generado por IA,
            interrupciones del servicio, pérdida de datos por causas fuera de nuestro control, o decisiones
            comerciales tomadas en base al contenido generado. El contenido de Alma AI es asistencial y
            debes revisarlo antes de publicarlo.
          </p>
        </Section>

        <Section title="9. Cancelación">
          <p>
            Puedes cancelar tu cuenta en cualquier momento desde Configuración. Los datos asociados
            serán eliminados conforme a nuestra Política de Privacidad. PropAI puede suspender cuentas
            que violen estos términos.
          </p>
        </Section>

        <Section title="10. Modificaciones">
          <p>
            Podemos modificar estos términos notificando por email con 15 días de anticipación.
            El uso continuado del servicio después de esa fecha implica aceptación.
          </p>
        </Section>

        <Section title="11. Contacto">
          <p>
            Para consultas legales:{" "}
            <a href="mailto:legal@propai.cl" style={{ color: "var(--gold)" }}>legal@propai.cl</a>
          </p>
        </Section>
      </div>
    </article>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-base font-semibold mb-3" style={{ color: "var(--text-1)" }}>{title}</h2>
      <div className="space-y-2 text-sm leading-relaxed">{children}</div>
    </section>
  )
}
