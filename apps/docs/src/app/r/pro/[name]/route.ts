// GET /r/pro/<name>.json: a Pro shadcn registry item, for an active license key only.
//   components.json: "registries": { "@framekit-pro": { "url": "<site>/r/pro/{name}.json",
//     "headers": { "Authorization": "Bearer ${FRAMEKIT_LICENSE_KEY}" } } }
// 401 missing or invalid key, 403 revoked, 404 unknown item, 429 rate limited. The shadcn CLI
// prints the JSON `message`. Free items stay public under /r/<name>.json.
import { after, type NextRequest } from "next/server";
import { trackServerEvent } from "@/server/analytics";
import { log } from "@/server/log";
import { readProRegistryItem } from "@/server/pro-files";
import { clientIp, LIMITS, rateLimit, tooManyRequests } from "@/server/rate-limit";
import { requireLicense } from "@/server/store/licenses";

const PRIVATE = { "cache-control": "private, no-store", vary: "authorization" };

export async function GET(request: NextRequest, ctx: RouteContext<"/r/pro/[name]">) {
  const origin = request.nextUrl.origin;
  const byIp = await rateLimit("registry-ip", clientIp(request.headers), LIMITS.registryIp);
  if (!byIp.ok) return tooManyRequests(byIp, "Too many registry requests");

  const { name: file } = await ctx.params;
  const name = file.endsWith(".json") ? file.slice(0, -".json".length) : null;
  if (!name) return notFound(origin, file);

  const check = await requireLicense(request.headers.get("authorization"), "proComponents", origin);
  if (!check.ok) {
    return Response.json(
      { error: check.error, message: check.message },
      { status: check.status, headers: PRIVATE },
    );
  }
  const byKey = await rateLimit("registry-key", check.license.keyId, LIMITS.registryKey);
  if (!byKey.ok) return tooManyRequests(byKey, "Too many registry requests for this license");

  const item = await readProRegistryItem(name);
  if (!item) return notFound(origin, name);
  log.info("pro registry item served", { licenseId: check.license.id });
  if (name !== "registry" && process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN) {
    after(() =>
      trackServerEvent(
        "registry_install",
        { component: name, tier: "pro" },
        `${origin}/r/pro/${name}.json`,
      ),
    );
  }
  return new Response(item, {
    headers: { ...PRIVATE, "content-type": "application/json; charset=utf-8" },
  });
}

function notFound(origin: string, name: string) {
  return Response.json(
    {
      error: "not_found",
      message: `There is no FrameKit Pro component "${name.slice(0, 60)}". See ${origin}/components for the list; free components install from ${origin}/r/<name>.json.`,
    },
    { status: 404, headers: PRIVATE },
  );
}
