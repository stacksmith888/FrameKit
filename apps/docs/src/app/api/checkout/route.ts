// POST /api/checkout (form field `tier`): creates a checkout session with the payment provider
// and redirects the buyer to it. Discount codes are entered on the provider's checkout page.
import type { NextRequest } from "next/server";
import { z } from "zod";
import { PAID_TIERS } from "@/lib/pricing";
import { forbiddenCrossSite, isSameOrigin, seeOther } from "@/server/http";
import { errorMessage, log } from "@/server/log";
import { getPaymentProvider } from "@/server/payments";
import { clientIp, LIMITS, rateLimit } from "@/server/rate-limit";

const formSchema = z.object({ tier: z.enum(PAID_TIERS) });

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return forbiddenCrossSite();
  const origin = request.nextUrl.origin;
  const back = (code: string) => seeOther(`${origin}/pricing?checkout=${code}#plans`);

  const form = formSchema.safeParse(Object.fromEntries(await request.formData()));
  if (!form.success) return back("invalid");

  const limit = await rateLimit("checkout", clientIp(request.headers), LIMITS.checkout);
  if (!limit.ok) return back("busy");

  try {
    const checkout = await getPaymentProvider().createCheckout({
      tier: form.data.tier,
      successUrl: `${origin}/thank-you?session={CHECKOUT_ID}`,
      returnUrl: `${origin}/pricing`,
    });
    log.info("checkout created", { tier: form.data.tier });
    return seeOther(checkout.url);
  } catch (error) {
    log.error("checkout failed", { tier: form.data.tier, error: errorMessage(error) });
    return back("error");
  }
}
