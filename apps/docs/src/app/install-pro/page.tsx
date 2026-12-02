import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { LICENSE_ENV, proSetup } from "@/lib/pro-setup";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Install FrameKit Pro",
  description:
    "Connect your project to the private FrameKit Pro registry with your license key and install Pro components with the shadcn CLI.",
  alternates: { canonical: "/install-pro" },
};

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="m-0 text-xl font-semibold">
        {n}. {title}
      </h2>
      {children}
    </section>
  );
}

const ERRORS: [string, string][] = [
  [
    "401",
    `No key was sent, or it is not valid. Check that ${LICENSE_ENV} is set in the shell or .env file the CLI reads, and that components.json has the headers block.`,
  ],
  [
    "403",
    "The key is valid but the license is no longer active (refunded or disputed), or the plan does not include what you asked for.",
  ],
  ["404", "There is no Pro component with that name. Free components install from /r/<name>.json."],
  ["429", "Too many requests in a short time. Wait a minute and try again."],
];

export default function InstallProPage() {
  const setup = proSetup(SITE_URL);
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-6 py-12">
      <header className="space-y-3">
        <h1 className="m-0 text-4xl font-bold tracking-tight">Install FrameKit Pro</h1>
        <p className="m-0 text-lg text-slate-600">
          Pro components install with the shadcn CLI from a private registry that checks your
          license key. You need the key from your purchase email (or a new one from your{" "}
          <Link href="/account" className="underline">
            account
          </Link>
          ).
        </p>
      </header>

      <Step n={1} title="Add your license key to the environment">
        <p className="m-0 text-slate-700">
          Put it in <code>.env.local</code> (or <code>.env</code>), which the shadcn CLI reads. Keep
          it out of git: treat it like a password.
        </p>
        <CodeBlock lang="bash" title=".env.local" code={`${LICENSE_ENV}=fk_live_…`} />
      </Step>

      <Step n={2} title="Add the Pro registry to components.json">
        <p className="m-0 text-slate-700">
          The CLI replaces <code>{`\${${LICENSE_ENV}}`}</code> with the value from your environment
          and sends it with every request to the registry.
        </p>
        <CodeBlock lang="json" title="components.json" code={setup.componentsJson} />
      </Step>

      <Step n={3} title="Install Pro components">
        <CodeBlock lang="bash" title="Terminal" code={setup.command} />
        <p className="m-0 text-slate-700">
          Any Pro component works the same way: <code>@framekit-pro/&lt;name&gt;</code>, with the
          names from the{" "}
          <Link href="/components" className="underline">
            component list
          </Link>
          . Shared helpers install automatically from the free registry.
        </p>
      </Step>

      <Step n={4} title="CI and teammates">
        <p className="m-0 text-slate-700">
          Add <code>{LICENSE_ENV}</code> as a secret in CI if your pipeline runs the shadcn CLI. On
          a Team plan everyone may use the same key, up to your seat count. You can check what a key
          is for at any time:
        </p>
        <CodeBlock lang="bash" title="Terminal" code={setup.check} />
      </Step>

      <Step n={5} title="Templates and GitHub (Pro and Team)">
        <p className="m-0 text-slate-700">
          Add GitHub usernames on your{" "}
          <Link href="/account" className="underline">
            account page
          </Link>{" "}
          for read access to the private FrameKit repository. The templates are also a zip download,
          from the account page or with your key:
        </p>
        <CodeBlock lang="bash" title="Terminal" code={setup.download} />
      </Step>

      <section className="space-y-3" aria-labelledby="errors">
        <h2 id="errors" className="m-0 text-xl font-semibold">
          If something goes wrong
        </h2>
        <dl className="m-0 space-y-3">
          {ERRORS.map(([code, text]) => (
            <div key={code} className="flex gap-4">
              <dt className="w-12 shrink-0 font-mono font-semibold">{code}</dt>
              <dd className="m-0 text-slate-700">{text}</dd>
            </div>
          ))}
        </dl>
        <p className="m-0 text-sm text-slate-600">
          Lost your key or think it leaked? Generate a new one on your account page; the old one
          stops working right away. Your use is covered by the{" "}
          <Link href="/license" className="underline">
            FrameKit license
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
