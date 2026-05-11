// ── Messaging Abstraction Layer — PropAI ────────────────────────
// Provider-agnostic interface for sending messages.
// Swap MockProvider → WhatsAppCloudApiProvider without touching business code.

export type MessageChannel = "whatsapp" | "sms" | "email"

export interface OutboundMessage {
  to:       string   // Phone E.164 (+56912345678) or email
  content:  string
  channel:  MessageChannel
  metadata?: Record<string, unknown>
}

export interface SendResult {
  success:    boolean
  externalId?: string   // Platform message ID (WhatsApp ID, email ID)
  timestamp:  string
  error?:     string
}

export interface MessageProvider {
  channel:     MessageChannel
  sendMessage: (msg: OutboundMessage) => Promise<SendResult>
  isConfigured: () => boolean
}

// ── Mock provider (active now) ───────────────────────────────────
// Simulates successful sends. Replace with real provider in production.

export class MockWhatsAppProvider implements MessageProvider {
  channel: MessageChannel = "whatsapp"

  isConfigured(): boolean {
    // Returns true when WHATSAPP_ACCESS_TOKEN env var is present
    return !!process.env.WHATSAPP_ACCESS_TOKEN
  }

  async sendMessage(msg: OutboundMessage): Promise<SendResult> {
    console.log(`[Mock WhatsApp] → ${msg.to}: ${msg.content.slice(0, 80)}...`)
    return {
      success:    true,
      externalId: `mock_${Date.now()}`,
      timestamp:  new Date().toISOString(),
    }
  }
}

// ── WhatsApp Cloud API provider (future) ────────────────────────
// Uncomment and configure when WhatsApp Business API is approved.
//
// export class WhatsAppCloudApiProvider implements MessageProvider {
//   channel: MessageChannel = "whatsapp"
//   private accessToken: string
//   private phoneNumberId: string
//   private baseUrl = "https://graph.facebook.com/v17.0"
//
//   constructor() {
//     this.accessToken   = process.env.WHATSAPP_ACCESS_TOKEN!
//     this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!
//   }
//
//   isConfigured(): boolean {
//     return !!this.accessToken && !!this.phoneNumberId
//   }
//
//   async sendMessage(msg: OutboundMessage): Promise<SendResult> {
//     const res = await fetch(`${this.baseUrl}/${this.phoneNumberId}/messages`, {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${this.accessToken}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         messaging_product: "whatsapp",
//         to: msg.to,
//         type: "text",
//         text: { body: msg.content },
//       }),
//     })
//     const data = await res.json()
//     if (!res.ok) return { success: false, timestamp: new Date().toISOString(), error: data.error?.message }
//     return { success: true, externalId: data.messages?.[0]?.id, timestamp: new Date().toISOString() }
//   }
// }

// ── Provider registry ───────────────────────────────────────────

export function getMessageProvider(channel: MessageChannel): MessageProvider {
  if (channel === "whatsapp") return new MockWhatsAppProvider()
  throw new Error(`No provider configured for channel: ${channel}`)
}
