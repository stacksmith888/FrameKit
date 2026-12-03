// Copies the template placeholder images from the studio's public/ folder, so the docs site's
// Remotion Player previews resolve the same `staticFile("templates/...")` paths, and the
// examples' data files (a CSV, a recording) to public/example-data/.
import { cpSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { syncExampleData } from "../../studio/scripts/example-data.mjs";

const docs = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const from = resolve(docs, "../studio/public/templates");
const to = resolve(docs, "public/templates");
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
console.log("copied template assets -> public/templates");
console.log(
  `copied ${syncExampleData(resolve(docs, "public"))} example data file(s) -> public/example-data`,
);
