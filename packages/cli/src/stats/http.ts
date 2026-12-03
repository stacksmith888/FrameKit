// JSON over HTTP for the stats sources. Errors name the service and the status, never the key
// (keys only travel in headers) or the response body beyond the service's short message.

export class SourceError extends Error {
  override name = "SourceError";
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

/** Removes key-like strings (Stripe echoes part of a bad key: "rk_live_****abcd"). */
export const redact = (text: string) =>
  text.replace(/\b[A-Za-z]{2,8}_[A-Za-z0-9_*.-]{4,}/g, "[redacted]");

export type Http = {
  fetch: typeof fetch;
  sleep: (ms: number) => Promise<void>;
};

export const defaultHttp: Http = {
  fetch: (...args) => fetch(...args),
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
};

/** Seconds to wait from Retry-After or a rate-limit reset header, if within `maxSeconds`. */
function waitSeconds(res: Response, maxSeconds: number): number | undefined {
  const after = Number(res.headers.get("retry-after"));
  if (Number.isFinite(after) && after > 0) return after <= maxSeconds ? after : undefined;
  const reset = Number(res.headers.get("x-ratelimit-reset"));
  if (res.headers.get("x-ratelimit-remaining") === "0" && Number.isFinite(reset)) {
    const s = Math.max(1, Math.ceil(reset - Date.now() / 1000));
    return s <= maxSeconds ? s : undefined;
  }
  return undefined;
}

export async function getJson<T>(
  service: string,
  url: string,
  init: RequestInit,
  http: Http,
  { retries = 2, maxWaitSeconds = 65 }: { retries?: number; maxWaitSeconds?: number } = {},
): Promise<{ data: T; headers: Headers }> {
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await http.fetch(url, { ...init, signal: AbortSignal.timeout(30_000) });
    } catch (err) {
      if (attempt < retries) {
        await http.sleep(1000 * 2 ** attempt);
        continue;
      }
      throw new SourceError(`${service} could not be reached (${(err as Error).name}).`);
    }
    if (res.ok) return { data: (await res.json()) as T, headers: res.headers };

    const limited = res.status === 429 || (res.status === 403 && waitSeconds(res, Infinity));
    if (attempt < retries && (limited || res.status >= 500)) {
      const wait = limited ? waitSeconds(res, maxWaitSeconds) : 2 ** attempt;
      if (wait !== undefined) {
        await http.sleep(wait * 1000);
        continue;
      }
    }
    const text = await res.text().catch(() => "");
    const message = redact(
      /"(?:message|error)"\s*:\s*(?:\{[^}]*?"message"\s*:\s*)?"([^"]{1,200})"/.exec(text)?.[1] ??
        "",
    );
    throw new SourceError(
      `${service} answered ${res.status}${message ? `: ${message}` : ""}${
        res.status === 401 ? " (check the API key)" : ""
      }`,
      res.status,
    );
  }
}
