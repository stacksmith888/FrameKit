// GET /api/pro/bundles/<slug>@<version>.tgz: a template bundle for FrameKit Automation (the
// `framekit` CLI and the GitHub Action), for license keys whose plan includes the templates.
//   Authorization: Bearer <key>
//   If-None-Match: "<sha256>"   the copy the CLI has cached: 304 when it is still current
// The response carries the archive's SHA-256 (x-framekit-sha256, and as the ETag), which the CLI
// checks before unpacking. 401 missing or invalid key, 403 revoked or not in the plan, 404 no
// such bundle, 429 rate limited, 503 not built. Errors are JSON with a `message` the CLI prints.
import type { NextRequest } from "next/server";
import { log } from "@/server/log";
import { BUNDLE_FILE, readBundle, readBundleManifest } from "@/server/pro-files";
import { clientIp, LIMITS, rateLimit, tooManyRequests } from "@/server/rate-limit";
import { requireLicense } from "@/server/store/licenses";

const PRIVATE = { "cache-control": "private, no-store", vary: "authorization" };

const error = (status: number, code: string, message: string) =>
  Response.json({ error: code, message }, { status, headers: PRIVATE });

export async function GET(request: NextRequest, ctx: RouteContext<"/api/pro/bundles/[file]">) {
  const byIp = await rateLimit("bundle-ip", clientIp(request.headers), LIMITS.registryIp);
  if (!byIp.ok) return tooManyRequests(byIp, "Too many bundle requests");

  const check = await requireLicense(
    request.headers.get("authorization"),
    "templates",
    request.nextUrl.origin,
  );
  if (!check.ok) return error(check.status, check.error, check.message);
  const byKey = await rateLimit("bundle-key", check.license.keyId, LIMITS.bundleKey);
  if (!byKey.ok) return tooManyRequests(byKey, "Too many bundle downloads for this license");

  const { file } = await ctx.params;
  const match = BUNDLE_FILE.exec(file);
  const manifest = await readBundleManifest();
  if (manifest.size === 0) {
    log.error("no template bundles in the build");
    return error(503, "unavailable", "Template bundles are not available. Try again later.");
  }
  const info = match ? manifest.get(`${match[1]}@${match[2]}`) : undefined;
  if (!info) {
    const slug = match?.[1];
    const versions = [...manifest.keys()].filter((id) => slug && id.startsWith(`${slug}@`));
    return error(
      404,
      "not_found",
      versions.length
        ? `This version of the ${slug} template is no longer available (now: ${versions.join(", ")}). Update @framekit/cli.`
        : `There is no template bundle "${file.slice(0, 60)}".`,
    );
  }

  const etag = `"${info.sha256}"`;
  const headers = { ...PRIVATE, etag, "x-framekit-sha256": info.sha256 };
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }
  const data = await readBundle(info.id);
  if (!data) {
    log.error("template bundle missing from the build", { bundle: info.id });
    return error(503, "unavailable", "The template bundle is not available. Try again later.");
  }
  log.info("template bundle served", { bundle: info.id, licenseId: check.license.id });
  return new Response(new Uint8Array(data), {
    headers: {
      ...headers,
      "content-type": "application/gzip",
      "content-length": String(data.length),
      "content-disposition": `attachment; filename="${info.id}.tgz"`,
    },
  });
}
