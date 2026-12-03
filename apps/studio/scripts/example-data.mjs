// Copies the data files examples load while rendering (catalog `data`: a CSV, a recording) from
// their folders in src/examples/ to <public>/example-data/<id>/, where staticFile() finds them.
// The copies are build output (git-ignored); the files themselves live with each example.
//
//   node scripts/example-data.mjs            # into the studio's public/
//   import { syncExampleData } from ".../example-data.mjs"   # e.g. the docs site's public/
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { EXAMPLES, examplePath } from "../src/examples/catalog.ts";

const studio = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function syncExampleData(publicDir = join(studio, "public")) {
  const root = join(publicDir, "example-data");
  rmSync(root, { recursive: true, force: true });
  let count = 0;
  for (const e of EXAMPLES) {
    for (const file of e.data ?? []) {
      mkdirSync(join(root, e.id), { recursive: true });
      cpSync(join(studio, "src/examples", examplePath(e), file), join(root, e.id, file));
      count++;
    }
  }
  return count;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(`copied ${syncExampleData()} example data file(s) -> public/example-data`);
}
