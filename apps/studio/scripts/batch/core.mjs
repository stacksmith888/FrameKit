// The batch runner's logic, free of Remotion so it can be tested with a fake renderer: validate
// every row, skip videos already rendered, render the rest a few at a time, keep going when one
// fails, and write manifest.json. scripts/batch.mjs plugs in the real renderer.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

/** Rows of a CSV file as objects keyed by the header row (quoted fields, "" escapes, CRLF). */
export function parseCsv(text) {
  const records = [];
  let field = "";
  let record = [];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      record.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      record.push(field);
      records.push(record);
      record = [];
      field = "";
    } else field += c;
  }
  if (field !== "" || record.length > 0) {
    record.push(field);
    records.push(record);
  }
  const [header, ...body] = records.filter((r) => r.some((f) => f.trim() !== ""));
  if (!header) return [];
  const keys = header.map((h) => h.trim());
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

/** The rows of a .csv or .json (an array of objects) file. */
export function readRows(file) {
  const text = readFileSync(file, "utf8");
  if (extname(file) === ".json") {
    const rows = JSON.parse(text);
    if (!Array.isArray(rows)) throw new Error(`${file}: expected an array of rows`);
    return rows;
  }
  return parseCsv(text);
}

/** "visits: Too small: expected number to be >=1; top_month: Invalid option" */
export function describeIssues(error) {
  return error.issues.map((i) => `${i.path.join(".") || "row"}: ${i.message}`).join("; ");
}

/**
 * Renders one video per row.
 *
 * @param {object} o
 * @param {unknown[]} o.rows  raw rows (CSV text fields or JSON values)
 * @param {{ row: import("zod").ZodType, id: (r: any) => string, slug: (r: any) => string,
 *   props: (r: any) => Record<string, unknown> }} o.batch  the example's batch.ts
 * @param {Record<string, unknown>} o.baseProps  props.json
 * @param {string} o.outDir  where the videos and manifest.json go
 * @param {(job: { props: Record<string, unknown>, file: string }) => Promise<{ durationSeconds: number }>} o.render
 * @param {boolean} [o.force]  render videos that already exist
 * @param {number} [o.concurrency]  videos rendered at the same time
 * @param {(line: string) => void} [o.log]
 */
export async function runBatch({
  rows,
  batch,
  baseProps,
  outDir,
  render,
  force = false,
  concurrency = 1,
  log = () => {},
  now = () => performance.now(),
}) {
  mkdirSync(outDir, { recursive: true });
  const previous = readManifest(join(outDir, "manifest.json"));
  const started = now();
  const entries = new Array(rows.length);
  const jobs = [];

  rows.forEach((raw, index) => {
    const parsed = batch.row.safeParse(raw);
    const fallbackId = String(raw?.id ?? `row ${index + 1}`);
    if (!parsed.success) {
      const error = describeIssues(parsed.error);
      entries[index] = {
        row: index + 1,
        id: fallbackId,
        file: null,
        durationSeconds: null,
        status: "invalid",
        error,
      };
      log(`✗ row ${index + 1} (${fallbackId}) is invalid: ${error}`);
      return;
    }
    const row = parsed.data;
    const file = `${batch.slug(row)}.mp4`;
    const entry = {
      row: index + 1,
      id: batch.id(row),
      file,
      durationSeconds: null,
      status: "pending",
      error: null,
    };
    entries[index] = entry;
    if (!force && existsSync(join(outDir, file))) {
      entry.status = "skipped";
      entry.durationSeconds = previous.get(file)?.durationSeconds ?? null;
      log(`- ${file} exists, skipped (--force to render it again)`);
      return;
    }
    jobs.push({ entry, props: { ...baseProps, ...batch.props(row) } });
  });

  let next = 0;
  const times = [];
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const t0 = now();
      try {
        const { durationSeconds } = await render({
          props: job.props,
          file: join(outDir, job.entry.file),
        });
        job.entry.status = "rendered";
        job.entry.durationSeconds = durationSeconds;
        const took = (now() - t0) / 1000;
        times.push(took);
        log(`✓ ${job.entry.file} (${took.toFixed(1)} s)`);
      } catch (e) {
        job.entry.status = "failed";
        job.entry.error = e instanceof Error ? e.message.split("\n")[0] : String(e);
        log(`✗ ${job.entry.file} failed: ${job.entry.error}`);
      }
    }
  };
  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(concurrency, jobs.length)) }, worker),
  );

  const totalSeconds = (now() - started) / 1000;
  const count = (status) => entries.filter((e) => e.status === status).length;
  const summary = {
    rows: rows.length,
    rendered: count("rendered"),
    skipped: count("skipped"),
    invalid: count("invalid"),
    failed: count("failed"),
    totalSeconds: round(totalSeconds),
    averageSecondsPerVideo: times.length
      ? round(times.reduce((a, b) => a + b, 0) / times.length)
      : null,
  };
  const manifest = { generatedAt: new Date().toISOString(), summary, videos: entries };
  writeFileSync(join(outDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

const round = (n) => Math.round(n * 10) / 10;

function readManifest(file) {
  try {
    const m = JSON.parse(readFileSync(file, "utf8"));
    return new Map(m.videos.filter((v) => v.file).map((v) => [v.file, v]));
  } catch {
    return new Map();
  }
}
