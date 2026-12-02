// GET /api/account/access: what the signed-in visitor's licenses unlock, for client pages such
// as the playground. Asked only by browsers that carry the signed-in hint cookie.
import type { NextRequest } from "next/server";
import { accessFor } from "@/server/account";
import { customerForSession, SESSION_COOKIE } from "@/server/auth";

const NONE = { signedIn: false, proComponents: false, templates: false };

export async function GET(request: NextRequest) {
  const signedIn = await customerForSession(request.cookies.get(SESSION_COOKIE)?.value);
  const body = signedIn ? { signedIn: true, ...(await accessFor(signedIn.customer.id)) } : NONE;
  return Response.json(body, { headers: { "cache-control": "private, no-store" } });
}
