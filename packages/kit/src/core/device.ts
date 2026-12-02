import { ease } from "./easing.js";
import { clamp01, segment } from "./math.js";

/** Shared props of BrowserFrame and PhoneFrame. */
export type DeviceFrameProps = {
  /** Screenshot image URL shown as the content. Ignored when children are given. */
  screenshot?: string;
  /** Alt text for the screenshot. Default `""` (decorative). */
  screenshotAlt?: string;
  /**
   * Scroll a tall screenshot during the animation: 0 = stay at the top, 1 = end at the
   * bottom. Default `0`.
   */
  scroll?: number;
  /** How the frame enters. Default `"rise"`. */
  enter?: "rise" | "zoom" | "fade" | "none";
};

export type DeviceFrameState = {
  frame: { opacity: number; y: number; scale: number };
  content: { opacity: number };
  /** Current scroll position, 0 (top) .. 1 (bottom), as an object-position percentage source. */
  scroll: number;
  chrome: { opacity: number };
};

/** Pure state of a device frame: the frame enters, content fades in, then optional scroll. */
export function deviceFrameState(progress: number, p: DeviceFrameProps = {}): DeviceFrameState {
  const prog = clamp01(progress);
  const enter = p.enter ?? "rise";
  const f = enter === "none" ? 1 : ease(segment(prog, 0, 0.35));
  return {
    frame: {
      opacity: f,
      y: enter === "rise" ? (1 - f) * 2 : 0,
      scale: enter === "zoom" ? 0.9 + 0.1 * f : 1,
    },
    chrome: { opacity: ease(segment(prog, 0.1, 0.35)) },
    content: { opacity: ease(segment(prog, 0.2, 0.5)) },
    scroll: clamp01(p.scroll ?? 0) * ease(segment(prog, 0.45, 1), "easeInOutCubic"),
  };
}

export type BrowserFrameProps = DeviceFrameProps & {
  /** Text in the address bar. Default `"framekit.dev"`. */
  url?: string;
};

export type PhoneFrameProps = DeviceFrameProps & {
  /** Time shown in the status bar. Default `"9:41"`. */
  time?: string;
};
