import "server-only";
// Structured server logs. Only the fields listed in LogFields can be logged, so license keys,
// tokens, emails, card data and request bodies cannot end up in logs by accident.

export type LogFields = {
  orderId?: string;
  licenseId?: string;
  eventId?: string;
  eventType?: string;
  provider?: string;
  tier?: string;
  status?: number;
  attempt?: number;
  /** A template bundle id, e.g. changelog@1.0.0. */
  bundle?: string;
  /** An error message, already free of secrets (see errorMessage). */
  error?: string;
};

function write(level: "info" | "warn" | "error", message: string, fields: LogFields) {
  const line = JSON.stringify({ level, message, ...fields, at: new Date().toISOString() });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
}

export const log = {
  info: (message: string, fields: LogFields = {}) => write("info", message, fields),
  warn: (message: string, fields: LogFields = {}) => write("warn", message, fields),
  error: (message: string, fields: LogFields = {}) => write("error", message, fields),
};

const SECRET_PATTERNS = [
  /fk_live_[0-9A-Za-z]+/g, // license keys
  /whsec_[0-9A-Za-z+/=]+/g, // webhook secrets
  /polar_[a-z]+_[0-9A-Za-z]+/g, // Polar tokens
  /gh[pousr]_[0-9A-Za-z]+|github_pat_[0-9A-Za-z_]+/g, // GitHub tokens
  /re_[0-9A-Za-z_]{10,}/g, // Resend keys
  /[\w.+-]+@[\w-]+\.[\w.-]+/g, // email addresses
];

/** An error's message with anything secret-looking or personal masked, capped in length. */
export function errorMessage(error: unknown): string {
  let message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  for (const pattern of SECRET_PATTERNS) message = message.replace(pattern, "[redacted]");
  return message.slice(0, 500);
}
