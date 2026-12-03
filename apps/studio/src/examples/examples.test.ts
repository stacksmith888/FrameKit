import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import * as kit from "@framekit/kit/remotion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  compositionId,
  EXAMPLE_CATEGORIES,
  exampleDataPath,
  EXAMPLE_FPS,
  EXAMPLE_SIZES,
  EXAMPLES,
  examplePath,
  getExample,
} from "./catalog";
import { parseCsv } from "./data-viz/spreadsheet-kpis/csv";
import { kpisOf, rowsFromCsv } from "./data-viz/spreadsheet-kpis/schema";
import {
  leaderOf,
  raceBarLanguagesSchema,
  totalSeconds as raceTotal,
} from "./data-viz/race-bar-languages/schema";
import { usersMapSchema, topCity, totalUsers } from "./data-viz/users-map/schema";
import { forecastFrom, forecastUrl, skyOf } from "./data-viz/live-weather-api/schema";
import fixture from "./data-viz/live-weather-api/fixture.json";
import { readRows } from "../../scripts/batch/core.mjs";
import { EXAMPLE_MODULES } from "./index";
import { batch as cityAdBatch } from "./personalized/city-ad-variants/batch";
import { batch as yearInReviewBatch } from "./personalized/year-in-review-batch/batch";
import { typedLength } from "./social-captions/captions-char-by-char/CharCaptions";
import { wordByWordSchema } from "./social-captions/captions-word-by-word/schema";
import { envelopeFromTranscript } from "./social-captions/podcast-audiogram/schema";
import { tipStart, tipsListicleSchema } from "./social-captions/tips-listicle/schema";
import { matchingNotes, saasLaunchSchema } from "./product-demos/saas-launch/schema";
import {
  SCENES as TOUR,
  screenRecordingSchema,
} from "./product-demos/screen-recording-explainer/schema";
import { mobileAppSchema } from "./product-demos/mobile-app-preview/schema";
import { EXAMPLE_LOADERS } from "./loaders";
import { eventCountdownSchema, totalSeconds } from "./motion-graphics/event-countdown/schema";
import { interviewLowerThirdsSchema } from "./motion-graphics/interview-lower-thirds/schema";
import { beatsOf, kineticQuoteSchema, MIN_LINE_MS } from "./motion-graphics/kinetic-quote/schema";

const here = resolve(import.meta.dirname);
const repo = resolve(here, "../../../..");
const docsPublic = join(repo, "apps/docs/public/examples");

/**
 * Serves the examples' data files as the studio does (staticFile("example-data/<id>/<file>")),
 * from their folders. Any other request fails: tests never touch the network.
 */
function serveExampleData(input: RequestInfo | URL) {
  const url = String(input);
  for (const e of EXAMPLES) {
    for (const file of e.data ?? []) {
      if (url.endsWith(`/${exampleDataPath(e.id, file)}`)) {
        return Promise.resolve(new Response(readFileSync(join(here, examplePath(e), file))));
      }
    }
  }
  return Promise.reject(new TypeError(`network disabled in tests: ${url}`));
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(serveExampleData));
});
afterEach(() => {
  vi.unstubAllGlobals();
});

