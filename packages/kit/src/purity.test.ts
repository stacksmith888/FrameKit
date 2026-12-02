import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const SRC = dirname(fileURLToPath(import.meta.url));

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Things that would make a frame depend on wall-clock time or chance instead of `progress`. */
const FORBIDDEN: Array<[RegExp, string]> = [
  [/\bDate\.now\b|\bnew Date\(/, "wall-clock time"],
  [/\bperformance\.now\b/, "wall-clock time"],
  [/\bMath\.random\b/, "unseeded randomness (use random(seed) from core/random)"],
  [/\bsetTimeout\b|\bsetInterval\b|\brequestAnimationFrame\b/, "timers"],
  [/\buse(State|Effect|LayoutEffect|Reducer)\b/, "stateful hooks"],
  // `transition` as a Tailwind class or CSS property, not inside names like `fk-wipe-transition`.
  [
    /\banimate-[a-z]|(?<![-\w])transition(-[a-z]+)?\b|@keyframes|animation:/,
    "CSS animation/transition",
  ],
  [/\bwindow\.|\bdocument\./, "DOM globals"],
];

const files = (dir: string) =>
  walk(join(SRC, dir)).filter((f) => /\.tsx?$/.test(f) && !f.includes(".test."));

describe("views and core are pure", () => {
  for (const file of [...files("views"), ...files("core")]) {
    it(file.slice(SRC.length + 1).replace(/\\/g, "/"), () => {
      const code = readFileSync(file, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");
      for (const [re, why] of FORBIDDEN) {
        expect(re.test(code), `uses ${why}: ${re}`).toBe(false);
      }
    });
  }
});
