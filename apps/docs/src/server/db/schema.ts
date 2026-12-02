// Database schema (Drizzle, Postgres). Migrations are generated from this file into
// apps/docs/drizzle/ with `pnpm db:generate` and committed.
//
// Secrets are never stored in the clear: license keys, magic-link tokens and session tokens are
// stored as HMAC hashes (see server/crypto.ts). A license key's `keyId` is a non-secret selector
// used to find the row before the constant-time hash comparison.
import { sql } from "drizzle-orm";
import { integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const tierEnum = pgEnum("tier", ["personal", "pro", "team"]);
export const orderStatusEnum = pgEnum("order_status", ["paid", "refunded", "disputed"]);
export const licenseStatusEnum = pgEnum("license_status", ["active", "revoked"]);
export const seatStatusEnum = pgEnum("seat_status", ["pending", "active", "failed", "removed"]);

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const customers = pgTable("customers", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Lowercased. */
  email: text("email").notNull().unique(),
  providerCustomerId: text("provider_customer_id"),
  createdAt: createdAt(),
});

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    provider: text("provider").notNull(),
    providerOrderId: text("provider_order_id").notNull(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id),
    tier: tierEnum("tier").notNull(),
    status: orderStatusEnum("status").notNull(),
    /** Smallest currency unit (cents). */
    amount: integer("amount").notNull(),
    currency: text("currency").notNull(),
    createdAt: createdAt(),
    /** Set once fulfillment (license + welcome email) has fully succeeded. */
    fulfilledAt: timestamp("fulfilled_at", { withTimezone: true }),
    /** Set once revocation (license + GitHub + notice email) has fully succeeded. */
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    fulfillmentAttempts: integer("fulfillment_attempts").notNull().default(0),
    /** Last fulfillment error (never contains keys or payment details). */
    lastError: text("last_error"),
  },
  (t) => [uniqueIndex("orders_provider_order_idx").on(t.provider, t.providerOrderId)],
);

export const licenses = pgTable("licenses", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .unique()
    .references(() => orders.id),
  customerId: uuid("customer_id")
    .notNull()
    .references(() => customers.id),
  tier: tierEnum("tier").notNull(),
  seatLimit: integer("seat_limit").notNull(),
  keyId: text("key_id").notNull().unique(),
  keyHash: text("key_hash").notNull(),
  keyLast4: text("key_last4").notNull(),
  status: licenseStatusEnum("status").notNull().default("active"),
  createdAt: createdAt(),
  keyRotatedAt: timestamp("key_rotated_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
});

export const githubSeats = pgTable(
  "github_seats",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    licenseId: uuid("license_id")
      .notNull()
      .references(() => licenses.id),
    /** Lowercased GitHub login. */
    username: text("username").notNull(),
    status: seatStatusEnum("status").notNull().default("pending"),
    lastError: text("last_error"),
    createdAt: createdAt(),
    removedAt: timestamp("removed_at", { withTimezone: true }),
  },
  (t) => [
    // A username holds at most one live seat per license.
    uniqueIndex("github_seats_live_idx")
      .on(t.licenseId, t.username)
      .where(sql`${t.status} <> 'removed'`),
  ],
);

/** Provider webhook events already handled: a replayed event id changes nothing. */
export const webhookEvents = pgTable("webhook_events", {
  /** `<provider>:<event id>` */
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  receivedAt: createdAt(),
  processedAt: timestamp("processed_at", { withTimezone: true }),
});

/** Single-use magic sign-in links. */
export const loginTokens = pgTable("login_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  tokenHash: text("token_hash").notNull().unique(),
  email: text("email").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  tokenHash: text("token_hash").notNull().unique(),
  customerId: uuid("customer_id")
    .notNull()
    .references(() => customers.id),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
});

/** Fixed-window counters for rate limiting (works across server instances). */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull(),
});
