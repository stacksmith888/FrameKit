import { describe, expect, it } from "vitest";
import {
  blendCameras,
  cameraFor,
  cameraZoomState,
  clampRegion,
  type FocusRegion,
} from "./cameraZoom.js";
import { chatConversationState } from "./chatConversation.js";
import { dashboardMockupState } from "./dashboardMockup.js";
import { notificationStackState } from "./notificationStack.js";
import { socialPostCardState, tokenizePost } from "./socialPostCard.js";
import { spotlightMaskState } from "./spotlightMask.js";
import { inWindow, stepWindows } from "./steps.js";
import { outputTone, terminalTyperState } from "./terminalTyper.js";

const clampCases = <T>(state: (p: number) => T) => {
  expect(state(-1)).toEqual(state(0));
  expect(state(2)).toEqual(state(1));
};

describe("stepWindows", () => {
  it("splits a range by weight, skipping zero weights", () => {
    expect(stepWindows([1, 0, 3], 0, 1)).toEqual([
      { start: 0, end: 0.25 },
      { start: 0.25, end: 0.25 },
      { start: 0.25, end: 1 },
    ]);
    expect(inWindow(0.5, { start: 0.25, end: 0.75 })).toBe(0.5);
    expect(inWindow(0.3, { start: 0.25, end: 0.25 })).toBe(1);
  });
});

describe("chatConversationState", () => {
  const p = {
    messages: [
      { role: "user" as const, text: "Which plan grew?" },
      { role: "assistant" as const, text: "Team grew fastest, up 38 percent." },
    ],
  };
  const s = (t: number) => chatConversationState(t, p);
  it("progress 0: nothing shown", () => {
    expect(s(0).messages.every((m) => m.opacity === 0 && !m.typing)).toBe(true);
  });
  it("the assistant types, then streams words in order", () => {
    const typing = [0.3, 0.35, 0.4, 0.45].map(s).find((x) => x.messages[1]!.typing);
    expect(typing).toBeDefined();
    expect(typing!.messages[1]!.text).toBe("");
    const mid = s(0.8).messages[1]!;
    expect(mid.typing).toBe(false);
    expect(mid.text.length).toBeGreaterThan(0);
    expect(p.messages[1]!.text.startsWith(mid.text.trimEnd())).toBe(true);
    expect(mid.caret).toBe(true);
  });
  it("progress 1: every message whole, no caret", () => {
    const end = s(1).messages;
    expect(end.map((m) => m.text)).toEqual(p.messages.map((m) => m.text));
    expect(end.every((m) => m.opacity === 1 && !m.caret && !m.typing)).toBe(true);
  });
  it("progress 0.5 shows the user message", () => {
    expect(s(0.5).messages[0]!.opacity).toBe(1);
  });
  it("without streaming, replies appear whole", () => {
    const m = chatConversationState(0.9, { ...p, streaming: false }).messages[1]!;
    expect(m.text).toBe(p.messages[1]!.text);
  });
  it("clamps", () => clampCases(s));
});

describe("terminalTyperState", () => {
  const p = {
    steps: [
      { command: "npx acme init", output: ["✓ ok", "✗ failed", "# note"] },
      { command: "npm test" },
    ],
  };
  const s = (t: number) => terminalTyperState(t, p);
  it("progress 0: an empty prompt waits", () => {
    expect(s(0).lines).toEqual([]);
    expect(s(0).idlePrompt).toBe(true);
  });
  it("types the first command before the second starts", () => {
    const mid = s(0.2).lines;
    expect(mid).toHaveLength(1);
    expect(mid[0]!.kind).toBe("command");
    const typed = (mid[0] as { typed: string }).typed;
    expect("npx acme init".startsWith(typed)).toBe(true);
    expect(typed.length).toBeLessThan("npx acme init".length);
  });
  it("progress 1: everything ran, tones from the output's first characters", () => {
    const end = s(1);
    expect(end.lines.map((l) => (l.kind === "command" ? l.typed : l.text))).toEqual([
      "npx acme init",
      "✓ ok",
      "✗ failed",
      "# note",
      "npm test",
    ]);
    expect(end.idlePrompt).toBe(true);
    expect(outputTone("Error: nope")).toBe("error");
    expect(
      end.lines.filter((l) => l.kind === "output").map((l) => (l as { tone: string }).tone),
    ).toEqual(["success", "error", "muted"]);
  });
  it("clamps", () => clampCases(s));
});

