import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

export type WaitlistEntry = { email: string; source?: string; createdAt: string };
export type AddResult = "added" | "exists";

/** Where waitlist signups go. Pick one with WAITLIST_PROVIDER; add your own by implementing this. */
export interface WaitlistProvider {
  readonly name: string;
  add(entry: WaitlistEntry): Promise<AddResult>;
}

/**
 * Appends signups to a JSON file (default: data/waitlist.json in the docs app). Meant for local
 * development and self-hosting with a writable disk; serverless hosts need another provider.
 */
export function jsonFileProvider(file: string): WaitlistProvider {
  let queue: Promise<unknown> = Promise.resolve();
  return {
    name: "json",
    add(entry) {
      // Serialize writes so concurrent signups don't overwrite each other.
      const run = queue.then(async (): Promise<AddResult> => {
        let list: WaitlistEntry[] = [];
        try {
          list = JSON.parse(await readFile(file, "utf8")) as WaitlistEntry[];
        } catch (e) {
          if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
        }
        if (list.some((x) => x.email === entry.email)) return "exists";
        list.push(entry);
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, JSON.stringify(list, null, 2) + "\n");
        return "added";
      });
      queue = run.catch(() => undefined);
      return run;
    },
  };
}

/**
 * POSTs each signup as JSON to a URL: a Zapier/Make hook, a Google Apps Script, a serverless
 * function in front of your email tool, etc. Duplicates are the receiver's job.
 */
export function webhookProvider(url: string, secret?: string): WaitlistProvider {
  return {
    name: "webhook",
    async add(entry) {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(secret ? { authorization: `Bearer ${secret}` } : {}),
        },
        body: JSON.stringify(entry),
      });
      if (!res.ok) throw new Error(`waitlist webhook answered ${res.status}`);
      return "added";
    },
  };
}

/** Picks the provider from the environment. */
export function getWaitlistProvider(env: NodeJS.ProcessEnv = process.env): WaitlistProvider {
  const kind = env.WAITLIST_PROVIDER ?? "json";
  if (kind === "webhook") {
    if (!env.WAITLIST_WEBHOOK_URL) throw new Error("WAITLIST_WEBHOOK_URL is not set");
    return webhookProvider(env.WAITLIST_WEBHOOK_URL, env.WAITLIST_WEBHOOK_SECRET);
  }
  if (kind === "json") {
    // The file is only written at runtime, so keep it out of build tracing.
    return jsonFileProvider(
      resolve(/*turbopackIgnore: true*/ env.WAITLIST_FILE ?? "data/waitlist.json"),
    );
  }
  throw new Error(`unknown WAITLIST_PROVIDER "${kind}" (use "json" or "webhook")`);
}
