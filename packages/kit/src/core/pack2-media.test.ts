import { describe, expect, it } from "vitest";
import { samplesFromAudioData } from "../remotion/AudioWaveform.js";
import { SAMPLE_TRANSCRIPT } from "../schemas/captions.schema.js";
import { sampleSpeechEnvelope } from "../schemas/audioWaveform.schema.js";
import { audioLengthMs, audioWaveformState, sampleAt, samplesFromWords } from "./audioWaveform.js";
import {
  captionPages,
  captionsLengthMs,
  captionsState,
  toCaptionWords,
  type CaptionWord,
} from "./captions.js";
import { kineticHeadlineState } from "./kineticHeadline.js";
import { formatChange, tickerMarqueeState } from "./tickerMarquee.js";

const words = SAMPLE_TRANSCRIPT;
const length = captionsLengthMs(words);
/** Progress at a time in ms. */
const at = (ms: number) => ms / length;
const active = (ms: number) =>
  captionsState(at(ms), { words })
    .lines.flat()
    .filter((w) => w.status === "active")
    .map((w) => w.text);

describe("captions timing", () => {
  it("length is the last word's end plus the hold", () => {
    expect(length).toBe(5300 + 700);
  });

  it("highlights exactly the word being spoken", () => {
    expect(active(130)).toEqual(["We"]);
    expect(active(300)).toEqual(["rebuilt"]);
    // A word stays active through a short gap until the next starts.
    expect(active(1900)).toEqual(["scratch,"]);
    expect(active(2100)).toEqual(["so"]);
    expect(active(4900)).toEqual(["team."]);
  });

  it("word boundaries: active from startMs, past once the next word starts", () => {
    const s = captionsState(at(620), { words }).lines.flat();
    expect(s.find((w) => w.text === "rebuilt")!.status).toBe("past");
    expect(s.find((w) => w.text === "the")!.status).toBe("active");
  });

  it("progress 0: nothing shown before the first word; 1: the last page, all spoken", () => {
    expect(captionsState(0, { words }).pageOpacity).toBe(0);
    const end = captionsState(1, { words });
    expect(end.pageOpacity).toBe(1);
    expect(end.lines.flat().every((w) => w.status === "past" || w.status === "active")).toBe(true);
    expect(end.lines.flat().at(-1)!.text).toBe("team.");
  });

  it("progress 0.5 shows a page in the middle", () => {
    const s = captionsState(0.5, { words });
    expect(s.pageOpacity).toBe(1);
    expect(s.lines.flat().some((w) => w.status === "active")).toBe(true);
  });

  it("out-of-range progress clamps", () => {
    expect(captionsState(-1, { words })).toEqual(captionsState(0, { words }));
    expect(captionsState(2, { words })).toEqual(captionsState(1, { words }));
  });

  it("upcoming words can be hidden until spoken", () => {
    const s = captionsState(at(300), { words, upcoming: "hide" }).lines.flat();
    expect(s.find((w) => w.text === "editor")!.opacity).toBe(0);
    expect(s.find((w) => w.text === "We")!.opacity).toBe(1);
  });

  it("the accessible description is the whole transcript", () => {
    expect(captionsState(0, { words }).description).toBe(words.map((w) => w.word).join(" "));
  });

  it("accepts Whisper-style captions, trimming the leading space", () => {
    expect(
      toCaptionWords([
        { text: "Hello", startMs: 0, endMs: 300 },
        { text: " world", startMs: 300, endMs: 700 },
        { text: " ", startMs: 700, endMs: 710 },
      ]),
    ).toEqual([
      { word: "Hello", startMs: 0, endMs: 300 },
      { word: "world", startMs: 300, endMs: 700 },
    ]);
  });
});

