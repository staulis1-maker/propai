import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Política de Privacidad · PropAI",
}

const LAST_UPDATED = "1 de mayo de 2025"

export default function PrivacyPage() {
  return (
    <article>
      <p className="text-xs uppercase tracking-widest mb-3 font-semibold" style={{ color: "var(--gold)", letterSpacing: "0.16em" }}>
        Legal
      </p>
      <h1 className="font-serif text-3xl mb-2" style={{ color: "var(--text-1)" }}>
        Política de Privacidad
      </h1>
      <p className="text-sm mb-10" style={{ color: "var(--text-4)" }}>
        Última actualización: {LAST_UPDATED}
      </p>

      <div className="prose space-y-8" style={{ color: "var(--text-2)" }}>
        <Section title="1. Quiénes somos">
          <p>
            PropAI es una plataforma de software (SaaS) diseñada para corredores inmobiliarios en Chile.
            Permite generar fichas profesionales, gestionar leads, calendarios y distribución de propiedades
            asistidos por inteligencia artificial (Alma AI).
          </p>
          <p>
            Al usar PropAI, aceptas las prácticas descritas en esta Política de Privacidad.
          </p>
        </Section>

        <Section title="2. Información que recopilamos">
          <ul>
            <li><strong>Información de cuenta:</strong> nombre, email y contraseña al registrarte.</li>
            <li><strong>Información de uso:</strong> fichas generadas, leads creados, citas agendadas y otras acciones dentro de la plataforma.</li>
            <li><strong>Contenido de propiedades:</strong> datos que ingresas sobre propiedades (dirección, precio, características) para generar fichas con Alma AI.</li>
            <li><strong>Datos de leads:</strong> información de contacto de tus clientes potenciales que ingresas voluntariamente al CRM.</li>
            <li><strong>Datos técnicos:</strong> dirección IP, tipo de navegador, sistema operativo y métricas de uso para mejorar el servicio.</li>
          </ul>
        </Section>

        <Section title="3. Cómo usamos tu información">
          <ul>
            <li>Proveer y mejorar los servicios de PropAI.</li>
            <li>Generar contenido con Alma AI a partir de los datos de propiedades que ingresas.</li>
            <li>Enviarte notificaciones relevantes del servicio (no publicidad de terceros).</li>
            <li>Administrar tu suscripción y facturación.</li>
            <li>Detectar y prevenir fraudes o uso indebido.</li>
            <li>Cumplir con obligaciones legales aplicables en Chile.</li>
          </ul>
        </Section>

        <Section title="4. Inteligencia Artificial (Alma AI)">
          <p>
            Los datos de propiedades que ingresas son procesados por modelos de IA de Anthropic
            (API de Claude) para generar fichas y contenido. Anthropic maneja esta información conforme
            a su propia política de privacidad. No utilizamos tus datos para entrenar modelos de IA
            sin tu consentimiento explícito.
          </p>
        </Section>

        <Section title="5. Compartición de datos">
          <p>No vendemos ni arrendamos tu información personal. Podemos compartir datos con:</p>
          <ul>
            <li><strong>Supabase:</strong> proveedor de base de datos y autenticación.</li>
            <li><strong>Anthropic:</strong> proveedor de IA para generación de contenido.</li>
            <li><strong>Vercel:</strong> proveedor de infraestructura cloud.</li>
            <li><strong>Autoridades legales:</strong> cuando la ley lo requiera en Chile.</li>
          </ul>
        </Section>

        <Section title="6. Seguridad">
          <p>
            Implementamos medidas técnicas y organizativas para proteger tu información, incluyendo
            cifrado en tránsito (HTTPS), políticas de seguridad a nivel de fila (RLS) en la base de datos,
            y autenticación segura mediante JWT. Sin embargo, ningún sistema es 100% seguro.
          </p>
        </Section>

        <Section title="7. Retención de datos">
          <p>
            Conservamos tu información mientras tengas una cuenta activa en PropAI. Al eliminar tu cuenta,
            tus datos personales son eliminados en un plazo de 30 días, excepto los que debamos conservar
            por obligaciones legales.
          </p>
        </Section>

        <Section title="8. Tus derechos">
          <p>Tienes derecho a:</p>
          <ul>
            <li>Acceder a los datos personales que tenemos sobre ti.</li>
            <li>Corregir información incorrecta.</li>
            <li>Solicitar la eliminación de tu cuenta y datos asociados.</li>
            <li>Exportar tu información en formato estructurado.</li>
          </ul>
          <p>Para ejercer estos derechos, contáctanos en: <a href="mailto:privacidad@propai.cl" style={{ color: "var(--gold)" }}>privacidad@propai.cl</a></p>
        </Section>

        <Section title="9. Cambios a esta política">
          <p>
            Podemos actualizar esta política periódicamente. Te notificaremos por email ante cambios
            materiales con al menos 15 días de anticipación.
          </p>
        </Section>

        <Section title="10. Contacto">
          <p>
            Para consultas sobre privacidad, escríbenos a{" "}
            <a href="mailto:privacidad@propai.cl" style={{ color: "var(--gold)" }}>privacidad@propai.cl</a>.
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
