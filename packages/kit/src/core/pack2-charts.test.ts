import { describe, expect, it } from "vitest";
import { fixtures } from "../test/fixtures.js";
import { funnelChartState } from "./funnelChart.js";
import { boundsAround, boundsBox, MAP_REGIONS, projectLonLat, WORLD_BOUNDS } from "./geo.js";
import { leaderboardState, rankEntries } from "./leaderboard.js";
import { mapPinsState } from "./mapPins.js";
import { raceBarChartState, ranksAt } from "./raceBarChart.js";
import { WORLD_LAND_PATH } from "./worldLand.js";

function expectClamped<T>(fn: (p: number) => T) {
  expect(fn(-0.5)).toEqual(fn(0));
  expect(fn(Number.NaN)).toEqual(fn(0));
  expect(fn(1.5)).toEqual(fn(1));
}

/** Progress at which the race shows period `k` exactly (the race runs from 6% to 94%). */
const atPeriod = (k: number, periods: number) => 0.06 + (k / (periods - 1)) * 0.88;

describe("raceBarChartState", () => {
  const p = fixtures.RaceBarChart;
  it("ranks by value, ties in series order", () => {
    expect(ranksAt(p.series, 0)).toEqual([1, 0, 2]); // Go 8 > Rust 5 > Zig 1
    expect(ranksAt(p.series, 2)).toEqual([0, 1, 2]);
    expect(
      ranksAt(
        [
          { name: "a", values: [1] },
          { name: "b", values: [1] },
        ],
        0,
      ),
    ).toEqual([0, 1]);
  });
  it("sits exactly on each period's ranks and values at the period boundaries", () => {
    for (let k = 0; k < p.periods.length; k++) {
      const s = raceBarChartState(atPeriod(k, p.periods.length), p);
      expect(s.time).toBeCloseTo(k, 9);
      expect(s.period).toBe(p.periods[k]);
      const ranks = ranksAt(p.series, k);
      s.bars.forEach((b, i) => {
        expect(b.position).toBeCloseTo(ranks[i]!, 9);
        expect(b.value).toBeCloseTo(p.series[i]!.values[k]!, 9);
      });
    }
  });
  it("glides between ranks while overtaking", () => {
    // Rust overtakes Go between 2025 (9 vs 10) and 2026 (14 vs 11).
    const mid = raceBarChartState((atPeriod(1, 3) + atPeriod(2, 3)) / 2, p);
    const rust = mid.bars[0]!;
    expect(rust.position).toBeGreaterThan(0);
    expect(rust.position).toBeLessThan(1);
  });
  it("progress 0 and 1: first and last period; bars beyond the top fade out", () => {
    expect(raceBarChartState(0, p).period).toBe("2024");
    const end = raceBarChartState(1, p);
    expect(end.period).toBe("2026");
    expect(end.bars[0]!.width).toBe(1);
    const top2 = raceBarChartState(1, { ...p, top: 2 });
    expect(top2.bars[2]!.opacity).toBe(0);
    expect(top2.description).toBe("Bar chart race from 2024 to 2026. In 2026: Rust 14, Go 11.");
  });
  it("clamps out-of-range progress", () => expectClamped((x) => raceBarChartState(x, p)));
});

describe("funnelChartState", () => {
  const p = fixtures.FunnelChart;
  it("progress 0, 0.5, 1", () => {
    expect(funnelChartState(0, p).stages.every((s) => s.currentWidth === 0)).toBe(true);
    const mid = funnelChartState(0.5, p).stages;
    expect(mid[0]!.currentWidth).toBeGreaterThan(mid[2]!.currentWidth);
    const end = funnelChartState(1, p);
    expect(end.stages.map((s) => [s.width, s.text])).toEqual([
      [1, "1,000"],
      [0.25, "250"],
      [0.02, "20"],
    ]);
    expect(end.stages.map((s) => s.conversion?.text)).toEqual([undefined, "25%", "8.0%"]);
    expect(end.description).toBe("Funnel. Visits: 1,000, Signups: 250 (25%), Paying: 20 (8.0%).");
  });
  it("conversion from the first stage", () => {
    const s = funnelChartState(1, { ...p, conversionBase: "first" });
    expect(s.stages[2]!.conversion!.text).toBe("2.0%");
  });
  it("clamps out-of-range progress", () => expectClamped((x) => funnelChartState(x, p)));
});

describe("leaderboardState", () => {
  const p = fixtures.Leaderboard;
  it("sorts, ranks (ties share a rank) and shows movement", () => {
    const end = leaderboardState(1, p);
    expect(end.rows.map((r) => [r.rank, r.name, r.text])).toEqual([
      [1, "Ada", "1,284"],
      [2, "Leo", "1,190"],
      [3, "Sam", "980"],
    ]);
    expect(end.rows[0]!.movement).toMatchObject({ direction: "up", places: 1 });
    expect(end.rows[1]!.movement).toMatchObject({ direction: "down", places: 1 });
    expect(end.rows[2]!.movement).toBeNull();
    expect(end.rows[0]!.highlighted).toBe(true);
    expect(
      rankEntries([
        { name: "a", value: 5 },
        { name: "b", value: 5 },
        { name: "c", value: 1 },
      ]).map((r) => r.rank),
    ).toEqual([1, 1, 3]);
  });
  it("progress 0 and 0.5: rows enter top first", () => {
    expect(leaderboardState(0, p).rows.every((r) => r.opacity === 0)).toBe(true);
    const mid = leaderboardState(0.5, p).rows;
    expect(mid[0]!.opacity).toBeGreaterThan(mid[2]!.opacity);
  });
  it("lowest wins: the smallest value ranks first with the longest bar", () => {
    const s = leaderboardState(1, {
      entries: [
        { name: "a", value: 12 },
        { name: "b", value: 9 },
      ],
      ascending: true,
    });
    expect(s.rows.map((r) => [r.name, r.bar])).toEqual([
      ["b", 1],
      ["a", 0.75],
    ]);
  });
  it("clamps out-of-range progress", () => expectClamped((x) => leaderboardState(x, p)));
});