describe("captions, char mode", () => {
  const word = (ms: number, text: string) =>
    captionsState(at(ms), { words, mode: "char" })
      .lines.flat()
      .find((w) => w.text === text)!;

  it("types each word out while it is spoken: none before, one letter at once, all after", () => {
    // "rebuilt" (7 letters) is spoken from 260 to 620 ms.
    expect(word(250, "rebuilt").typed).toBe(0);
    expect(word(260, "rebuilt").typed).toBe(1);
    expect(word(440, "rebuilt").typed).toBe(4);
    expect(word(620, "rebuilt").typed).toBe(7);
    expect(word(1000, "rebuilt").typed).toBe(7);
  });

  it("keeps the caret after the last word that has started", () => {
    const at440 = captionsState(at(440), { words, mode: "char" }).lines.flat();
    expect(at440.filter((w) => w.caret).map((w) => w.text)).toEqual(["rebuilt"]);
    // In the pause after "scratch," the caret stays on it and blinks.
    const pause = captionsState(at(2000), { words, mode: "char" });
    expect(
      pause.lines
        .flat()
        .filter((w) => w.caret)
        .map((w) => w.text),
    ).toEqual(["scratch,"]);
    expect(captionsState(at(1900), { words, mode: "char" }).caretOpacity).toBe(0);
    expect(captionsState(at(2050), { words, mode: "char" }).caretOpacity).toBe(1);
    // While a word is being typed the caret is always on.
    expect(captionsState(at(2700), { words, mode: "char" }).caretOpacity).toBe(1);
  });

  it("shows upcoming words as space (typed 0), not dimmed", () => {
    const w = word(300, "editor");
    expect(w.typed).toBe(0);
    expect(w.opacity).toBe(1);
  });

  it("word mode shows every letter and no caret", () => {
    const s = captionsState(at(300), { words });
    expect(s.lines.flat().every((w) => w.typed === w.text.length && !w.caret)).toBe(true);
    expect(s.caretOpacity).toBe(0);
  });

  it("counts letters of the shown text (uppercase too)", () => {
    const s = captionsState(at(620), { words, mode: "char", uppercase: true }).lines.flat();
    expect(s.find((w) => w.text === "REBUILT")!.typed).toBe(7);
  });

  it("clamps out-of-range progress", () => {
    const p = { words, mode: "char" as const };
    expect(captionsState(-1, p)).toEqual(captionsState(0, p));
    expect(captionsState(2, p)).toEqual(captionsState(1, p));
  });
});

describe("captions line breaking", () => {
  const text = (pages: ReturnType<typeof captionPages>, list: CaptionWord[]) =>
    pages.map((p) => p.lines.map((l) => l.map((i) => list[i]!.word).join(" ")));

  it("never splits a word and keeps every word, in order", () => {
    for (const max of [8, 12, 20, 28, 40]) {
      const pages = captionPages(words, max, 2);
      const flat = pages.flatMap((p) => p.lines.flat());
      expect(flat).toEqual(words.map((_, i) => i));
      for (const line of pages.flatMap((p) => p.lines)) {
        const s = line.map((i) => words[i]!.word).join(" ");
        // Over the limit only when a single word is longer than the line.
        if (s.length > max) expect(line).toHaveLength(1);
      }
    }
  });

  it("fills lines up to the limit, then pages of maxLines", () => {
    const pages = captionPages(words, 20, 2);
    expect(text(pages, words)[0]).toEqual(["We rebuilt the", "editor from scratch,"]);
    expect(pages.every((p) => p.lines.length <= 2)).toBe(true);
  });

  it("a word longer than a line gets a line of its own", () => {
    const list = [
      { word: "a", startMs: 0, endMs: 100 },
      { word: "supercalifragilistic", startMs: 100, endMs: 600 },
      { word: "b", startMs: 600, endMs: 700 },
    ];
    expect(text(captionPages(list, 10, 3), list)).toEqual([["a", "supercalifragilistic", "b"]]);
  });

  it("a long silence starts a new page", () => {
    const list = [
      { word: "one", startMs: 0, endMs: 300 },
      { word: "two", startMs: 3000, endMs: 3300 },
    ];
    expect(text(captionPages(list, 40, 2, 1200), list)).toEqual([["one"], ["two"]]);
    expect(text(captionPages(list, 40, 2, 5000), list)).toEqual([["one two"]]);
  });

  it("a page stays until the next starts, or holdMs after its last word", () => {
    const list = [
      { word: "one", startMs: 0, endMs: 300 },
      { word: "two", startMs: 3000, endMs: 3300 },
    ];
    const pages = captionPages(list, 40, 2, 1200, 500);
    expect(pages[0]!.endMs).toBe(800);
    const gap = captionsState(1500 / 3800, { words: list, holdMs: 500 });
    expect(gap.lines).toEqual([]);
  });
});

