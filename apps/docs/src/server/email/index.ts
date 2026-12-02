import "server-only";
// Outgoing email behind one interface. EMAIL_PROVIDER=console (default) prints each message
// and saves it to DEV_EMAIL_DIR (.dev-emails/) as JSON, so tests and developers can read magic
// links and keys; EMAIL_PROVIDER=resend sends through Resend.
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { env, need } from "../env";

export type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Kind of email, for file names and logs (welcome, refund, sign-in…). */
  tag: string;
  /** Same key → sent at most once (provider-side, 24 h), so retries cannot double-send. */
  idempotencyKey?: string;
};

export interface EmailSender {
  readonly name: string;
  send(email: Email): Promise<void>;
}

/** Development: log and save to a folder. The saved file contains the whole email. */
export function consoleSender(dir: string): EmailSender {
  return {
    name: "console",
    async send(email) {
      const folder = resolve(/*turbopackIgnore: true*/ dir);
      await mkdir(folder, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const file = join(
        folder,
        `${stamp}-${email.tag}-${Math.random().toString(36).slice(2, 8)}.json`,
      );
      await writeFile(
        file,
        JSON.stringify({ ...email, sentAt: new Date().toISOString() }, null, 2),
      );
      // The subject and recipient only: bodies can hold keys and sign-in links.
      console.info(`[email:${email.tag}] to ${email.to}: ${email.subject} (saved to ${file})`);
    },
  };
}

export function resendSender(apiKey: string, from: string): EmailSender {
  return {
    name: "resend",
    async send(email) {
      const { Resend } = await import("resend");
      const resend = new Resend(apiKey);
      const { error } = await resend.emails.send(
        { from, to: email.to, subject: email.subject, html: email.html, text: email.text },
        email.idempotencyKey ? { idempotencyKey: email.idempotencyKey } : undefined,
      );
      if (error) throw new Error(`email (${email.tag}) not sent: ${error.name}: ${error.message}`);
    },
  };
}

let override: EmailSender | null = null;

/** Tests: replace the sender. */
export function setEmailSenderForTests(sender: EmailSender | null): void {
  override = sender;
}

export function getEmailSender(e = env()): EmailSender {
  if (override) return override;
  if (e.EMAIL_PROVIDER === "resend") {
    const { RESEND_API_KEY } = need("Sending email with Resend", ["RESEND_API_KEY"], e);
    return resendSender(RESEND_API_KEY, e.EMAIL_FROM);
  }
  return consoleSender(e.DEV_EMAIL_DIR);
}
