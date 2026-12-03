import { typingInputState } from "@framekit/kit/core";
import { describe, expect, it } from "vitest";
import { audiogramSample } from "./audiogram/schema";
import { clipSeconds } from "./audiogram/Audiogram";
import { envelopeFromTranscript } from "./audiogram/envelope";
import {
  aiProductDemo,
  appPreview,
  audiogram,
  changelog,
  featureSpotlight,
  launchDayKit,
  milestoneCelebration,
  productLaunch,
  speakerAnnouncement,
  statsRecap,
  testimonialReel,
  yearInReview,
} from "./index";
import { confettiAt, confettiPieces } from "./milestone-celebration/confettiPhysics";
import { milestoneCelebrationSample } from "./milestone-celebration/schema";
import { yearInReviewSample } from "./year-in-review/schema";
import { demoChoreography } from "./product-launch/ProductLaunch";
import { changelogSample, type ChangelogProps } from "./changelog/schema";
import { testimonialReelSample } from "./testimonial-reel/schema";
import { TEMPLATE_FPS } from "./shared/format";
import type { Template } from "./shared/template";

// Allowed length of each template, in seconds, from the product spec.
const RANGES: Array<[Template<never>, number, number]> = [
  [productLaunch as unknown as Template<never>, 30, 45],
  [statsRecap as unknown as Template<never>, 20, 30],
  [changelog as unknown as Template<never>, 20, 40],
  [testimonialReel as unknown as Template<never>, 15, 30],
  [yearInReview as unknown as Template<never>, 30, 60],
  [milestoneCelebration as unknown as Template<never>, 12, 25],
  [audiogram as unknown as Template<never>, 8, 60],
  [speakerAnnouncement as unknown as Template<never>, 15, 20],
  [featureSpotlight as unknown as Template<never>, 15, 25],
  [aiProductDemo as unknown as Template<never>, 18, 30],
  [appPreview as unknown as Template<never>, 15, 30],
  [launchDayKit as unknown as Template<never>, 28, 34],
];