describe("kineticHeadlineState", () => {
  const p = { text: "Ship videos\nas fast as code", emphasis: ["FAST!"] };
  it("progress 0: words not landed; slam starts large", () => {
    const s = kineticHeadlineState(0, p);
    expect(s.lines).toHaveLength(2);
    expect(s.lines.flat().every((w) => w.opacity === 0 && w.scale > 1.5)).toBe(true);
  });
  it("progress 0.5: earlier words land first", () => {
    const w = kineticHeadlineState(0.5, p).lines.flat();
    expect(w[0]!.opacity).toBeGreaterThanOrEqual(w[w.length - 1]!.opacity);
  });
  it("progress 1: settled, emphasis matched ignoring case and punctuation, underline drawn", () => {
    const w = kineticHeadlineState(1, p).lines.flat();
    expect(w.every((x) => x.opacity === 1 && x.scale === 1 && x.x === 0 && x.y === 0)).toBe(true);
    expect(w.filter((x) => x.emphasized).map((x) => x.text)).toEqual(["fast"]);
    expect(w.find((x) => x.emphasized)!.underline).toBe(1);
  });
  it("exit: words gone at the end", () => {
    const w = kineticHeadlineState(1, { ...p, exit: true }).lines.flat();
    expect(w.every((x) => x.opacity === 0)).toBe(true);
  });
  it("mask and slide start offset", () => {
    expect(kineticHeadlineState(0, { ...p, effect: "mask" }).lines[0]![0]!.y).toBe(110);
    const slide = kineticHeadlineState(0, { ...p, effect: "slide" }).lines;
    expect(slide[0]![0]!.x).toBeLessThan(0);
    expect(slide[1]![0]!.x).toBeGreaterThan(0);
  });
  it("out-of-range progress clamps", () => {
    expect(kineticHeadlineState(-1, p)).toEqual(kineticHeadlineState(0, p));
    expect(kineticHeadlineState(3, p)).toEqual(kineticHeadlineState(1, p));
  });
});

describe("tickerMarqueeState seamless loop", () => {
  const p = { items: [{ text: "A", change: 4.24 }, { text: "B", change: -1.26 }, { text: "C" }] };
  it("first and last frames are the same picture, for any whole number of loops", () => {
    for (const loops of [1, 2, 5]) {
      for (const direction of ["left", "right"] as const) {
        const a = tickerMarqueeState(0, { ...p, loops, direction });
        const b = tickerMarqueeState(1, { ...p, loops, direction });
        expect(b.offsetPercent).toBe(a.offsetPercent);
      }
    }
  });
  it("moves one list (100 / copies %) per loop, steadily", () => {
    const s = (t: number) => tickerMarqueeState(t, { ...p, copies: 4 }).offsetPercent;
    expect(s(0)).toBe(0);
    expect(s(0.5)).toBeCloseTo(-12.5);
    expect(s(0.25)).toBeCloseTo(-6.25);
    // Just before the end it is almost one list along: the wrap to 0 is invisible.
    expect(s(0.999)).toBeCloseTo(-25, 1);
  });
  it("right scrolls the other way", () => {
    const s = (t: number) => tickerMarqueeState(t, { ...p, direction: "right" }).offsetPercent;
    expect(s(0.25)).toBeLessThan(s(0.5));
  });
  it("formats changes with sign and direction", () => {
    const s = tickerMarqueeState(0.5, p);
    expect(s.items.map((i) => i.changeText)).toEqual(["+4.2%", "−1.3%", undefined]);
    expect(s.items.map((i) => i.direction)).toEqual(["up", "down", undefined]);
    expect(formatChange(0.01)).toBe("0%");
    expect(s.description).toBe("A +4.2%; B −1.3%; C");
  });
  it("out-of-range progress clamps", () => {
    expect(tickerMarqueeState(-1, p)).toEqual(tickerMarqueeState(0, p));
    expect(tickerMarqueeState(2, p)).toEqual(tickerMarqueeState(1, p));
  });
});

