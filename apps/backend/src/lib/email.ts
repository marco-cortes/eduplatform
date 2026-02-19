import { Resend } from "resend";

export class EmailSendError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly originalError?: string
  ) {
    super(message);
    this.name = "EmailSendError";
  }
}

export type EmailOptions = {
  to: string;
  subject: string;
  html: string;
};

export async function sendEmail(
  apiKey: string,
  options: EmailOptions
): Promise<void> {
  if (!apiKey) {
    throw new EmailSendError(
      "Email service is not configured. Please contact support.",
      "EMAIL_NOT_CONFIGURED"
    );
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: "EduPlatform <onboarding@dev-marco.com>",
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    if (error) {
      throw new EmailSendError(
        "Failed to send email. Please try again later.",
        "EMAIL_SEND_FAILED",
        error.message
      );
    }
  } catch (e) {
    if (e instanceof EmailSendError) {
      throw e;
    }
    throw new EmailSendError(
      "Failed to send email. Please try again later.",
      "EMAIL_SEND_FAILED",
      e instanceof Error ? e.message : String(e)
    );
  }
}

export function getVerificationEmailHtml(appUrl: string, token: string): string {
  const verifyUrl = `${appUrl}/auth/verify-email?token=${token}`;
  return `
    <h2>Verifica tu email</h2>
    <p>Haz clic en el enlace para verificar tu cuenta:</p>
    <p><a href="${verifyUrl}">${verifyUrl}</a></p>
    <p>El enlace expira en 24 horas.</p>
  `;
}

export function getPasswordResetEmailHtml(appUrl: string, token: string): string {
  const resetUrl = `${appUrl}/auth/reset-password?token=${token}`;
  return `
    <h2>Recuperar contraseña</h2>
    <p>Haz clic en el enlace para restablecer tu contraseña:</p>
    <p><a href="${resetUrl}">${resetUrl}</a></p>
    <p>El enlace expira en 1 hora.</p>
  `;
}
