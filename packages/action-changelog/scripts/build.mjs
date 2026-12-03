// Bundles the action into dist/index.mjs (one file with the Actions toolkit; the CLI itself is
// installed from npm at run time, pinned to the version below).
import { readFileSync, rmSync } from "node:fs";
import { build } from "esbuild";

const root = new URL("..", import.meta.url);
const cli = JSON.parse(readFileSync(new URL("../cli/package.json", root), "utf8"));
rmSync(new URL("dist", root), { recursive: true, force: true });

await build({
  entryPoints: [new URL("src/index.ts", root).pathname.replace(/^\/(\w:)/, "$1")],
  outfile: new URL("dist/index.mjs", root).pathname.replace(/^\/(\w:)/, "$1"),
  bundle: true,
  platform: "node",
  target: "node24",
  format: "esm",
  minify: true,
  legalComments: "linked",
  define: { __CLI_VERSION__: JSON.stringify(cli.version) },
  // Some toolkit dependencies are CommonJS and call require().
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
  logLevel: "warning",
});
console.log(`dist/index.mjs (runs @framekit/cli ${cli.version})`);
