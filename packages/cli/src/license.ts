// The FrameKit license key: its shape, and the online check (GET /api/license). The key is the
// only thing the CLI ever sends to FrameKit.

/** `fk_live_` + 10-character key id + 32-character secret, base62 (see the server's crypto.ts). */
export const LICENSE_KEY = /^fk_live_[0-9A-Za-z]{42}$/;

/** FrameKit's API root. FRAMEKIT_API_URL, until the CLI ships with the production address. */
export function apiUrl(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const url = env.FRAMEKIT_API_URL?.trim();
  return url ? url.replace(/\/+$/, "") : undefined;
}

export type LicenseInfo = {
  status: "active" | "revoked";
  tier: string;
  /** The plan includes the video templates. */
  templates: boolean;
};

export class LicenseError extends Error {
  override name = "LicenseError";
  constructor(
    message: string,
    /** invalid: the key is wrong; unavailable: FrameKit could not be reached. */
    readonly code: "invalid" | "revoked" | "not_in_plan" | "unavailable",
  ) {
    super(message);
  }
}

/** Asks FrameKit what `key` is for. Throws LicenseError. */
export async function checkLicense({
  key,
  api,
  fetch: doFetch = fetch,
  timeoutMs = 10_000,
}: {
  key: string;
  api: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}): Promise<LicenseInfo> {
  if (!LICENSE_KEY.test(key)) {
    throw new LicenseError(
      "FRAMEKIT_LICENSE_KEY does not look like a FrameKit key (fk_live_…).",
      "invalid",
    );
  }
  let res: Response;
  try {
    res = await doFetch(`${api}/api/license`, {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    throw new LicenseError(
      `FrameKit could not be reached (${(err as Error).name}).`,
      "unavailable",
    );
  }
  if (res.status === 401) {
    throw new LicenseError("FrameKit does not know this license key.", "invalid");
  }
  if (!res.ok) {
    throw new LicenseError(`FrameKit answered ${res.status}.`, "unavailable");
  }
  const body = (await res.json()) as {
    status?: string;
    tier?: string;
    includes?: { templates?: boolean };
  };
  const info: LicenseInfo = {
    status: body.status === "revoked" ? "revoked" : "active",
    tier: String(body.tier ?? "unknown"),
    templates: body.includes?.templates === true,
  };
  if (info.status === "revoked") {
    throw new LicenseError(
      "This license key was revoked. Get a new one from your account page.",
      "revoked",
    );
  }
  return info;
}
