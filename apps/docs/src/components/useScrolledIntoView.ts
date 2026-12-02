"use client";
import { useEffect, useRef, type RefObject } from "react";

/**
 * Calls `onEnter` once when the visitor scrolls `ref` at least half into view. Not when the page
 * opens with it already on screen: only after a scroll. Used to swap a poster for a Remotion
 * Player when someone actually reaches it, while a visitor who just lands sees the poster (and
 * the page doesn't pay for the Player up front). Pass `active: false` once mounted.
 */
export function useScrolledIntoView(
  ref: RefObject<Element | null>,
  active: boolean,
  onEnter: () => void,
): void {
  const callback = useRef(onEnter);
  useEffect(() => {
    callback.current = onEnter;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    let scrolled = false;
    let visible = false;
    const maybeEnter = () => {
      if (scrolled && visible) callback.current();
    };
    const onScroll = () => {
      scrolled = true;
      maybeEnter();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting && entry.intersectionRatio >= 0.5;
        maybeEnter();
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true, once: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [ref, active]);
}
