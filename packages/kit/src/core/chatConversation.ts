import { ease } from "./easing.js";
import { clamp01, segment } from "./math.js";
import { inWindow, stepWindows } from "./steps.js";

export type ChatMessage = {
  /** Who speaks: the person (right) or the assistant (left, streamed word by word). */
  role: "user" | "assistant";
  text: string;
};

export type ChatConversationProps = {
  messages: ChatMessage[];
  /** Name in the header. Default `"Assistant"`. */
  title?: string;
  /** Small line under the title, e.g. `"Online"`. */
  subtitle?: string;
  /** Stream assistant replies word by word (with a typing indicator first). Default `true`. */
  streaming?: boolean;
  /** Show the header bar. Default `true`. */
  showHeader?: boolean;
};

export type ChatMessageState = {
  role: "user" | "assistant";
  /** The part shown so far (the whole text once done). */
  text: string;
  /** The full text, to reserve its space while it streams. */
  fullText: string;
  opacity: number;
  /** Rise in em while appearing. */
  y: number;
  /** The typing indicator shows instead of text. */
  typing: boolean;
  /** Phase of the typing dots, 0..1 repeating. */
  dots: number;
  /** A caret shows at the end while streaming. */
  caret: boolean;
};

export type ChatConversationState = {
  messages: ChatMessageState[];
  frameOpacity: number;
  description: string;
};

const words = (t: string) => t.split(/(\s+)/);

/** Pure state of a chat: user messages pop in, assistant replies type then stream. */
export function chatConversationState(
  progress: number,
  p: ChatConversationProps,
): ChatConversationState {
  const prog = clamp01(progress);
  const list = p.messages ?? [];
  const stream = p.streaming ?? true;
  // Each message's time: user 1, assistant 0.8 (typing) + its words / 6.
  const weights = list.map((m) =>
    m.role === "user" ? 1 : stream ? 0.8 + Math.max(1, m.text.split(/\s+/).length) / 6 : 1,
  );
  const windows = stepWindows(weights, 0.06, 0.96);
  const messages = list.map((m, i) => {
    const local = inWindow(prog, windows[i]!);
    const started = prog >= windows[i]!.start && local > 0;
    if (m.role === "user" || !stream) {
      const t = ease(segment(local, 0, m.role === "user" ? 0.5 : 0.6));
      return {
        role: m.role,
        text: m.text,
        fullText: m.text,
        opacity: t,
        y: (1 - t) * 0.6,
        typing: false,
        dots: 0,
        caret: false,
      };
    }
    // Assistant: typing indicator first, then the reply streams in word by word.
    const typingShare = 0.8 / weights[i]!;
    const appear = ease(segment(local, 0, Math.min(0.3, typingShare)));
    const streamT = segment(local, typingShare, 1);
    const parts = words(m.text);
    const wordCount = parts.filter((x) => x.trim()).length;
    const shownWords = Math.ceil(streamT * wordCount - 1e-9);
    let seen = 0;
    const shown = parts
      .filter((part) => {
        if (!part.trim()) return seen > 0 && seen < shownWords;
        seen++;
        return seen <= shownWords;
      })
      .join("");
    return {
      role: m.role,
      text: shown,
      fullText: m.text,
      opacity: started ? appear : 0,
      y: (1 - appear) * 0.6,
      typing: started && streamT === 0,
      dots: (local * weights[i]! * 2.5) % 1,
      caret: streamT > 0 && streamT < 1,
    };
  });
  return {
    messages,
    frameOpacity: ease(segment(prog, 0, 0.06)),
    description: `Chat with ${p.title ?? "Assistant"}: ${list
      .map((m) => `${m.role === "user" ? "User" : (p.title ?? "Assistant")}: ${m.text}`)
      .join(" ")}`,
  };
}
