/**
 * Builds the templates download, framekit-templates.zip. Without paid plans (src/lib/plans.ts)
 * it is public: public/downloads/framekit-templates.zip. With them, it goes to
 * .registry/pro-out/downloads/ and is served only to licenses that include templates
 * (GET /api/downloads/templates).
 *
 *   framekit/            the kit source (all components, theme presets, helpers)
 *   templates/           the four video templates and their shared parts
 *   public/templates/    placeholder images the templates use (staticFile paths)
 *   README.md
 *
 * Imports are rewritten so the folder works on its own: `@framekit/kit/<x>` points at
 * ./framekit/<x>, and the kit's Node-style `./file.js` imports become `./file`.
 * Run: pnpm gen:downloads (part of `dev` and `build`).
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { PAID_PLANS } from "../src/lib/plans";
import { REMOTION_LICENSE_NOTE, REMOTION_PRICING_URL } from "../src/lib/pricing";
import { zip, type ZipEntry } from "../src/server/zip";

const docs = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const kitSrc = resolve(docs, "../../packages/kit/src");
const templatesSrc = resolve(docs, "../studio/src/templates");
const assetsSrc = resolve(docs, "../studio/public/templates");
const privateZip = join(docs, ".registry/pro-out/downloads/framekit-templates.zip");
const publicZip = join(docs, "public/downloads/framekit-templates.zip");
const out = PAID_PLANS ? privateZip : publicZip;

const SKIP = /(\.test\.tsx?|\/test\/.*)$/;

function files(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => relative(dir, join(d.parentPath, d.name)).split(sep).join("/"))
    .filter((f) => !SKIP.test(`/${f}`))
    .sort();
}

const dropJs = (code: string) =>
  code.replace(/(from\s+["']|import\s+["'])(\.{1,2}\/[^"']+)\.js(["'])/g, "$1$2$3");

/** `@framekit/kit/<x>` → a relative import of framekit/<x> from `file` (a zip path). */
function pointAtKit(code: string, file: string): string {
  return code.replace(/(["'])@framekit\/kit\/([\w/-]+)\1/g, (_, q: string, sub: string) => {
    let rel = posix.relative(posix.dirname(file), `framekit/${sub}`);
    if (!rel.startsWith(".")) rel = `./${rel}`;
    return `${q}${rel}${q}`;
  });
}

const README = `# FrameKit templates

Four Remotion video templates (product launch, stats recap, changelog, testimonial reel) with
the complete FrameKit kit they are built from. Free to use under the FrameKit license:
https://framekit.dev/license (no reselling or redistributing the kit or templates themselves).

## Use

1. Copy \`framekit/\`, \`templates/\` and \`public/templates/\` into your Remotion project
   (keep \`framekit/\` and \`templates/\` side by side, or update the imports).
2. Install the peer packages: \`npm i remotion @remotion/player zod react react-dom\`.
3. Import \`framekit/theme/framekit.css\` once, after Tailwind CSS v4.
4. Register the templates in your Remotion Root: each gets a folder with its vertical, square
   and landscape compositions (\`ProductLaunch-vertical\` and so on):

\`\`\`tsx
import { TemplateFolder } from "./templates/TemplateFolder";
import { TEMPLATES } from "./templates";

export const Root = () => TEMPLATES.map((t) => <TemplateFolder key={t.id} template={t} />);
\`\`\`

5. Render one: \`npx remotion render ProductLaunch-vertical out/launch.mp4 --props=./props.json\`,
   or open \`npx remotion studio\` to edit the props live.

Each template's \`schema.ts\` documents its props and defaults; \`templates/meta.ts\` lists the
sizes (vertical, square, landscape) and durations.

${REMOTION_LICENSE_NOTE} ${REMOTION_PRICING_URL}
`;

export function buildDownloads(): { entries: number; bytes: number } {
  const entries: ZipEntry[] = [{ path: "README.md", data: README }];
  for (const f of files(kitSrc)) {
    const path = `framekit/${f}`;
    const raw = readFileSync(join(kitSrc, f));
    entries.push({ path, data: /\.tsx?$/.test(f) ? dropJs(raw.toString("utf8")) : raw });
  }
  for (const f of files(templatesSrc)) {
    const path = `templates/${f}`;
    entries.push({
      path,
      data: pointAtKit(dropJs(readFileSync(join(templatesSrc, f), "utf8")), path),
    });
  }
  for (const f of files(assetsSrc)) {
    entries.push({ path: `public/templates/${f}`, data: readFileSync(join(assetsSrc, f)) });
  }
  const archive = zip(entries);
  // Never leave a public copy from an earlier build without paid plans.
  rmSync(PAID_PLANS ? publicZip : privateZip, { force: true });
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, archive);
  return { entries: entries.length, bytes: archive.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { entries, bytes } = buildDownloads();
  console.log(
    `downloads: ${entries} files, ${Math.round(bytes / 1024)} KB -> ${relative(docs, out).split(sep).join("/")}`,
  );
}
