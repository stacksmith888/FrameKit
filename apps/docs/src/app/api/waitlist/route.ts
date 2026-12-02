import { NextResponse } from "next/server";
import { z } from "zod";
import { getWaitlistProvider, type WaitlistProvider } from "@/lib/waitlist";
import { errorMessage, log } from "@/server/log";

const bodySchema = z.object({
  email: z.email().max(254),
  source: z.string().max(64).optional(),
  // Honeypot: hidden from people, filled in by naive bots.
  website: z.string().optional(),
});

let provider: WaitlistProvider | undefined;

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  const { email, source, website } = parsed.data;
  // Pretend success for bots so they don't retry.
  if (website) return NextResponse.json({ ok: true, status: "added" });

  try {
    provider ??= getWaitlistProvider();
    const status = await provider.add({
      email: email.trim().toLowerCase(),
      source,
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true, status });
  } catch (error) {
    log.error("waitlist signup failed", { error: errorMessage(error) });
    return NextResponse.json(
      { ok: false, error: "Could not save your signup. Please try again later." },
      { status: 500 },
    );
  }
}
