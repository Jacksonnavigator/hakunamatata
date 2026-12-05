// Email sending behind a small interface. Transports: log (console, default in dev), smtp, resend.
import nodemailer from 'nodemailer';
import type { Env } from '../config/env.ts';

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Extra headers, e.g. List-Unsubscribe */
  headers?: Record<string, string>;
}

export interface Mailer {
  send(message: EmailMessage): Promise<void>;
}

/** Prints emails to the console. Safe default for development: nothing leaves the machine. */
export function logMailer(from: string, log: (line: string) => void = console.log): Mailer {
  return {
    async send(m) {
      log(
        [
          '[mail] ---------------------------------------------',
          `[mail] From: ${from}`,
          `[mail] To: ${m.to}`,
          m.replyTo ? `[mail] Reply-To: ${m.replyTo}` : '',
          `[mail] Subject: ${m.subject}`,
          `[mail] (html ${m.html.length} chars, text fallback below)`,
          ...m.text.split('\n').map((l) => `[mail] | ${l}`),
        ]
          .filter(Boolean)
          .join('\n'),
      );
    },
  };
}

function smtpMailer(env: Env, from: string): Mailer {
  if (!env.SMTP_HOST) throw new Error('MAIL_TRANSPORT=smtp requires SMTP_HOST');
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    secure: env.SMTP_PORT === 465,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
  });
  return {
    async send(m) {
      await transport.sendMail({ from, ...m });
    },
  };
}

function resendMailer(env: Env, from: string): Mailer {
  if (!env.RESEND_API_KEY) throw new Error('MAIL_TRANSPORT=resend requires RESEND_API_KEY');
  return {
    async send(m) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [m.to], subject: m.subject, html: m.html, text: m.text, reply_to: m.replyTo, headers: m.headers }),
      });
      if (!res.ok) throw new Error(`Resend responded ${res.status}`);
    },
  };
}

export function createMailer(env: Env): Mailer {
  const from = env.MAIL_FROM || 'Hakuna Matata Tanzania <no-reply@localhost>';
  switch (env.MAIL_TRANSPORT) {
    case 'smtp':
      return smtpMailer(env, from);
    case 'resend':
      return resendMailer(env, from);
    default:
      return logMailer(from);
  }
}

/**
 * Sends each message independently. The enquiry is already saved, so a mail failure is logged
 * (without message content) and never fails the request.
 */
export async function sendAll(mailer: Mailer, messages: EmailMessage[]): Promise<void> {
  const results = await Promise.allSettled(messages.map((m) => mailer.send(m)));
  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      const reason = r.reason instanceof Error ? r.reason.message : String(r.reason);
      console.error(`[mail] failed to send "${messages[i]?.subject}": ${reason}`);
    }
  });
}
