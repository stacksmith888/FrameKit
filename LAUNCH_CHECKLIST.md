# Launch checklist

**FrameKit is free: the store is switched off** (`NEXT_PUBLIC_PAID_PLANS` unset; see
`apps/docs/src/lib/plans.ts`). To launch the free site, only these apply: set
`NEXT_PUBLIC_SITE_URL` for the build, the analytics and waitlist variables if you want them, and
step 5 (legal review: `/terms`, `/privacy` and `/license`). Everything else below is for turning
paid plans back on.

Manual steps to take the FrameKit store from sandbox to live. Every variable is described in
[`apps/docs/.env.example`](apps/docs/.env.example). Do the steps in order and tick them off.

## 1. Polar products and prices (sandbox first)

- [ ] In the Polar **sandbox** (https://sandbox.polar.sh), create three **one-time purchase**
      products, priced as in [`apps/docs/src/lib/pricing.ts`](apps/docs/src/lib/pricing.ts):
      Personal $79, Pro $149, Team $349 (USD). If you change a price, change it in both places.
- [ ] Copy their ids into `POLAR_PRODUCT_ID_PERSONAL`, `POLAR_PRODUCT_ID_PRO`,
      `POLAR_PRODUCT_ID_TEAM`.
- [ ] Create an Organization Access Token with scopes `checkouts:write` and
      `customer_sessions:write` → `POLAR_ACCESS_TOKEN`. Leave `POLAR_SERVER=sandbox`.
- [ ] Add a webhook endpoint `https://<your-domain>/api/webhooks/payments` subscribed to
      `order.paid`, `order.refunded`, `dispute.created` and `dispute.updated`. Copy its secret →
      `POLAR_WEBHOOK_SECRET`.

## 2. Production environment variables

Set these in the hosting provider (production environment), then redeploy:

- [ ] `NEXT_PUBLIC_SITE_URL=https://<your-domain>`, available at **build and run time**
      (registry items embed it at build; emails use it at run time).
- [ ] `DATABASE_URL=postgres://…` for a managed Postgres, and run the migrations as a deploy
      step: `pnpm --filter @framekit/docs db:migrate`.
- [ ] `LICENSE_KEY_PEPPER` and `SESSION_SECRET`: two different random values, 32+ characters
      each (`openssl rand -base64 48`). **Never change the pepper after launch**: every
      license key would stop working.
- [ ] `PAYMENT_PROVIDER=polar`, and make sure `ALLOW_MOCK_PAYMENTS` is **not** set.
- [ ] The Polar variables from step 1.
- [ ] `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM` (see step 4).
- [ ] GitHub variables (step 3).
- [ ] `NEXT_PUBLIC_ANALYTICS_DOMAIN` (and `NEXT_PUBLIC_ANALYTICS_HOST` if self-hosted), after
      adding the site in Plausible. Rebuild after changing them (they are read at build time).
- [ ] `WAITLIST_PROVIDER=webhook` with `WAITLIST_WEBHOOK_URL` and `WAITLIST_WEBHOOK_SECRET`
      (the json file provider is for development).

## 3. GitHub access

- [ ] Create the private Pro repository (or use the existing one) → `GITHUB_REPO=owner/name`.
- [ ] Create a fine-grained personal access token limited to that repository with
      **Administration: Read and write** → `GITHUB_TOKEN`. Note its expiry date and set a
      reminder to rotate it.
- [ ] Team licenses through an organization team (optional): create a team with read access to
      the repository, give the token **Members: Read and write** on the organization, and set
      `GITHUB_ORG` and `GITHUB_TEAM_SLUG`.
- [ ] Test with a sandbox Pro purchase: add a GitHub username on `/account`, accept the invite,
      remove the seat, and check that access is gone.

## 4. Email domain

- [ ] Add and verify the sending domain in Resend (SPF and DKIM records; add DMARC).
- [ ] Set `EMAIL_FROM` to an address on that domain, e.g. `FrameKit <hello@your-domain>`, and
      make sure replies reach a monitored inbox (the emails invite replies).
- [ ] Send yourself a sign-in link and a welcome email from the sandbox and check they arrive
      in the inbox, not spam.

## 5. Legal review

- [ ] Fill in [`apps/docs/src/lib/legal.ts`](apps/docs/src/lib/legal.ts): legal entity and
      address, contact email, governing law, hosting provider.
- [ ] Have `/terms`, `/privacy`, `/refunds` (14-day default) and `/license` reviewed. Then remove
      the "Draft. TODO: review before launch" notices (search the code for
      `TODO: review before launch`).
- [ ] Check that Polar's own checkout terms and your refund policy agree.
- [ ] Confirm the Remotion license notice is still accurate (https://remotion.dev/pricing).

## 6. Launch discount code

- [ ] Create the launch discount in the Polar dashboard: percentage or amount, the products it applies to, an end date and a redemption limit. Codes are entered
      on Polar's checkout page; the site creates no codes itself.
- [ ] Test the code on a sandbox checkout.

## 7. End-to-end test in sandbox

- [ ] Buy each plan with a Polar test card. Check: thank-you page, welcome email with the key,
      `npx shadcn@latest add @framekit-pro/kpi-card` works with the key (see `/install-pro`),
      `/account` sign-in, the templates zip (Pro, Team), the playground unlocks.
- [ ] Refund one order in Polar: the key gets 403 from the registry, GitHub access is removed,
      the buyer gets the deactivation email.
- [ ] Check the logs: no email addresses, keys or tokens, only order and license ids.

## 8. Switch sandbox to live

- [ ] Recreate the three products and the discount in **production** Polar
      (https://polar.sh); copy the new product ids.
- [ ] New production Organization Access Token and a new production webhook endpoint with
      the same events; copy the new secret.
- [ ] Set `POLAR_SERVER=production` and the production token, secret and product ids.
      Redeploy.
- [ ] Make one real purchase with a real card, then refund it. Check the full flow again.
- [ ] Check Lighthouse on the live site and that `/dev/mock-checkout` returns 404.

## After launch

- If a webhook keeps failing (logs show `order fulfillment failed` with an order id), fix the
  cause and run `pnpm fulfill:retry <orderId>` with production environment variables.
- A dispute won in Polar does not reactivate the license automatically: reactivate it in the
  database by hand if you want to.
- Re-render the template posters after changing a template:
  `pnpm --filter @framekit/studio render:posters`.
