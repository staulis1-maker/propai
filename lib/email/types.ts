export type EmailTemplateId =
  | "welcome"
  | "usage_reminder"
  | "upgrade_prompt"
  | "weekly_digest"

export interface EmailRecipient {
  name:  string
  email: string
}

export interface EmailContext {
  user: EmailRecipient
  subscription: {
    plan:          string
    usedThisMonth: number
    monthlyLimit:  number
    remaining:     number
    resetDate:     string
  }
}

export interface EmailTemplate {
  id:               EmailTemplateId
  subject:          string
  previewText:      string
  triggerCondition: string
  render:           (ctx: EmailContext) => EmailBody
}

export interface EmailBody {
  html: string
  text: string
}

export interface SendEmailOptions {
  template:   EmailTemplateId
  recipient:  EmailRecipient
  context:    EmailContext
  scheduledAt?: Date
}
