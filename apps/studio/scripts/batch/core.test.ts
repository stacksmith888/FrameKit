import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { parseCsv, readRows, runBatch } from "./core.mjs";

// A small batch like the examples': rows with an id, a name and a number.
const row = z.object({ id: z.string(), name: z.string().min(1), score: z.coerce.number().int() });
type Row = z.infer<typeof row>;
const batch = {
  row,
  id: (r: Row) => r.id,
  slug: (r: Row) => `${r.id}-${r.name.toLowerCase()}`,
  props: (r: Row) => ({ person: r }),
};
const ROWS = [
  { id: "a", name: "Ana", score: "3" },
  { id: "b", name: "Ben", score: "5" },
  { id: "c", name: "Cy", score: "8" },
];

let out: string;
beforeEach(() => {
  out = mkdtempSync(join(tmpdir(), "framekit-batch-"));
});
afterEach(() => {
  rmSync(out, { recursive: true, force: true });
});

/** A renderer that writes a stand-in file and remembers what it was asked. */
function fakeRender(fail: string[] = []) {
  const calls: Array<{ props: Record<string, unknown>; file: string }> = [];
  const render = async (job: { props: Record<string, unknown>; file: string }) => {
    calls.push(job);
    if (fail.some((f) => job.file.endsWith(f))) throw new Error("Chrome crashed\nstack…");
    writeFileSync(job.file, "mp4");
    return { durationSeconds: 18 };
  };
  return { calls, render };
}

const manifestOf = () => JSON.parse(readFileSync(join(out, "manifest.json"), "utf8"));

describe("runBatch", () => {
  it("renders one video per row with the row's props over the base props", async () => {
    const { calls, render } = fakeRender();
    const m = await runBatch({
      rows: ROWS,
      batch,
      baseProps: { theme: "dark" },
      outDir: out,
      render,
    });
    expect(calls.map((c) => c.file)).toEqual(
      ["a-ana.mp4", "b-ben.mp4", "c-cy.mp4"].map((f) => join(out, f)),
    );
    expect(calls[1]!.props).toEqual({ theme: "dark", person: { id: "b", name: "Ben", score: 5 } });
    expect(m.summary).toMatchObject({ rows: 3, rendered: 3, skipped: 0, invalid: 0, failed: 0 });
    expect(m.summary.averageSecondsPerVideo).not.toBeNull();
    for (const f of ["a-ana.mp4", "b-ben.mp4", "c-cy.mp4"])
      expect(existsSync(join(out, f))).toBe(true);
  });

  it("writes manifest.json: row, id, file, duration, status and error for every row", async () => {
    const { render } = fakeRender();
    await runBatch({ rows: ROWS, batch, baseProps: {}, outDir: out, render });
    const m = manifestOf();
    expect(m.videos[0]).toEqual({
      row: 1,
      id: "a",
      file: "a-ana.mp4",
      durationSeconds: 18,
      status: "rendered",
      error: null,
    });
    expect(Date.parse(m.generatedAt)).not.toBeNaN();
    expect(m.summary.totalSeconds).toBeGreaterThanOrEqual(0);
  });

  it("reports an invalid row with its problems and renders the others", async () => {
    const { calls, render } = fakeRender();
    const rows = [ROWS[0], { id: "x", name: "", score: "lots" }, ROWS[2]];
    const log: string[] = [];
    const m = await runBatch({
      rows,
      batch,
      baseProps: {},
      outDir: out,
      render,
      log: (l) => log.push(l),
    });
    expect(calls).toHaveLength(2);
    expect(m.videos[1]).toMatchObject({ row: 2, id: "x", file: null, status: "invalid" });
    expect(m.videos[1]!.error).toMatch(/^name: .+; score: /);
    expect(log.some((l) => l.startsWith("✗ row 2 (x) is invalid"))).toBe(true);
    expect(m.summary).toMatchObject({ rendered: 2, invalid: 1 });
  });

  it("keeps going when a render fails, and records the error's first line", async () => {
    const { calls, render } = fakeRender(["b-ben.mp4"]);
    const m = await runBatch({ rows: ROWS, batch, baseProps: {}, outDir: out, render });
    expect(calls).toHaveLength(3);
    expect(m.videos[1]).toMatchObject({
      status: "failed",
      error: "Chrome crashed",
      durationSeconds: null,
    });
    expect(m.videos[2]).toMatchObject({ status: "rendered" });
    expect(m.summary).toMatchObject({ rendered: 2, failed: 1 });
  });

  it("skips videos that exist (keeping their length), unless forced", async () => {
    await runBatch({ rows: ROWS, batch, baseProps: {}, outDir: out, render: fakeRender().render });
    const again = fakeRender();
    const m = await runBatch({
      rows: ROWS,
      batch,
      baseProps: {},
      outDir: out,
      render: again.render,
    });
    expect(again.calls).toHaveLength(0);
    expect(m.videos.map((v) => v.status)).toEqual(["skipped", "skipped", "skipped"]);
    expect(m.videos[0]!.durationSeconds).toBe(18);

    rmSync(join(out, "b-ben.mp4"));
    const partly = fakeRender();
    await runBatch({ rows: ROWS, batch, baseProps: {}, outDir: out, render: partly.render });
    expect(partly.calls.map((c) => c.file)).toEqual([join(out, "b-ben.mp4")]);

    const forced = fakeRender();
    await runBatch({
      rows: ROWS,
      batch,
      baseProps: {},
      outDir: out,
      render: forced.render,
      force: true,
    });
    expect(forced.calls).toHaveLength(3);
  });

  it("renders several at a time with --concurrency", async () => {
    let running = 0;
    let peak = 0;
    const render = async (job: { file: string }) => {
      running++;
      peak = Math.max(peak, running);
      await new Promise((r) => setTimeout(r, 10));
      writeFileSync(job.file, "mp4");
      running--;
      return { durationSeconds: 1 };
    };
    const rows = Array.from({ length: 6 }, (_, i) => ({ id: `r${i}`, name: `N${i}`, score: "1" }));
    await runBatch({ rows, batch, baseProps: {}, outDir: out, render, concurrency: 3 });
    expect(peak).toBe(3);
  });
});

describe("reading rows", () => {
  it("parses CSV with quotes and reads JSON arrays", () => {
    expect(parseCsv('id,name\n1,"Smith, J."\n')).toEqual([{ id: "1", name: "Smith, J." }]);
    const file = join(out, "rows.json");
    writeFileSync(file, JSON.stringify([{ id: "a" }]));
    expect(readRows(file)).toEqual([{ id: "a" }]);
    writeFileSync(file, JSON.stringify({ id: "a" }));
    expect(() => readRows(file)).toThrow("expected an array of rows");
  });
});
