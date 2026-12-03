import { describe, expect, it } from "vitest";
import { formOf } from "./form";
import {
  formatSeconds,
  loudnessFromChannels,
  parseTranscriptJson,
  retimeText,
  transcriptToText,
} from "./media";
import { getItem } from "./test-items";

describe("transcript editor helpers", () => {
  it("re-times text in order, without overlaps, pausing after sentences", () => {
    const words = retimeText("Hello there. How are you", 120, 0);
    expect(words.map((w) => w.word)).toEqual(["Hello", "there.", "How", "are", "you"]);
    for (let i = 1; i < words.length; i++) {
      expect(words[i]!.startMs).toBeGreaterThanOrEqual(words[i - 1]!.endMs);
      expect(words[i]!.endMs).toBeGreaterThan(words[i]!.startMs);
    }
    // A pause after "there." but not after "How".
    expect(words[2]!.startMs - words[1]!.endMs).toBeGreaterThan(400);
    expect(words[3]!.startMs - words[2]!.endMs).toBe(0);
    // 120 wpm: about half a second a word.
    expect(retimeText("a b c d", 120, 0).at(-1)!.endMs).toBe(2000);
  });

  it("round-trips text", () => {
    expect(transcriptToText(retimeText("  one   two three "))).toBe("one two three");
    expect(retimeText("   ")).toEqual([]);
  });

  it("parses word JSON, Whisper JSON and wrapped arrays; explains bad input", () => {
    const words = [{ word: "hi", startMs: 0, endMs: 300 }];
    expect(parseTranscriptJson(JSON.stringify(words))).toEqual(words);
    expect(
      parseTranscriptJson(
        JSON.stringify({
          captions: [
            { text: "hi", startMs: 0, endMs: 300, timestampMs: 150, confidence: 0.9 },
            { text: " ", startMs: 300, endMs: 310 },
          ],
        }),
      ),
    ).toEqual(words);
    expect(parseTranscriptJson("{")).toBe("Not valid JSON.");
    expect(parseTranscriptJson('[{"word":"x"}]')).toMatch(/Expected an array/);
    expect(parseTranscriptJson("[]")).toBe("No words found.");
  });
});

describe("audio editor helpers", () => {
  it("computes normalized peak loudness per slice across channels", () => {
    const left = new Float32Array([0, 0, 0, 0, 0.2, -0.4, 0, 0]);
    const right = new Float32Array([0, 0.1, 0, 0, 0, 0, 0.8, 0]);
    // 8 samples at 8 Hz, 4 slices per second: 2 samples per slice.
    expect(loudnessFromChannels([left, right], 8, 4)).toEqual([0.125, 0, 0.5, 1]);
    expect(loudnessFromChannels([new Float32Array(4)], 4, 2)).toEqual([0, 0]);
  });

  it("formats lengths", () => {
    expect(formatSeconds(5260)).toBe("5.3 s");
  });
});

describe("media fields", () => {
  const kind = (id: string, key: string) =>
    formOf(getItem(id)!).fields.find((f) => f.key === key)!.kind;
  it("captions use the transcript editor, the waveform the audio editor", () => {
    expect(kind("captions", "words")).toBe("transcript");
    expect(kind("audio-waveform", "samples")).toBe("audioSamples");
  });
  it("templates: the audiogram's transcript and audio file get their editors", () => {
    expect(kind("audiogram", "transcript")).toBe("transcript");
    expect(kind("audiogram", "audio")).toBe("audioFile");
  });
});

describe("region fields", () => {
  it("camera zoom regions and spotlight spots get the region editor, listing exact values", () => {
    for (const [id, key] of [
      ["camera-zoom", "regions"],
      ["spotlight-mask", "spots"],
    ] as const) {
      const f = formOf(getItem(id)!).fields.find((x) => x.key === key)!;
      expect(f.kind).toBe("regions");
      if (f.kind !== "regions") continue;
      expect(f.list.item.kind).toBe("object");
    }
  });
});
