// Copies the template placeholder images from the studio's public/ folder, so the docs site's
// Remotion Player previews resolve the same `staticFile("templates/...")` paths.
import { cpSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const docs = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const from = resolve(docs, "../studio/public/templates");
const to = resolve(docs, "public/templates");
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
console.log("copied template assets -> public/templates");
