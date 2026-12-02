import "server-only";
// License keys and random tokens.
//
// A license key is `fk_live_` + 10-character key id + 32-character secret (base62). The key id
// is a non-secret selector stored in the clear to find the license; the full key is stored only
// as HMAC-SHA256(pepper, key) and compared in constant time. Users see the last 4 characters.
// Magic-link and session tokens are random 32-byte values, stored the same hashed way.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { secret } from "./env";

export const KEY_PREFIX = "fk_live_";
const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const KEY_ID_LENGTH = 10;
const KEY_SECRET_LENGTH = 32;
const KEY_RE = new RegExp(
  `^${KEY_PREFIX}([0-9A-Za-z]{${KEY_ID_LENGTH}})[0-9A-Za-z]{${KEY_SECRET_LENGTH}}$`,
);

/** Uniform random base62 string (rejection sampling, no modulo bias). */
export function randomBase62(length: number): string {
  let out = "";
  while (out.length < length) {
    for (const byte of randomBytes(length * 2)) {
      if (byte < 248) out += ALPHABET[byte % 62]; // 248 = 4 × 62
      if (out.length === length) break;
    }
  }
  return out;
}

export function hmac(value: string, key: string): string {
  return createHmac("sha256", key).update(value).digest("hex");
}

/** Constant-time comparison of two hex digests. */
export function sameDigest(a: string, b: string): boolean {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}

export type GeneratedKey = { key: string; keyId: string; keyHash: string; keyLast4: string };

export function generateLicenseKey(pepper = secret("LICENSE_KEY_PEPPER")): GeneratedKey {
  const keyId = randomBase62(KEY_ID_LENGTH);
  const key = `${KEY_PREFIX}${keyId}${randomBase62(KEY_SECRET_LENGTH)}`;
  return { key, keyId, keyHash: hmac(key, pepper), keyLast4: key.slice(-4) };
}

/** The key id of a well-formed key, or null. Never throws, never logs the key. */
export function parseLicenseKey(key: string): { keyId: string } | null {
  const match = KEY_RE.exec(key.trim());
  return match ? { keyId: match[1]! } : null;
}

/** True if `key` hashes to `storedHash` (constant time). */
export function verifyLicenseKey(
  key: string,
  storedHash: string,
  pepper = secret("LICENSE_KEY_PEPPER"),
): boolean {
  return sameDigest(hmac(key.trim(), pepper), storedHash);
}

/** A random URL-safe token and its hash (for magic links and sessions). */
export function generateToken(key = secret("SESSION_SECRET")): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hmac(token, key) };
}

export function hashToken(token: string, key = secret("SESSION_SECRET")): string {
  return hmac(token, key);
}