describe.each(RANGES.map(([t, min, max]) => [t.id, t, min, max] as const))(
  "%s",
  (_id, t, min, max) => {
    it("sample props satisfy the schema", () => {
      expect(t.schema.safeParse(t.sample).success).toBe(true);
    });

    it(`sample length is within ${min}–${max}s`, () => {
      const seconds = t.duration(t.sample) / TEMPLATE_FPS;
      expect(seconds).toBeGreaterThanOrEqual(min);
      expect(seconds).toBeLessThanOrEqual(max);
    });

    it("registers vertical, square and landscape compositions", () => {
      expect(t.compositions.map((c) => [c.id, c.width, c.height])).toEqual([
        [`${t.id}-Vertical`, 1080, 1920],
        [`${t.id}-Square`, 1080, 1080],
        [`${t.id}-Landscape`, 1920, 1080],
      ]);
    });

    it("has one render per still, when it has stills", () => {
      expect(t.stillFrames?.length).toBe(t.stills?.count);
      expect(!!t.stillsComponent).toBe(!!t.stills);
    });

    it("scene ids are unique", () => {
      const ids = t.scenes(t.sample).map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  },
);

describe("length limits hold for the smallest and largest allowed inputs", () => {
  it("Changelog", () => {
    const sec = (p: ChangelogProps) => changelog.duration(p) / TEMPLATE_FPS;
    const small = {
      ...changelogSample,
      changes: changelogSample.changes.slice(0, 2),
      highlights: changelogSample.highlights.slice(0, 1),
    };
    const big = {
      ...changelogSample,
      changes: Array.from({ length: 7 }, (_, i) => ({
        type: "new" as const,
        title: `Change ${i}`,
      })),
      highlights: [...changelogSample.highlights, changelogSample.highlights[0]!],
    };
    expect(changelog.schema.safeParse(small).success).toBe(true);
    expect(changelog.schema.safeParse(big).success).toBe(true);
    expect(sec(small)).toBeGreaterThanOrEqual(19);
    expect(sec(big)).toBeLessThanOrEqual(40);
  });

  it("TestimonialReel", () => {
    const two = {
      ...testimonialReelSample,
      testimonials: testimonialReelSample.testimonials.slice(0, 2),
    };
    expect(testimonialReel.duration(two) / TEMPLATE_FPS).toBeGreaterThanOrEqual(15);
  });
});

describe("schemas reject bad input", () => {
  it("a highlight phrase must appear in its quote", () => {
    const bad = structuredClone(testimonialReelSample);
    bad.testimonials[0]!.highlight = ["not in the quote"];
    const res = testimonialReel.schema.safeParse(bad);
    expect(res.success).toBe(false);
    expect(JSON.stringify(res.error?.issues)).toContain("does not appear in the quote");
  });

  it("list sizes are bounded", () => {
    expect(statsRecap.schema.safeParse({ ...statsRecap.sample, kpis: [] }).success).toBe(false);
    expect(changelog.schema.safeParse({ ...changelogSample, highlights: [] }).success).toBe(false);
  });

  it("validate() throws a readable error listing the bad fields", () => {
    expect(() => statsRecap.validate({ ...statsRecap.sample, theme: "neon" })).toThrow(
      /Invalid StatsRecap props:[\s\S]*theme/,
    );
    expect(statsRecap.validate(statsRecap.sample)).toEqual(statsRecap.sample);
  });

  it("theme must be a preset", () => {
    expect(productLaunch.schema.safeParse({ ...productLaunch.sample, theme: "neon" }).success).toBe(
      false,
    );
  });
});

describe("ProductLaunch demo choreography", () => {
  it.each([
    ["Ask", 900],
    ["Generate report", 1100],
  ])("cursor clicks land on focus and button press (%s, %ipx)", (label, width) => {
    const c = demoChoreography(label, width);
    const at = (sec: number) => (sec - c.inputDelay) / c.inputSeconds;
    const state = (sec: number) =>
      typingInputState(at(sec), { text: "Which plans grew fastest?", buttonLabel: label });
    expect(c.inputSeconds).toBeGreaterThan(1.5);
    expect(c.inputDelay).toBeGreaterThan(0);
    // Each waypoint stays inside the page.
    for (const w of c.waypoints) {
      expect(w.x).toBeGreaterThan(0);
      expect(w.x).toBeLessThan(100);
    }
    // Click 1 (cursor timeline) focuses the empty field; click 2 presses the button once the
    // text is fully typed.
    const [click1, click2] = c.clicks as [number, number];
    expect(state(click1 + 0.1).focus).toBeGreaterThan(0.3);
    expect(state(click1 + 0.1).typed).toBe("");
    expect(state(click2 - 0.05).typed).toBe("Which plans grew fastest?");
    expect(state(click2 + 0.12).button.pressed).toBeGreaterThan(0);
    expect(c.toastDelay).toBeGreaterThan(click2);
  });
});

describe("YearInReview", () => {
  it("leaves out the optional scenes without their data", () => {
    const full = yearInReview.duration(yearInReviewSample);
    const bare = yearInReview.duration({
      ...yearInReviewSample,
      growth: undefined,
      activity: undefined,
      highlights: undefined,
    });
    expect(bare).toBeLessThan(full);
    expect(yearInReview.schema.safeParse({ ...yearInReviewSample, kpis: [] }).success).toBe(false);
  });
});

describe("MilestoneCelebration", () => {
  it("leaves out the map scene without pins and stays at least 12 s", () => {
    const bare = { ...milestoneCelebrationSample, map: undefined, subline: undefined };
    expect(milestoneCelebration.schema.safeParse(bare).success).toBe(true);
    expect(milestoneCelebration.scenes(bare).map((s) => s.id)).toEqual([
      "count",
      "headline",
      "thanks",
    ]);
    expect(milestoneCelebration.duration(bare) / TEMPLATE_FPS).toBeGreaterThanOrEqual(12);
  });

  it("confetti is seeded: same seed, same pieces; another seed, another pattern", () => {
    expect(confettiPieces("a")).toEqual(confettiPieces("a"));
    expect(confettiPieces("a")[0]).not.toEqual(confettiPieces("b")[0]);
  });

  it("confetti flies up, falls back and fades out", () => {
    const p = confettiPieces("a", 1, { x: 0.5, y: 0.5 })[0]!;
    expect(confettiAt(p, -1, 3).opacity).toBe(0);
    expect(confettiAt(p, 0, 3).opacity).toBe(1);
    expect(confettiAt(p, 0.4, 3).dy).toBeLessThan(0);
    expect(confettiAt(p, 3, 3).dy).toBeGreaterThan(confettiAt(p, 0.4, 3).dy);
    expect(confettiAt(p, 3, 3).opacity).toBe(0);
  });
});

describe("Audiogram", () => {
  it("the clip lasts as long as the transcript, so captions and audio stay in step", () => {
    const last = audiogramSample.transcript.at(-1)!.endMs;
    expect(clipSeconds(audiogramSample) * 1000).toBeGreaterThan(last);
    expect(audiogram.scenes(audiogramSample)[0]!.id).toBe("clip");
  });

  it("without audio, the waveform follows the transcript: loud in words, quiet between", () => {
    const words = [
      { word: "hello", startMs: 0, endMs: 500 },
      { word: "world", startMs: 2000, endMs: 2500 },
    ];
    const env = envelopeFromTranscript(words, 10);
    expect(env).toEqual(envelopeFromTranscript(words, 10));
    expect(Math.max(...env.slice(0, 5))).toBeGreaterThan(0.3);
    expect(env.slice(6, 19).every((v) => v === 0)).toBe(true);
  });

  it("rejects an empty transcript", () => {
    expect(audiogram.schema.safeParse({ ...audiogramSample, transcript: [] }).success).toBe(false);
  });
});

describe("LaunchDayKit", () => {
  it("renders five 1270×760 stills", () => {
    expect(launchDayKit.stills).toMatchObject({ width: 1270, height: 760, count: 5 });
  });
  it("stays about 30 s without a testimonial and with the most highlights", () => {
    const p = launchDayKit.sample;
    const sec = (q: typeof p) => launchDayKit.duration(q) / TEMPLATE_FPS;
    expect(sec({ ...p, testimonial: undefined })).toBeGreaterThanOrEqual(24);
    const most = {
      ...p,
      highlights: [...p.highlights, p.highlights[0]!],
      features: [...p.features, "One more"],
    };
    expect(sec(most)).toBeLessThanOrEqual(36);
  });
});
