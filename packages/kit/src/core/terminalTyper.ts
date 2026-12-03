import { ease } from "./easing.js";
import { clamp01, segment } from "./math.js";
import { inWindow, stepWindows } from "./steps.js";

export type TerminalStep = {
  /** The command typed after the prompt. */
  command: string;
  /** Lines it prints. A line starting with "✓"/"✔" shows as success, "✗"/"✖"/"error" as error. */
  output?: string[];
};

export type TerminalTyperProps = {
  steps: TerminalStep[];
  /** Prompt before each command. Default `"$"`. */
  prompt?: string;
  /** Title in the window bar. Default `"Terminal"`. */
  title?: string;
  /** Show the window bar. Default `true`. */
  showTitleBar?: boolean;
};

export type TerminalLine =
  | { kind: "command"; prompt: string; typed: string; caret: boolean; opacity: 1 }
  | {
      kind: "output";
      text: string;
      tone: "default" | "success" | "error" | "muted";
      opacity: number;
    };

export type TerminalTyperState = {
  lines: TerminalLine[];
  /** An empty prompt with a caret: before the first command and after the last. */
  idlePrompt: boolean;
  frameOpacity: number;
  frameY: number;
  description: string;
};

/** Output tone from the line's first characters. */
export function outputTone(line: string): "default" | "success" | "error" | "muted" {
  const t = line.trimStart();
  if (/^[✓✔]/.test(t)) return "success";
  if (/^([✗✖]|error\b)/i.test(t)) return "error";
  if (/^(#|\/\/|>)/.test(t)) return "muted";
  return "default";
}

/** Pure state of a terminal: each command types out, then its output appears line by line. */
export function terminalTyperState(progress: number, p: TerminalTyperProps): TerminalTyperState {
  const prog = clamp01(progress);
  const steps = p.steps ?? [];
  const prompt = p.prompt ?? "$";
  // Typing weight by length, output weight by line count, a short pause between steps.
  const weights = steps.flatMap((s) => [
    0.4 + s.command.length / 18,
    s.output?.length ? 0.3 + s.output.length * 0.25 : 0.2,
  ]);
  const windows = stepWindows(weights, 0.1, 0.94);
  const lines: TerminalLine[] = [];
  steps.forEach((s, i) => {
    const typeT = inWindow(prog, windows[i * 2]!);
    const outT = inWindow(prog, windows[i * 2 + 1]!);
    if (prog <= windows[i * 2]!.start) return;
    const chars = Array.from(s.command);
    const typed = chars.slice(0, Math.round(typeT * chars.length)).join("");
    lines.push({
      kind: "command",
      prompt,
      typed,
      caret: typeT < 1,
      opacity: 1,
    });
    const out = s.output ?? [];
    out.forEach((text, k) => {
      const t = segment(outT, k / Math.max(1, out.length), (k + 1) / Math.max(1, out.length));
      if (t <= 0) return;
      lines.push({
        kind: "output",
        text,
        tone: outputTone(text),
        opacity: ease(Math.min(1, t * 2)),
      });
    });
  });
  const done = prog >= (windows[windows.length - 1]?.end ?? 1);
  const enter = ease(segment(prog, 0, 0.1));
  return {
    lines,
    idlePrompt: done || lines.length === 0,
    frameOpacity: enter,
    frameY: (1 - enter) * 0.8,
    description: `Terminal: ${steps
      .map((s) => `${prompt} ${s.command}${s.output?.length ? ` → ${s.output.join("; ")}` : ""}`)
      .join(". ")}`,
  };
}
