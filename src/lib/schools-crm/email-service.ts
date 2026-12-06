import nodemailer from 'nodemailer';

export interface EmailProviderStatus {
  provider: 'resend' | 'smtp' | 'local';
  configured: boolean;
  from: string;
}

export interface EmailDispatchResult {
  delivery_status: 'sent' | 'failed' | 'saved_local_outbox';
  provider: 'resend' | 'smtp' | 'local';
  provider_message_id: string | null;
  provider_response: string;
}

export function getEmailProviderStatus(): EmailProviderStatus {
  const explicit = (process.env.EMAIL_PROVIDER || '').toLowerCase();
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );

  if ((explicit === 'resend' || (!explicit && hasResend)) && hasResend) {
    return {
      provider: 'resend',
      configured: true,
      from:
        process.env.EMAIL_FROM ||
        'Aurium Sports <auriumsports@gmail.com>',
    };
  }
  if ((explicit === 'smtp' || (!explicit && hasSmtp)) && hasSmtp) {
    return {
      provider: 'smtp',
      configured: true,
      from: process.env.EMAIL_FROM || process.env.SMTP_USER || 'auriumsports@gmail.com',
    };
  }
  return {
    provider: 'local',
    configured: false,
    from:
      process.env.EMAIL_FROM ||
      'Aurium Sports <auriumsports@gmail.com>',
  };
}

/**
 * Dispatches an email via Resend or SMTP (Nodemailer) when configured.
 * Never fakes live delivery when provider keys are missing.
 */
export async function sendCrmEmail(params: {
  to: string;
  subject: string;
  body: string;
  fromName?: string;
  fromEmail?: string;
  replyTo?: string;
  inReplyTo?: string;
}): Promise<EmailDispatchResult> {
  const status = getEmailProviderStatus();
  const fromAddress =
    params.fromEmail && params.fromName
      ? `${params.fromName} <${params.fromEmail}>`
      : params.fromEmail || status.from;

  if (status.provider === 'resend' && status.configured) {
    try {
      const payload: Record<string, unknown> = {
        from: fromAddress,
        to: [params.to],
        subject: params.subject,
        text: params.body,
      };
      if (params.replyTo) payload.reply_to = params.replyTo;
      if (params.inReplyTo) {
        payload.headers = {
          'In-Reply-To': params.inReplyTo,
          References: params.inReplyTo,
        };
      }

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        message?: string;
      };
      if (!res.ok) {
        return {
          delivery_status: 'failed',
          provider: 'resend',
          provider_message_id: null,
          provider_response: data.message || `Resend HTTP ${res.status}`,
        };
      }
      return {
        delivery_status: 'sent',
        provider: 'resend',
        provider_message_id: data.id || null,
        provider_response: `Accepted by Resend (id: ${data.id || 'ok'})`,
      };
    } catch (err) {
      return {
        delivery_status: 'failed',
        provider: 'resend',
        provider_message_id: null,
        provider_response:
          err instanceof Error ? err.message : 'Resend request error',
      };
    }
  }

  if (status.provider === 'smtp' && status.configured) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: String(process.env.SMTP_SECURE || 'false') === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      const info = await transporter.sendMail({
        from: fromAddress,
        to: params.to,
        subject: params.subject,
        text: params.body,
        replyTo: params.replyTo || undefined,
        inReplyTo: params.inReplyTo || undefined,
        references: params.inReplyTo || undefined,
      });
      return {
        delivery_status: 'sent',
        provider: 'smtp',
        provider_message_id: info.messageId || null,
        provider_response: `Sent via SMTP (${info.messageId || 'ok'})`,
      };
    } catch (err) {
      return {
        delivery_status: 'failed',
        provider: 'smtp',
        provider_message_id: null,
        provider_response:
          err instanceof Error ? err.message : 'SMTP send error',
      };
    }
  }

  return {
    delivery_status: 'saved_local_outbox',
    provider: 'local',
    provider_message_id: `local-${Date.now()}`,
    provider_response:
      'Recorded in local CRM outbox (not live-delivered). Set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS in Vercel / .env.local to enable live dispatch.',
  };
}
