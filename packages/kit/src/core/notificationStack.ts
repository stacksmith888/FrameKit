import { ease } from "./easing.js";
import { clamp01, segment } from "./math.js";
import { inWindow, stepWindows } from "./steps.js";

export type StackNotification = {
  title: string;
  body?: string;
  /** The source, e.g. "Billing" or "Acme". */
  app?: string;
  /** Time label, e.g. "now" or "2m ago". */
  time?: string;
  /** One or two characters (an emoji or initials) in the icon tile. */
  icon?: string;
};

export type NotificationStackProps = {
  notifications: StackNotification[];
  /** Cards shown at full size; older ones tuck behind as a stack. Default `3`. */
  visible?: number;
  /** New cards arrive at the top (newest first) or the bottom. Default `"top"`. */
  from?: "top" | "bottom";
};

export type NotificationCardState = StackNotification & {
  /** Slot from the newest (0) down; fractional while moving. */
  slot: number;
  opacity: number;
  scale: number;
  /** Arrival offset in em, from outside the stack. */
  enterY: number;
};

export type NotificationStackState = {
  cards: NotificationCardState[];
  description: string;
};

/** Pure state of a stack of notifications arriving one by one and pushing older ones down. */
export function notificationStackState(
  progress: number,
  p: NotificationStackProps,
): NotificationStackState {
  const prog = clamp01(progress);
  const list = p.notifications ?? [];
  const visible = Math.max(1, Math.round(p.visible ?? 3));
  const windows = stepWindows(
    list.map(() => 1),
    0.04,
    0.96,
  );
  // Arrival of each card, eased; a card's slot is how many newer cards have arrived.
  const arrivals = windows.map((w) => ease(segment(inWindow(prog, w), 0, 0.7), "easeOutCubic"));
  const cards = list.map((n, i) => {
    const arrived = arrivals[i]!;
    const slot = arrivals.slice(i + 1).reduce((a, b) => a + b, 0);
    // Beyond the visible cards, older ones shrink and fade into the stack, then vanish.
    const depth = Math.max(0, slot - (visible - 1));
    return {
      ...n,
      slot,
      opacity: arrived * clamp01(1 - depth * 0.5),
      scale: (0.92 + 0.08 * arrived) * (1 - Math.min(depth, 2) * 0.05),
      enterY: (1 - arrived) * -2.5,
    };
  });
  return {
    cards,
    description: `${list.length} notifications: ${list
      .map((n) => [n.app, n.title, n.body].filter(Boolean).join(", "))
      .join("; ")}`,
  };
}
