import type { EmailTemplate, EmailContext } from "./types"

// ─── Shared helpers ─────────────────────────────────────────────

function wrap(body: string): string {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width,initial-scale=1" />
      <title>PropAI</title>
    </head>
    <body style="margin:0;padding:0;background:#F2EDE4;font-family:system-ui,sans-serif;">
      <div style="max-width:560px;margin:40px auto;background:#FFFFFF;border-radius:16px;border:1px solid rgba(150,130,100,0.14);overflow:hidden;">
        <!-- Header -->
        <div style="padding:28px 36px;border-bottom:1px solid rgba(150,130,100,0.12);">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:28px;height:28px;background:#9A7550;border-radius:8px;display:flex;align-items:center;justify-content:center;">
              <span style="color:#fff;font-size:14px;">⌂</span>
            </div>
            <div>
              <p style="margin:0;font-size:14px;font-weight:600;color:#1C1814;">PropAI</p>
              <p style="margin:2px 0 0;font-size:9px;letter-spacing:0.16em;color:#C5BDB3;">ALMA AI</p>
            </div>
          </div>
        </div>
        <!-- Body -->
        <div style="padding:36px;">
          ${body}
        </div>
        <!-- Footer -->
        <div style="padding:20px 36px;border-top:1px solid rgba(150,130,100,0.10);text-align:center;">
          <p style="margin:0;font-size:11px;color:#C5BDB3;">
            PropAI · Fichas inmobiliarias con Alma AI ·
            <a href="{{unsubscribe_url}}" style="color:#9A9088;">Cancelar suscripción</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `.trim()
}

function textWrap(body: string): string {
  return `PropAI — Alma AI\n\n${body}\n\n---\nPropAI · Fichas inmobiliarias con Alma AI`
}

// ─── Templates ──────────────────────────────────────────────────

export const EMAIL_TEMPLATES: Record<string, EmailTemplate> = {

  welcome: {
    id:               "welcome",
    subject:          "Bienvenido a PropAI — Alma ya está lista",
    previewText:      "Genera tu primera ficha profesional en 30 segundos.",
    triggerCondition: "Send immediately after first signup (auth callback).",
    render:           (ctx: EmailContext) => ({
      html: wrap(`
        <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#1C1814;">
          Hola, ${ctx.user.name} 👋
        </h2>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#6B6258;">
          Alma está lista para generar tus primeras fichas inmobiliarias profesionales.
          Con tu plan <strong>${ctx.subscription.plan}</strong> tienes <strong>${ctx.subscription.monthlyLimit} fichas</strong> al mes.
        </p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/generator"
           style="display:inline-block;padding:12px 28px;background:#9A7550;color:#fff;border-radius:10px;font-size:14px;font-weight:600;text-decoration:none;">
          Generar mi primera ficha →
        </a>
      `),
      text: textWrap(
        `Hola, ${ctx.user.name}!\n\nAlma está lista. Accede a PropAI y genera tu primera ficha:\n${process.env.NEXT_PUBLIC_APP_URL}/generator`
      ),
    }),
  },

  usage_reminder: {
    id:               "usage_reminder",
    subject:          "Solo te quedan {{remaining}} fichas este mes",
    previewText:      "Aprovecha al máximo tu plan antes de que se reinicie.",
    triggerCondition: "Send when remaining < 3 and no generation event in the last 7 days.",
    render:           (ctx: EmailContext) => ({
      html: wrap(`
        <h2 style="margin:0 0 8px;font-size:20px;font-weight:700;color:#1C1814;">
          Te quedan ${ctx.subscription.remaining} fichas
        </h2>
        <p style="margin:0 0 12px;font-size:14px;line-height:1.7;color:#6B6258;">
          Has usado ${ctx.subscription.usedThisMonth} de ${ctx.subscription.monthlyLimit} fichas este mes.
          Tu plan se reinicia el <strong>${ctx.subscription.resetDate}</strong>.
        </p>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#6B6258;">
          ¿Tienes propiedades listas? Alma puede generar fichas para ellas ahora.
        </p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/generator"
           style="display:inline-block;padding:12px 28px;background:#9A7550;color:#fff;border-radius:10px;font-size:14px;font-weight:600;text-decoration:none;">
          Usar mis fichas restantes →
        </a>
      `),
      text: textWrap(
        `Te quedan ${ctx.subscription.remaining} fichas este mes (${ctx.subscription.usedThisMonth}/${ctx.subscription.monthlyLimit} usadas). Accede: ${process.env.NEXT_PUBLIC_APP_URL}/generator`
      ),
    }),
  },

  upgrade_prompt: {
    id:               "upgrade_prompt",
    subject:          "Alcanzaste tu límite mensual en PropAI",
    previewText:      "Actualiza a Pro y genera fichas sin límite este mes.",
    triggerCondition: "Send immediately when the monthly limit is hit (generation_limit_reached event).",
    render:           (ctx: EmailContext) => ({
      html: wrap(`
        <h2 style="margin:0 0 8px;font-size:20px;font-weight:700;color:#1C1814;">
          Alcanzaste tu límite de ${ctx.subscription.monthlyLimit} fichas
        </h2>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#6B6258;">
          Actualiza a Pro y genera <strong>hasta 100 fichas al mes</strong> sin interrupciones.
          Se reinicia el ${ctx.subscription.resetDate}.
        </p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/settings"
           style="display:inline-block;padding:12px 28px;background:#9A7550;color:#fff;border-radius:10px;font-size:14px;font-weight:600;text-decoration:none;">
          Ver Plan Pro →
        </a>
      `),
      text: textWrap(
        `Alcanzaste tu límite de ${ctx.subscription.monthlyLimit} fichas. Actualiza a Pro: ${process.env.NEXT_PUBLIC_APP_URL}/settings`
      ),
    }),
  },

  weekly_digest: {
    id:               "weekly_digest",
    subject:          "Tu semana en PropAI",
    previewText:      "Resumen de actividad y fichas generadas esta semana.",
    triggerCondition: "Send every Monday if the user generated at least 1 listing in the past 7 days.",
    render:           (ctx: EmailContext) => ({
      html: wrap(`
        <h2 style="margin:0 0 8px;font-size:20px;font-weight:700;color:#1C1814;">
          Resumen semanal, ${ctx.user.name}
        </h2>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#6B6258;">
          Este mes llevas <strong>${ctx.subscription.usedThisMonth} fichas generadas</strong>.
          Te quedan <strong>${ctx.subscription.remaining}</strong> antes que se reinicie tu plan.
        </p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/history"
           style="display:inline-block;padding:12px 28px;background:#9A7550;color:#fff;border-radius:10px;font-size:14px;font-weight:600;text-decoration:none;">
          Ver mi historial →
        </a>
      `),
      text: textWrap(
        `Resumen semanal: ${ctx.subscription.usedThisMonth} fichas generadas este mes, ${ctx.subscription.remaining} restantes. Historial: ${process.env.NEXT_PUBLIC_APP_URL}/history`
      ),
    }),
  },
}

// Future: inject provider (Resend, SendGrid, etc.) here
// export async function sendEmail(options: SendEmailOptions): Promise<void> {
//   const template = EMAIL_TEMPLATES[options.template]
//   const body = template.render(options.context)
//   await provider.send({ to: options.recipient, subject: template.subject, ...body })
// }