describe("map projection", () => {
  it("is equirectangular in a 1000×500 space", () => {
    expect(projectLonLat(0, 0)).toEqual({ x: 500, y: 250 });
    expect(projectLonLat(-180, 90)).toEqual({ x: 0, y: 0 });
    expect(projectLonLat(180, -90)).toEqual({ x: 1000, y: 500 });
    expect(projectLonLat(-0.13, 51.51).x).toBeCloseTo(499.64, 2);
  });
  it("crops regions to their box", () => {
    const world = boundsBox(WORLD_BOUNDS);
    expect(world.x).toBeCloseTo(27.78, 2);
    expect(world.y).toBeCloseTo(16.67, 2);
    expect(world.width).toBeCloseTo(1000, 9);
    expect(world.height).toBeCloseTo(394.44, 2);
    const s = mapPinsState(1, {
      pins: [{ label: "Paris", lon: 2.35, lat: 48.86 }],
      region: "europe",
    });
    const b = MAP_REGIONS.europe;
    expect(s.pins[0]!.x).toBeCloseTo((2.35 - b.west) / (b.east - b.west), 9);
    expect(s.pins[0]!.y).toBeCloseTo((b.north - 48.86) / (b.north - b.south), 9);
    expect(s.aspect).toBeCloseTo(
      (((b.east - b.west) / 360) * 1000) / (((b.north - b.south) / 180) * 500),
      9,
    );
  });
  it("frames a box around a place, for zooming in on it", () => {
    expect(boundsAround({ lon: 2.35, lat: 48.86 })).toEqual({
      west: 2.35 - 12,
      east: 2.35 + 12,
      north: 48.86 + 8,
      south: 48.86 - 8,
    });
    expect(boundsAround({ lon: 0, lat: 0 }, 10, 4)).toEqual({
      west: -5,
      east: 5,
      north: 2,
      south: -2,
    });
    // Near a pole the box stops at ±85°.
    expect(boundsAround({ lon: 0, lat: 80 }).north).toBe(85);
    expect(boundsAround({ lon: 0, lat: -80 }).south).toBe(-85);
    const s = mapPinsState(1, {
      pins: [{ label: "Lisbon", lon: -9.14, lat: 38.72 }],
      region: boundsAround({ lon: -9.14, lat: 38.72 }),
    });
    expect(s.pins[0]!.x).toBeCloseTo(0.5, 9);
    expect(s.pins[0]!.y).toBeCloseTo(0.5, 9);
  });
  it("ships a land outline in the same space", () => {
    expect(WORLD_LAND_PATH.startsWith("M")).toBe(true);
    const nums = WORLD_LAND_PATH.match(/-?\d+(\.\d+)?/g)!.map(Number);
    expect(Math.min(...nums)).toBeGreaterThanOrEqual(-1000);
    expect(Math.max(...nums)).toBeLessThanOrEqual(2000);
  });
});

describe("mapPinsState", () => {
  const p = fixtures.MapPins;
  it("labels near the right edge sit left of the pin", () => {
    const s = mapPinsState(1, {
      pins: [
        { label: "San Francisco", lon: -122.42, lat: 37.77 },
        { label: "Sydney", lon: 151.21, lat: -33.87 },
      ],
    });
    expect(s.pins.map((x) => x.labelSide)).toEqual(["right", "left"]);
  });
  it("progress 0: land hidden, no pins", () => {
    const s = mapPinsState(0, p);
    expect(s.landOpacity).toBe(0);
    expect(s.pins.every((x) => x.opacity === 0 && x.scale === 0)).toBe(true);
    expect(s.routes[0]!.draw).toBe(0);
  });
  it("progress 0.5: pins appear in order", () => {
    const s = mapPinsState(0.5, p);
    expect(s.pins[0]!.opacity).toBeGreaterThan(0);
    expect(s.pins[0]!.opacity).toBeGreaterThanOrEqual(s.pins[2]!.opacity);
  });
  it("progress 1: every pin landed, ripple gone, routes drawn", () => {
    const s = mapPinsState(1, p);
    expect(
      s.pins.every((x) => x.scale === 1 && x.labelOpacity === 1 && x.ripple.opacity === 0),
    ).toBe(true);
    expect(s.routes).toHaveLength(1);
    expect(s.routes[0]!.draw).toBe(1);
    expect(s.description).toBe("Map with 3 places: London (356 customers), Tokyo, Sydney.");
  });
  it("west-east order starts with the westernmost pin", () => {
    const s = mapPinsState(0.3, { ...p, order: "west-east", routes: [] });
    expect(s.pins[0]!.opacity).toBeGreaterThanOrEqual(s.pins[2]!.opacity);
  });
  it("clamps out-of-range progress", () => expectClamped((x) => mapPinsState(x, p)));
});
