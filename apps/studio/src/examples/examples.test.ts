import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import * as kit from "@framekit/kit/remotion";
import { describe, expect, it } from "vitest";
import {
  compositionId,
  EXAMPLE_CATEGORIES,
  EXAMPLE_FPS,
  EXAMPLE_SIZES,
  EXAMPLES,
  examplePath,
  getExample,
} from "./catalog";
import { EXAMPLE_MODULES } from "./index";
import { EXAMPLE_LOADERS } from "./loaders";
import { eventCountdownSchema, totalSeconds } from "./motion-graphics/event-countdown/schema";
import { interviewLowerThirdsSchema } from "./motion-graphics/interview-lower-thirds/schema";
import { beatsOf, kineticQuoteSchema, MIN_LINE_MS } from "./motion-graphics/kinetic-quote/schema";

const here = resolve(import.meta.dirname);
const repo = resolve(here, "../../../..");
const docsPublic = join(repo, "apps/docs/public/examples");

const metadataOf = async (id: string) => {
  const m = EXAMPLE_MODULES[id]!;
  return m.calculateMetadata({
    props: m.props,
    defaultProps: m.props,
    abortSignal: new AbortController().signal,
    compositionId: id,
    isRendering: false,
  });
};

describe("examples catalog", () => {
  it("has unique ids that are valid composition ids", () => {
    const ids = EXAMPLES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of EXAMPLES) {
      for (const s of e.sizes) expect(compositionId(e.id, s)).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("finds examples by id", () => {
    expect(getExample("channel-intro")?.category).toBe("motion-graphics");
    expect(getExample("nope")).toBeUndefined();
  });

  it("only names kit components that @framekit/kit/remotion exports", () => {
    for (const e of EXAMPLES) {
      for (const c of e.components) expect(kit, `${e.id}: ${c}`).toHaveProperty(c);
    }
  });

  it("renders every category with examples in CI, a 2-second clip each", () => {
    const ci = readFileSync(join(repo, ".github/workflows/ci.yml"), "utf8");
    expect(ci).toContain("pnpm examples:render --category=${{ matrix.category }} --frames=0-59");
    for (const c of EXAMPLE_CATEGORIES) {
      if (EXAMPLES.some((e) => e.category === c.id)) expect(ci).toContain(`- ${c.id}`);
    }
  });
});

describe.each(EXAMPLES.map((e) => [e.id, e] as const))("%s", (id, e) => {
  const dir = join(here, examplePath(e));

  it("has index.tsx, schema.ts, props.json and a README with its render command", () => {
    for (const f of ["index.tsx", "schema.ts", "props.json", "README.md"]) {
      expect(existsSync(join(dir, f)), f).toBe(true);
    }
    expect(readFileSync(join(dir, "README.md"), "utf8")).toContain(`pnpm examples:render ${id}`);
  });

  it("uses kit components through the public package, never kit or studio internals", () => {
    const code = readFileSync(join(dir, "index.tsx"), "utf8");
    expect(code).toContain('from "@framekit/kit/remotion"');
    expect(code).not.toMatch(/from "(\.\.\/)+(templates|demos|props|compositions)\//);
    expect(code).not.toMatch(/packages\/kit\/src/);
  });

  it("is registered for the studio and the docs Player", async () => {
    expect(EXAMPLE_MODULES[id]).toBeDefined();
    expect(await EXAMPLE_LOADERS[id]!()).toBe(EXAMPLE_MODULES[id]);
  });

  it("sample props (props.json) satisfy its schema", () => {
    const m = EXAMPLE_MODULES[id]!;
    const result = m.schema.safeParse(m.props);
    expect(result.error?.issues ?? []).toEqual([]);
  });

  it(`is ${e.seconds} s long with the sample props, as the catalog says`, async () => {
    const meta = await metadataOf(id);
    expect(meta.durationInFrames).toBe(Math.round(e.seconds * EXAMPLE_FPS));
    expect(e.posterSeconds).toBeLessThan(e.seconds);
    expect(e.preview[1]).toBeLessThanOrEqual(e.seconds);
  });

  it("has a poster per size and a preview clip under 2 MB in the docs site", () => {
    for (const s of e.sizes) {
      expect(existsSync(join(docsPublic, "posters", `${id}-${s}.webp`)), s).toBe(true);
    }
    const preview = join(docsPublic, "previews", `${id}.mp4`);
    expect(existsSync(preview)).toBe(true);
    expect(statSync(preview).size).toBeLessThan(2 * 1024 * 1024);
  });

  it("uses only known sizes", () => {
    for (const s of e.sizes) expect(EXAMPLE_SIZES).toHaveProperty(s);
  });
});

describe("kinetic-quote", () => {
  const sample = EXAMPLE_MODULES["kinetic-quote"]!.props as Parameters<typeof beatsOf>[0] & {
    lines: Array<{ text: string; emphasis: string[] }>;
  };

  it("keeps every line on screen for at least 1.5 s", () => {
    for (const b of beatsOf(sample)) expect(b.toMs - b.fromMs).toBeGreaterThanOrEqual(MIN_LINE_MS);
  });

  it("rejects lines that don't match the transcript, naming the word", () => {
    const bad = {
      ...sample,
      lines: [{ text: "I went to the forest", emphasis: [] }, ...sample.lines.slice(1)],
    };
    const r = kineticQuoteSchema.safeParse(bad);
    expect(r.success).toBe(false);
    expect(r.error!.issues[0]!.message).toContain('"woods" in the transcript but "forest"');
  });

  it("rejects a line too short to read", () => {
    const fast = {
      ...sample,
      transcript: sample.transcript.map((w, i) => ({ ...w, startMs: i * 50, endMs: i * 50 + 40 })),
    };
    const r = kineticQuoteSchema.safeParse(fast);
    expect(r.success).toBe(false);
    expect(r.error!.issues.some((i) => i.message.includes("at least 1500 ms"))).toBe(true);
  });
});

describe("interview-lower-thirds", () => {
  const sample = EXAMPLE_MODULES["interview-lower-thirds"]!.props as {
    speakers: Array<{ fromSeconds: number; toSeconds: number }>;
  };

  it("rejects overlapping titles and titles too short to read", () => {
    const [a, b] = sample.speakers;
    const overlapping = { ...sample, speakers: [a, { ...b, fromSeconds: a!.toSeconds - 1 }] };
    expect(interviewLowerThirdsSchema.safeParse(overlapping).success).toBe(false);
    const short = { ...sample, speakers: [{ ...a, toSeconds: a!.fromSeconds + 1 }] };
    expect(interviewLowerThirdsSchema.safeParse(short).success).toBe(false);
  });
});

describe("event-countdown", () => {
  it("lasts the count plus the intro and the closing card", () => {
    const p = eventCountdownSchema.parse(EXAMPLE_MODULES["event-countdown"]!.props);
    expect(totalSeconds(p)).toBeCloseTo(p.countFrom + 2);
  });
});