/** Metadata with the sample props, offline (catalog offlineProps), as CI renders it. */
const metadataOf = async (id: string, extra: Record<string, unknown> = {}) => {
  const m = EXAMPLE_MODULES[id]!;
  const props = { ...m.props, ...getExample(id)!.offlineProps, ...extra };
  return m.calculateMetadata({
    props,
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
    expect(ci).toContain(
      "pnpm examples:render --category=${{ matrix.category }} --frames=0-59 --offline",
    );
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

  it("ships the data files it loads", () => {
    for (const f of e.data ?? []) expect(existsSync(join(dir, f)), f).toBe(true);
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

describe("race-bar-languages", () => {
  const sample = raceBarLanguagesSchema.parse(EXAMPLE_MODULES["race-bar-languages"]!.props);

  it("labels its invented numbers as sample data", () => {
    expect(sample.dataNote).toMatch(/sample data/i);
  });

  it("needs one value per period for every language", () => {
    const bad = {
      ...sample,
      series: [{ ...sample.series[0]!, values: [1, 2] }, ...sample.series.slice(1)],
    };
    const r = raceBarLanguagesSchema.safeParse(bad);
    expect(r.error!.issues[0]!.message).toBe("Halyard has 2 values; there are 10 periods");
  });

  it("names the leader of the last period and where it started", () => {
    expect(leaderOf(sample)).toEqual({
      name: "Halyard",
      value: 31,
      firstRank: 8,
      firstPeriod: "2017",
      lastPeriod: "2026",
    });
    expect(raceTotal(sample)).toBe(24);
  });
});

describe("spreadsheet-kpis", () => {
  it("reads the rows from the CSV in calculateMetadata", async () => {
    const meta = await metadataOf("spreadsheet-kpis");
    const rows = (meta.props as { rows: Array<{ month: string }> }).rows;
    expect(rows).toHaveLength(12);
    expect(rows[0]).toEqual({
      month: "Jan",
      revenue_starter: 18200,
      revenue_team: 26400,
      revenue_enterprise: 31000,
      active_users: 8420,
      churn_pct: 3.4,
      signups: 610,
    });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/example-data\/spreadsheet-kpis\/metrics\.csv$/),
      expect.anything(),
    );
  });

  it("works out the KPIs: last month against the one before", async () => {
    const meta = await metadataOf("spreadsheet-kpis");
    const k = kpisOf((meta.props as { rows: Parameters<typeof kpisOf>[0] }).rows);
    expect(k.mrr.value).toBe(122_500);
    expect(k.mrr.delta).toBeCloseTo(4.52, 2);
    expect(k.users.value).toBe(14_310);
    expect(k.churn.delta).toBeCloseTo(-0.1, 5);
  });

  it("names the CSV line of a bad value, and reports a missing file", async () => {
    const csv =
      "month,revenue_starter,revenue_team,revenue_enterprise,active_users,churn_pct,signups\nJan,1,2,3,4,1.5,6\nFeb,1,2,3,4,1.5,lots\n";
    expect(() => rowsFromCsv(parseCsv(csv))).toThrow(/^CSV line 3, signups:/);
    await expect(metadataOf("spreadsheet-kpis", { csvFile: "missing.csv" })).rejects.toThrow();
  });

  it("parses quoted fields, escaped quotes and CRLF line ends", () => {
    expect(parseCsv('a,b\r\n"x, y","say ""hi"""\r\n\r\n3,4')).toEqual([
      { a: "x, y", b: 'say "hi"' },
      { a: "3", b: "4" },
    ]);
  });
});

describe("users-map", () => {
  const sample = usersMapSchema.parse(EXAMPLE_MODULES["users-map"]!.props);

  it("adds up the users and finds the top city", () => {
    expect(totalUsers(sample)).toBe(48_790);
    expect(topCity(sample).name).toBe("New York");
  });

  it("rejects a route to a city that isn't there", () => {
    const r = usersMapSchema.safeParse({ ...sample, routesTo: [1, 40] });
    expect(r.error!.issues[0]!.message).toBe("there is no city 40: cities run from 0 to 9");
  });
});

describe("live-weather-api", () => {
  it("asks Open-Meteo for the daily forecast at the coordinates, and nothing else", () => {
    const url = new URL(forecastUrl({ latitude: 38.72, longitude: -9.14 }));
    expect(url.origin + url.pathname).toBe("https://api.open-meteo.com/v1/forecast");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      latitude: "38.72",
      longitude: "-9.14",
      daily: "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max",
      timezone: "auto",
      forecast_days: "7",
    });
  });

  it("renders offline from the recorded response (CI, the gallery)", async () => {
    const meta = await metadataOf("live-weather-api");
    const f = (meta.props as { forecast: ReturnType<typeof forecastFrom> }).forecast;
    expect(f.source).toBe("recorded");
    expect(f.recordedOn).toBe(fixture.recordedOn);
    expect(f.days).toHaveLength(7);
    expect(f.days[0]).toEqual({ date: "2026-12-03", max: 12.9, min: 8, code: 3, rain: 0 });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("calls the API when live, and shows an error card instead of failing offline", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json(fixture.response));
    const live = await metadataOf("live-weather-api", { dataSource: "live" });
    expect((live.props as { forecast: { source: string } }).forecast.source).toBe("live");

    // fetch is stubbed to reject anything but example data: the network is "down".
    const offline = await metadataOf("live-weather-api", { dataSource: "live" });
    expect(offline.props).toMatchObject({
      forecast: null,
      error: "Open-Meteo couldn't be reached",
    });
    expect(offline.durationInFrames).toBe(12 * EXAMPLE_FPS);

    vi.mocked(fetch).mockResolvedValueOnce(new Response("busy", { status: 503 }));
    const busy = await metadataOf("live-weather-api", { dataSource: "live" });
    expect(busy.props).toMatchObject({ forecast: null, error: "Open-Meteo answered HTTP 503" });
  });

  it("skips days the API has no values for, and rejects a malformed response", () => {
    const r = structuredClone(fixture.response);
    (r.daily.temperature_2m_max as Array<number | null>)[6] = null;
    expect(forecastFrom(r, "Lisbon", "live").days).toHaveLength(6);
    expect(() => forecastFrom({ daily: {} }, "Lisbon", "live")).toThrow();
  });

  it("groups WMO weather codes for the icons", () => {
    expect([0, 2, 3, 45, 53, 63, 75, 81, 86, 95].map((c) => skyOf(c).sky)).toEqual([
      "clear",
      "partly",
      "cloudy",
      "fog",
      "rain",
      "rain",
      "snow",
      "rain",
      "snow",
      "storm",
    ]);
  });
});

describe("saas-launch", () => {
  const sample = saasLaunchSchema.parse(EXAMPLE_MODULES["saas-launch"]!.props);

  it("searches the notes the way the app in the video does", () => {
    expect(matchingNotes(sample).map((n) => n.title)).toEqual(["Q3 launch plan"]);
    expect(matchingNotes({ ...sample, searchQuery: "SEARCH calls" }).map((n) => n.title)).toEqual([
      "Customer interviews",
    ]);
  });

  it("rejects a search that finds nothing (the demo would open an empty note)", () => {
    const r = saasLaunchSchema.safeParse({ ...sample, searchQuery: "invoices" });
    expect(r.error!.issues[0]!.message).toBe(`"invoices" matches no note's title or snippet`);
  });
});

describe("screen-recording-explainer", () => {
  const e = getExample("screen-recording-explainer")!;
  const sample = screenRecordingSchema.parse(EXAMPLE_MODULES[e.id]!.props);

  it("registers the composition its recording is rendered from", () => {
    const [src] = EXAMPLE_MODULES[e.id]!.sources!;
    expect(src).toMatchObject({ name: "recording", width: 1280, height: 800, seconds: 14 });
    expect(TOUR.zoom).toBe(src!.seconds);
  });

  it("keeps zoom and spotlight regions inside the recording", () => {
    const outside = { ...sample.zoom[0]!, x: 0.9, width: 0.3 };
    expect(screenRecordingSchema.safeParse({ ...sample, zoom: [outside] }).success).toBe(false);
  });

  it("finishes the narration before the end card", () => {
    const end = Math.max(...sample.narration.map((w) => w.endMs));
    expect(end).toBeLessThanOrEqual((TOUR.title + TOUR.zoom + TOUR.spotlight) * 1000);
  });
});

describe("mobile-app-preview", () => {
  const sample = mobileAppSchema.parse(EXAMPLE_MODULES["mobile-app-preview"]!.props);

  it("keeps each headline on screen for at least 1.5 s", () => {
    const fast = { ...sample, headlines: [sample.headlines[0]!, { text: "Too soon", from: 1 }] };
    const r = mobileAppSchema.safeParse(fast);
    expect(r.error!.issues[0]!.message).toContain("give it at least 1.5 s");
  });

  it("can't do more habits in a day than there are", () => {
    const week = sample.week.map((d, i) => (i === 0 ? { ...d, done: 9 } : d));
    expect(mobileAppSchema.safeParse({ ...sample, week }).success).toBe(false);
  });
});

describe("social captions", () => {
  const word = wordByWordSchema.parse(EXAMPLE_MODULES["captions-word-by-word"]!.props);
  const char = EXAMPLE_MODULES["captions-char-by-char"]!.props as typeof word;

  it("word-by-word and typewriter captions share one transcript", () => {
    expect(char.transcript).toEqual(word.transcript);
  });

  it("keeps captions emoji-free", () => {
    const emoji = /\p{Extended_Pictographic}/u;
    for (const id of [
      "captions-word-by-word",
      "captions-char-by-char",
      "tips-listicle",
      "podcast-audiogram",
    ]) {
      expect(JSON.stringify(EXAMPLE_MODULES[id]!.props), id).not.toMatch(emoji);
    }
  });

  it("rejects word times that run backwards", () => {
    const transcript = [...word.transcript];
    transcript[3] = { ...transcript[3]!, endMs: transcript[3]!.startMs - 10 };
    const r = wordByWordSchema.safeParse({ ...word, transcript });
    expect(r.error!.issues[0]!.message).toContain("ends before it starts");
  });

  it("types each word's letters across the time it is spoken", () => {
    const w = { word: "habit", startMs: 1000, endMs: 1500 };
    expect([999, 1000, 1200, 1499, 2000].map((ms) => typedLength(w, ms))).toEqual([0, 1, 2, 5, 5]);
  });

  it("times the tips listicle's voice-over inside its sections", () => {
    const p = tipsListicleSchema.parse(EXAMPLE_MODULES["tips-listicle"]!.props);
    const firstOf = (word: string) => p.narration.find((w) => w.text === word)!.startMs / 1000;
    expect(firstOf("One:")).toBeGreaterThanOrEqual(tipStart(0));
    expect(firstOf("Two:")).toBeGreaterThanOrEqual(tipStart(1));
    expect(firstOf("Three:")).toBeGreaterThanOrEqual(tipStart(2));
    const tooLong = {
      ...p,
      narration: [...p.narration, { text: "late", startMs: 31_000, endMs: 31_400 }],
    };
    expect(tipsListicleSchema.safeParse(tooLong).success).toBe(false);
  });

  it("draws the stand-in waveform from the transcript: loud in words, quiet between", () => {
    const words = [
      { text: "one", startMs: 0, endMs: 400 },
      { text: "two", startMs: 1400, endMs: 1800 },
    ];
    const env = envelopeFromTranscript(words);
    expect(env).toEqual(envelopeFromTranscript(words));
    expect(env).toHaveLength(84);
    expect(env[6]!).toBeGreaterThan(0.3);
    expect(env[27]!).toBeLessThan(0.1);
  });
});

describe.each(EXAMPLES.filter((e) => e.batch).map((e) => [e.id, e] as const))(
  "%s (batch)",
  (id, e) => {
    const dir = join(here, examplePath(e));

    it("every row of its data file passes the row schema, with a unique file name", () => {
      const batches: Record<string, typeof yearInReviewBatch | typeof cityAdBatch> = {
        "year-in-review-batch": yearInReviewBatch,
        "city-ad-variants": cityAdBatch,
      };
      const batch = batches[id] as unknown as {
        row: { parse: (r: unknown) => never };
        slug: (r: never) => string;
        props: (r: never) => Record<string, unknown>;
      };
      expect(batch, "add the example's batch.ts here").toBeDefined();
      const rows = readRows(join(dir, e.batch!.rows));
      const slugs = rows.map((raw: unknown) => batch.slug(batch.row.parse(raw)));
      expect(new Set(slugs).size).toBe(rows.length);
      // Each row's props make a valid video.
      const m = EXAMPLE_MODULES[id]!;
      for (const raw of rows) {
        const r = m.schema.safeParse({ ...m.props, ...batch.props(batch.row.parse(raw)) });
        expect(r.error?.issues ?? []).toEqual([]);
      }
    });

    it("has three sample posters and the Remotion license note in its README", () => {
      for (const n of [1, 2, 3])
        expect(existsSync(join(docsPublic, "posters", `${id}-sample-${n}.webp`))).toBe(true);
      const readme = readFileSync(join(dir, "README.md"), "utf8");
      expect(readme).toContain(`pnpm examples:batch ${id}`);
      expect(readme).toContain("https://remotion.dev/pricing");
    });
  },
);

describe("year-in-review-batch data", () => {
  it("has 50 fictional customers with the columns the brief lists", () => {
    const rows = readRows(join(here, "personalized/year-in-review-batch/customers.csv"));
    expect(rows).toHaveLength(50);
    expect(Object.keys(rows[0]!)).toEqual([
      "id",
      "name",
      "visits",
      "favorite_drink",
      "top_month",
      "total_points",
    ]);
  });

  it("has 10 cities for the city ads", () => {
    expect(readRows(join(here, "personalized/city-ad-variants/cities.json"))).toHaveLength(10);
  });
});