describe("notificationStackState", () => {
  const n = (title: string) => ({ title });
  const p = { notifications: [n("a"), n("b"), n("c"), n("d")], visible: 2 };
  const s = (t: number) => notificationStackState(t, p);
  it("progress 0: none arrived", () => {
    expect(s(0).cards.every((c) => c.opacity === 0)).toBe(true);
  });
  it("progress 1: newest on top, older pushed down, past `visible` tucked away", () => {
    const end = s(1).cards;
    expect(end.map((c) => c.slot)).toEqual([3, 2, 1, 0]);
    expect(end[3]!.opacity).toBe(1);
    expect(end[2]!.opacity).toBe(1);
    expect(end[1]!.opacity).toBeLessThan(1);
    expect(end[0]!.opacity).toBe(0);
  });
  it("progress 0.5: the first half arrived", () => {
    const mid = s(0.5).cards;
    expect(mid[0]!.opacity).toBeCloseTo(1);
    expect(mid[3]!.opacity).toBe(0);
  });
  it("clamps", () => clampCases(s));
});

describe("dashboardMockupState", () => {
  const p = {
    title: "Acme",
    metrics: [{ label: "MRR", value: "$1k", change: -2 }],
    panelTitles: ["A"],
  };
  it("chrome, metrics and panels stagger in and settle", () => {
    expect(dashboardMockupState(0, p).chrome).toBe(0);
    expect(dashboardMockupState(0, p).panel(0, 2).opacity).toBe(0);
    const end = dashboardMockupState(1, p);
    expect(end.metrics[0]).toMatchObject({ opacity: 1, y: 0, changeText: "−2%" });
    expect(end.panel(1, 2)).toEqual({ opacity: 1, y: 0, scale: 1 });
    expect(dashboardMockupState(0.5, p).panel(0, 2).opacity).toBeLessThan(1);
    expect(end.description).toBe("Acme dashboard: MRR $1k. Panels: A");
  });
});

describe("socialPostCardState", () => {
  it("highlights tags, mentions and links", () => {
    expect(tokenizePost("Hi @mira, see acme.dev/x #ship!").map((t) => [t.kind, t.text])).toEqual([
      ["text", "Hi "],
      ["mention", "@mira"],
      ["text", ", see "],
      ["link", "acme.dev/x"],
      ["text", " "],
      ["tag", "#ship"],
      ["text", "!"],
    ]);
  });
  const p = { author: "Mira Osei", text: "Hello #world", likes: 1843, replies: 4 };
  it("progress 0: hidden; 0.5: text partly in; 1: counts final, like popped and settled", () => {
    expect(socialPostCardState(0, p).card.opacity).toBe(0);
    expect(socialPostCardState(0.5, p).stats.likes).not.toBe("1.8K");
    const end = socialPostCardState(1, p);
    expect(end.stats).toMatchObject({ likes: "1.8K", replies: "4" });
    expect(end.like).toEqual({ fill: 1, scale: 1 });
    expect(end.initials).toBe("MO");
    expect(socialPostCardState(1, { ...p, compact: false }).stats.likes).toBe("1,843");
  });
  it("clamps", () => clampCases((t) => socialPostCardState(t, p)));
});

