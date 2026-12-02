// Transactional email content. Plain HTML that renders in every client, with a text version.
// Everything interpolated is escaped.
import { ENTITLEMENTS, TIERS, type PaidTierId } from "@/lib/pricing";
import { proSetup } from "@/lib/pro-setup";
import type { Email } from "./index";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function layout(title: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f8fafc;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="margin:0 0 24px;font-weight:700;font-size:18px">FrameKit</p>
<h1 style="margin:0 0 16px;font-size:22px">${esc(title)}</h1>
${body}
<p style="margin:32px 0 0;font-size:12px;color:#64748b">You received this because of a FrameKit purchase or sign-in request.</p>
</div></body></html>`;
}

const p = (html: string) => `<p style="margin:0 0 16px;line-height:1.55">${html}</p>`;
const code = (text: string) =>
  `<pre style="margin:0 0 16px;padding:12px 14px;background:#0f172a;color:#e2e8f0;border-radius:8px;font-size:13px;white-space:pre-wrap;word-break:break-all">${esc(text)}</pre>`;
const link = (href: string, label: string) =>
  `<a href="${esc(href)}" style="color:#4f46e5">${esc(label)}</a>`;

export function welcomeEmail(input: {
  to: string;
  key: string;
  tier: PaidTierId;
  site: string;
  orderId: string;
  keyId: string;
}): Email {
  const tierName = TIERS.find((t) => t.id === input.tier)!.name;
  const { seats, templates } = ENTITLEMENTS[input.tier];
  const setup = proSetup(input.site);
  const account = `${input.site}/account`;
  const html = layout(
    `Your FrameKit ${tierName} license`,
    [
      p(
        "Thanks for buying FrameKit. Here is your license key. It is shown only in this email, so keep it somewhere safe (a password manager or your CI secrets). You can replace it from your account page at any time.",
      ),
      code(input.key),
      p(
        "<strong>Install Pro components</strong>: add the key to your project's environment (for example <code>.env.local</code>, never committed):",
      ),
      code(`FRAMEKIT_LICENSE_KEY=${input.key}`),
      p("Add the FrameKit Pro registry to <code>components.json</code>:"),
      code(setup.componentsJson),
      p("Then install any Pro component:"),
      code(setup.command),
      p(
        `Full setup guide, CI and troubleshooting: ${link(`${input.site}/install-pro`, `${input.site}/install-pro`)}`,
      ),
      templates
        ? p(
            `<strong>Templates and source on GitHub</strong>: add your GitHub username on your ${link(account, "account page")} and you will get read access to the private FrameKit repository${seats > 1 ? ` (up to ${seats} people)` : ""}. A zip download is there too.`,
          )
        : "",
      p(`Manage your license, keys and receipts: ${link(account, account)}`),
      p(
        `What your license allows: ${link(`${input.site}/license`, "FrameKit license")}. Video rendering also needs a Remotion license for companies over 3 people (${link("https://remotion.dev/pricing", "remotion.dev/pricing")}).`,
      ),
    ].join("\n"),
  );
  const text = [
    `Your FrameKit ${tierName} license`,
    "",
    "License key (shown only here, keep it safe):",
    input.key,
    "",
    "Install Pro components:",
    `1. Add to .env.local: FRAMEKIT_LICENSE_KEY=${input.key}`,
    "2. Add to components.json:",
    setup.componentsJson,
    `3. ${setup.command}`,
    `Setup guide: ${input.site}/install-pro`,
    "",
    ...(templates
      ? [
          `Templates on GitHub: add your GitHub username at ${account} (zip download there too).`,
          "",
        ]
      : []),
    `Account: ${account}`,
    `License: ${input.site}/license`,
  ].join("\n");
  return {
    to: input.to,
    subject: `Your FrameKit ${tierName} license key`,
    html,
    text,
    tag: "welcome",
    // One welcome per issued key: a retry after a failed send uses a new key id.
    idempotencyKey: `welcome/${input.orderId}/${input.keyId}`,
  };
}

export function revokedEmail(input: {
  to: string;
  site: string;
  orderId: string;
  reason: "refund" | "dispute";
}): Email {
  const why =
    input.reason === "refund"
      ? "Your FrameKit order was refunded"
      : "A payment dispute was opened for your FrameKit order";
  const html = layout(
    "Your FrameKit license was deactivated",
    [
      p(
        `${esc(why)}, so its license key no longer works and access to the private FrameKit repository has been removed.`,
      ),
      p(
        `If this is a mistake, reply to this email. License terms: ${link(`${input.site}/license`, "FrameKit license")}.`,
      ),
    ].join("\n"),
  );
  const text = `${why}, so its license key no longer works and access to the private FrameKit repository has been removed.\n\nIf this is a mistake, reply to this email.\nLicense: ${input.site}/license`;
  return {
    to: input.to,
    subject: "Your FrameKit license was deactivated",
    html,
    text,
    tag: "revoked",
    idempotencyKey: `revoked/${input.orderId}`,
  };
}

const button = (href: string, label: string) =>
  `<p style="margin:0 0 16px"><a href="${esc(href)}" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:8px">${esc(label)}</a></p>`;

/** The magic sign-in link. Valid once, for `minutes`. */
export function signInEmail(input: { to: string; link: string; minutes: number }): Email {
  const html = layout(
    "Sign in to FrameKit",
    [
      p(
        `Use this button to sign in to your FrameKit account. It works once, for ${input.minutes} minutes.`,
      ),
      button(input.link, "Sign in"),
      p(`Or paste this link into your browser:<br>${link(input.link, input.link)}`),
      p("If you didn't ask to sign in, ignore this email: nothing happens without the link."),
    ].join("\n"),
  );
  const text = `Sign in to FrameKit (works once, for ${input.minutes} minutes):\n${input.link}\n\nIf you didn't ask to sign in, ignore this email.`;
  return { to: input.to, subject: "Your FrameKit sign-in link", html, text, tag: "sign-in" };
}

/** Sent instead of a sign-in link when the address has no purchases. */
export function noAccountEmail(input: { to: string; site: string }): Email {
  const html = layout(
    "No FrameKit purchase for this address",
    [
      p(
        "Someone (hopefully you) asked to sign in to FrameKit with this email address, but we have no purchase for it. Sign in with the address you used at checkout.",
      ),
      p(`Plans: ${link(`${input.site}/pricing`, `${input.site}/pricing`)}`),
    ].join("\n"),
  );
  const text = `Someone asked to sign in to FrameKit with this address, but we have no purchase for it. Sign in with the address you used at checkout.\n\nPlans: ${input.site}/pricing`;
  return { to: input.to, subject: "Signing in to FrameKit", html, text, tag: "no-account" };
}

/** Security notice after a key was replaced. Never contains the key. */
export function keyRegeneratedEmail(input: { to: string; site: string; keyLast4: string }): Email {
  const account = `${input.site}/account`;
  const html = layout(
    "Your FrameKit license key was replaced",
    [
      p(
        `A new license key (ending in <strong>${esc(input.keyLast4)}</strong>) was created from your account, and the old key stopped working. Update <code>FRAMEKIT_LICENSE_KEY</code> wherever you use it, including CI.`,
      ),
      p(
        `If this wasn't you, sign in at ${link(account, account)} and replace the key again, then reply to this email.`,
      ),
    ].join("\n"),
  );
  const text = `A new FrameKit license key (ending in ${input.keyLast4}) was created from your account and the old key stopped working. Update FRAMEKIT_LICENSE_KEY wherever you use it, including CI.\n\nIf this wasn't you: ${account}`;
  return {
    to: input.to,
    subject: "Your FrameKit license key was replaced",
    html,
    text,
    tag: "key-regenerated",
  };
}