describe("audioWaveformState", () => {
  const samples = [0, 0.5, 1, 0.5, 0, 0, 0, 0, 0, 0];
  it("interpolates samples and is 0 outside the audio", () => {
    expect(sampleAt(samples, 10, 150)).toBeCloseTo(0.75);
    expect(sampleAt(samples, 10, -10)).toBe(0);
    expect(sampleAt(samples, 10, 5000)).toBe(0);
    expect(audioLengthMs(samples, 10)).toBe(1000);
  });
  it("live: bars follow the audio around the current moment", () => {
    const loud = audioWaveformState(0.2, {
      samples,
      samplesPerSecond: 10,
      bars: 5,
      windowMs: 100,
    });
    const quiet = audioWaveformState(0.8, {
      samples,
      samplesPerSecond: 10,
      bars: 5,
      windowMs: 100,
    });
    expect(Math.max(...loud.bars.map((b) => b.height))).toBeGreaterThan(0.8);
    expect(Math.max(...quiet.bars.map((b) => b.height))).toBeCloseTo(0.06);
    expect(loud.playhead).toBeNull();
  });
  it("track: the whole audio, played bars up to the playhead", () => {
    const p = { samples, samplesPerSecond: 10, bars: 10, mode: "track" as const };
    expect(audioWaveformState(0, p).bars.every((b) => !b.played)).toBe(true);
    const half = audioWaveformState(0.5, p);
    expect(half.playhead).toBe(0.5);
    expect(half.bars.filter((b) => b.played)).toHaveLength(5);
    expect(audioWaveformState(1, p).bars.every((b) => b.played)).toBe(true);
    // The loud part is tallest, wherever the playhead is.
    expect(half.bars[2]!.height).toBe(1);
  });
  it("out-of-range progress clamps", () => {
    const p = { samples, samplesPerSecond: 10 };
    expect(audioWaveformState(-1, p)).toEqual(audioWaveformState(0, p));
    expect(audioWaveformState(2, p)).toEqual(audioWaveformState(1, p));
  });
  it("the sample envelope is seeded and in range", () => {
    const a = sampleSpeechEnvelope(4, 30, 1);
    expect(a).toEqual(sampleSpeechEnvelope(4, 30, 1));
    expect(a).toHaveLength(120);
    expect(a.every((v) => v >= 0 && v <= 1)).toBe(true);
  });
});

describe("samplesFromAudioData", () => {
  it("computes normalized loudness per sample from decoded audio", () => {
    // 1 s of audio at 1000 Hz: silent first half, loud second half.
    const wave = new Float32Array(1000).map((_, i) => (i < 500 ? 0 : i % 2 ? 0.5 : -0.5));
    const samples = samplesFromAudioData(
      {
        channelWaveforms: [wave],
        sampleRate: 1000,
        durationInSeconds: 1,
        numberOfChannels: 1,
        resultId: "test",
        isRemote: false,
      },
      10,
    );
    expect(samples).toHaveLength(10);
    expect(samples.slice(0, 4).every((v) => v < 0.05)).toBe(true);
    expect(Math.max(...samples)).toBeCloseTo(1);
  });
});

describe("samplesFromWords", () => {
  const words = [
    { word: "hello", startMs: 0, endMs: 500 },
    { word: "world", startMs: 2000, endMs: 2500 },
  ];
  it("is loud while a word is spoken and silent between words", () => {
    const s = samplesFromWords(words, 10);
    expect(s).toEqual(samplesFromWords(words, 10));
    expect(Math.max(...s.slice(0, 5))).toBeGreaterThan(0.3);
    expect(s.slice(6, 19).every((v) => v === 0)).toBe(true);
    expect(s.every((v) => v >= 0 && v <= 1)).toBe(true);
  });
  it("covers the last word plus the tail", () => {
    expect(samplesFromWords(words, 10)).toHaveLength(33);
    expect(samplesFromWords(words, 10, 2000)).toHaveLength(45);
    expect(audioLengthMs(samplesFromWords(words, 30, 1000), 30)).toBe(3500);
    expect(samplesFromWords([], 30).length).toBeGreaterThanOrEqual(2);
  });
});
