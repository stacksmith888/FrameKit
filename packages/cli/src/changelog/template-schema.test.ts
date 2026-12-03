// The CLI's copy of the Changelog template's schema must match the template's own (which is Pro
// source, so the published CLI cannot import it).
import { presetNames } from "@framekit/kit/theme";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { changelogPropsSchema, THEMES } from "./template-schema.js";
import { statsRecapPropsSchema } from "../stats/template-schema.js";
import { yearInReviewPropsSchema } from "../year/template-schema.js";

// The studio's source is bundler-style TypeScript (no .js import extensions), which this
// package's NodeNext type check would reject: import it untyped, Vitest resolves it.
const STUDIO_SCHEMA: string = "@framekit/studio/templates/changelog/schema";
const { changelogSchema, changelogSample } = (await import(STUDIO_SCHEMA)) as {
  changelogSchema: z.ZodType;
  changelogSample: unknown;
};

/** JSON Schema without descriptions (docs text, not shape). */
function shape(schema: z.ZodType): unknown {
  return JSON.parse(JSON.stringify(z.toJSONSchema(schema)), (key, value: unknown) =>
    key === "description" ? undefined : value,
  );
}

const STATS_SCHEMA: string = "@framekit/studio/templates/stats-recap/schema";
const { statsRecapSchema, statsRecapSample } = (await import(STATS_SCHEMA)) as {
  statsRecapSchema: z.ZodType;
  statsRecapSample: unknown;
};

describe("Stats Recap template schema mirror", () => {
  it("has the template's shape", () => {
    expect(shape(statsRecapPropsSchema)).toEqual(shape(statsRecapSchema));
  });

  it("accepts the template's sample", () => {
    expect(statsRecapPropsSchema.parse(statsRecapSample)).toEqual(statsRecapSample);
  });
});

describe("Changelog template schema mirror", () => {
  it("has the template's shape", () => {
    expect(shape(changelogPropsSchema)).toEqual(shape(changelogSchema));
  });

  it("lists the kit's theme presets", () => {
    expect([...THEMES].sort()).toEqual([...presetNames].sort());
  });

  it("accepts the template's sample", () => {
    expect(changelogPropsSchema.parse(changelogSample)).toEqual(changelogSample);
  });
});

const YEAR_SCHEMA: string = "@framekit/studio/templates/year-in-review/schema";
const { yearInReviewSchema, yearInReviewSample } = (await import(YEAR_SCHEMA)) as {
  yearInReviewSchema: z.ZodType;
  yearInReviewSample: unknown;
};

describe("Year in Review template schema mirror", () => {
  it("has the template's shape", () => {
    expect(shape(yearInReviewPropsSchema)).toEqual(shape(yearInReviewSchema));
  });

  it("accepts the template's sample", () => {
    expect(yearInReviewPropsSchema.parse(yearInReviewSample)).toEqual(yearInReviewSample);
  });
});