describe("camera", () => {
  it("fits a region and never shows past the content's edges", () => {
    expect(cameraFor(null)).toEqual({ scale: 1, x: 0, y: 0 });
    const c = cameraFor({ x: 0.5, y: 0.5, width: 0.5, height: 0.5 });
    expect(c).toEqual({ scale: 2, x: -1, y: -1 });
    // A tiny region in a corner: capped zoom, pinned to the edge.
    const corner = cameraFor({ x: 0, y: 0, width: 0.01, height: 0.01 }, 4);
    expect(corner).toEqual({ scale: 4, x: 0, y: 0 });
  });
  it("clamps regions into the content", () => {
    expect(clampRegion({ x: 0.9, y: -1, width: 0.5, height: 2 })).toEqual({
      x: 0.5,
      y: 0,
      width: 0.5,
      height: 1,
    });
  });
  it("blends zoom geometrically", () => {
    const mid = blendCameras({ scale: 1, x: 0, y: 0 }, { scale: 4, x: -1.5, y: -1.5 }, 0.5);
    expect(mid.scale).toBeCloseTo(2);
  });
  const regions: FocusRegion[] = [
    { x: 0, y: 0, width: 0.5, height: 0.5, label: "A" },
    { x: 0.5, y: 0.5, width: 0.5, height: 0.5, label: "B" },
  ];
  it("tours the regions and returns to the full view", () => {
    const s = (t: number) => cameraZoomState(t, { regions });
    expect(s(0)).toMatchObject({ scale: 1, x: 0, y: 0, active: -1 });
    // Holding on region A, then B.
    const holds = [0.25, 0.3, 0.35].map(s).filter((x) => x.active === 0);
    expect(holds.length).toBeGreaterThan(0);
    expect(holds[0]!.scale).toBeCloseTo(2);
    expect(holds[0]!.x).toBeCloseTo(0);
    expect([0.6, 0.65, 0.7].map(s).some((x) => x.active === 1 && x.x === -1)).toBe(true);
    expect(s(1)).toMatchObject({ scale: 1, x: 0, y: 0 });
    expect(cameraZoomState(1, { regions, returnToFull: false })).toMatchObject({
      scale: 2,
      x: -1,
      active: 1,
    });
    expect(s(0.5).description).toBe("Camera tour over 2 regions: A, B");
  });
  it("clamps", () => clampCases((t) => cameraZoomState(t, { regions })));
});

describe("spotlightMaskState", () => {
  const spots: FocusRegion[] = [
    { x: 0.1, y: 0.1, width: 0.2, height: 0.2, label: "First" },
    { x: 0.6, y: 0.8, width: 0.2, height: 0.1, label: "Second" },
  ];
  const s = (t: number) => spotlightMaskState(t, { spots, padding: 0 });
  it("progress 0: no dim, the light covers everything", () => {
    expect(s(0).dim).toBe(0);
    expect(s(0).hole.width).toBeGreaterThan(1);
    expect(s(0).label).toBeNull();
  });
  it("lands on each spot with its caption, below unless near the bottom", () => {
    const first = [0.25, 0.3, 0.35]
      .map(s)
      .find((x) => x.label?.text === "First" && x.label.opacity === 1)!;
    for (const [k, v] of Object.entries({ x: 0.1, y: 0.1, width: 0.2, height: 0.2 })) {
      expect(first.hole[k as keyof typeof first.hole]).toBeCloseTo(v);
    }
    expect(first.label!.below).toBe(true);
    const end = s(1);
    for (const [k, v] of Object.entries({ x: 0.6, y: 0.8, width: 0.2, height: 0.1 })) {
      expect(end.hole[k as keyof typeof end.hole]).toBeCloseTo(v);
    }
    expect(end.label).toEqual({ text: "Second", opacity: 1, below: false });
    expect(end.dim).toBeCloseTo(0.62);
  });
  it("padding grows the light", () => {
    expect(spotlightMaskState(1, { spots, padding: 0.05 }).hole.width).toBeCloseTo(0.3);
  });
  it("clamps", () => clampCases(s));
});
