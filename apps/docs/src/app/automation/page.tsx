import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { WORKFLOW_YAML } from "@/lib/try";

export const metadata: Metadata = {
  title: "Automation: release and stats videos from CI",
  description:
    "A GitHub Action and CLI that turn each release into changelog videos and each month into a stats video, rendered on your own runner.",
  alternates: { canonical: "/automation" },
};

const INPUTS: [string, string, string][] = [
  ["license-key", "required", "Your FrameKit license key (Pro or Team), from a repository secret"],
  ["api-url", "", "FrameKit's address, from your license email"],
  ["tag", "the release", "The release to render, for workflow_dispatch"],
  ["sizes", ".framekit.json", "landscape, square, vertical"],
  ["config-path", ".framekit.json", "Brand config: theme, logo, accent color, sizes"],
  ["upload-to-release", "true", "Attach the MP4s and posters to the release"],
  ["upload-artifact", "true", "Keep them as a workflow artifact"],
  ["update-release-body", "false", "Add the poster, linked to the video, to the release notes"],
  ["fail-on-error", "false", "Fail the job when no video is made (warnings by default)"],
];

const STATS = `# Last month, from every source that is set up
npx @framekit/cli render stats

# A given month and sources
npx @framekit/cli render stats --month 2026-11 --sources github,stripe,plausible`;

export default function AutomationPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-12 px-6 py-12">
      <header className="space-y-3">
        <p className="m-0 text-sm font-semibold tracking-wide text-indigo-600 uppercase">
          FrameKit Automation · Pro and Team
        </p>
        <h1 className="m-0 text-4xl font-bold tracking-tight">
          Videos from your releases and numbers
        </h1>
        <p className="m-0 text-lg text-slate-600">
          A GitHub Action renders a{" "}
          <Link href="/templates/changelog" className="font-semibold text-indigo-600">
            changelog video
          </Link>{" "}
          in three sizes each time you publish a release, and the CLI turns a month of GitHub,
          Stripe and Plausible numbers into a{" "}
          <Link href="/templates/stats-recap" className="font-semibold text-indigo-600">
            stats video
          </Link>
          . Everything renders on your own runner or machine.
        </p>
        <p className="m-0">
          <Link href="/try" className="font-semibold text-indigo-600">
            Try it with your repository →
          </Link>
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="m-0 text-2xl font-semibold">Release videos with the GitHub Action</h2>
        <p className="m-0 text-slate-600">
          Add your license key as the repository secret <code>FRAMEKIT_LICENSE_KEY</code> and this
          workflow as <code>.github/workflows/release-video.yml</code>. Each published release gets
          an MP4 and a poster per size, attached to the release, with a job summary showing the
          posters. The browser, the CLI and the template are cached between runs.
        </p>
        <CodeBlock lang="yaml" code={WORKFLOW_YAML} />
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="py-1 font-medium">Input</th>
              <th className="py-1 font-medium">Default</th>
              <th className="py-1 font-medium">What</th>
            </tr>
          </thead>
          <tbody>
            {INPUTS.map(([name, def, what]) => (
              <tr key={name} className="border-t border-slate-200">
                <td className="py-1.5 font-mono">{name}</td>
                <td className="py-1.5 font-mono text-slate-600">{def}</td>
                <td className="py-1.5 text-slate-700">{what}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="m-0 text-slate-600">
          Your release never fails because of FrameKit: a bad key or an outage is a warning, and the
          job goes on (set <code>fail-on-error: true</code> to change that). If FrameKit cannot be
          reached, the template cached by an earlier run is used.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="m-0 text-2xl font-semibold">Monthly stats videos</h2>
        <p className="m-0 text-slate-600">
          GitHub (stars, releases, merged pull requests, new contributors), Stripe with a restricted
          key (MRR, new and churned customers) and Plausible (visitors, pageviews, top page): two to
          four headline numbers with their change from the month before, a bar chart and a line
          chart. A source that fails is left out; a number that cannot be measured shows “—”, never
          a made-up zero. The CLI README explains exactly how MRR is counted.
        </p>
        <CodeBlock lang="bash" code={STATS} />
      </section>

      <section className="space-y-3">
        <h2 className="m-0 text-2xl font-semibold">Privacy</h2>
        <p className="m-0 text-slate-600">
          Your release notes, metrics, logo and videos never leave your runner or machine. FrameKit
          receives only your license key, to check it and send the template. The CLI and the Action
          have no analytics or telemetry. The renderer loads the Inter and JetBrains Mono fonts from
          Google Fonts.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="m-0 text-2xl font-semibold">Remotion license</h2>
        <p className="m-0 text-slate-600">
          The videos are rendered with Remotion, which has its own license: free for individuals and
          companies of up to 3 people; others need a Company License (
          <a href="https://remotion.dev/pricing" className="text-indigo-600" rel="noreferrer">
            remotion.dev/pricing
          </a>
          ).
        </p>
      </section>

      <p className="m-0">
        <Link
          href="/pricing"
          className="inline-block rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-500"
        >
          See pricing
        </Link>
      </p>
    </main>
  );
}
