// GET /api/downloads/templates: the Pro templates as a zip, for licenses that include them.
// Authenticated with "Authorization: Bearer <key>" (scripts, curl); the account page adds
// signed-in downloads.
import type { NextRequest } from "next/server";
import { log } from "@/server/log";
import { readTemplatesZip, TEMPLATES_ZIP } from "@/server/pro-files";
import { clientIp, LIMITS, rateLimit, tooManyRequests } from "@/server/rate-limit";
import { requireLicense } from "@/server/store/licenses";

export async function GET(request: NextRequest) {
  const byIp = await rateLimit("download-ip", clientIp(request.headers), LIMITS.account);
  if (!byIp.ok) return tooManyRequests(byIp, "Too many downloads");
  const check = await requireLicense(
    request.headers.get("authorization"),
    "templates",
    request.nextUrl.origin,
  );
  if (!check.ok) {
    return Response.json({ error: check.error, message: check.message }, { status: check.status });
  }
  const zip = await readTemplatesZip();
  if (!zip) {
    log.error("templates zip missing from the build", { licenseId: check.license.id });
    return Response.json({ error: "unavailable", message: "Try again later." }, { status: 503 });
  }
  log.info("templates downloaded", { licenseId: check.license.id });
  return new Response(new Uint8Array(zip), {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="${TEMPLATES_ZIP}"`,
      "cache-control": "private, no-store",
    },
  });
}
