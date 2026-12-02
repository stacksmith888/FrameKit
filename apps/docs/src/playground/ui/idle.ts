"use client";

import { useEffect, useState } from "react";

/**
 * Runs `callback` when the browser is idle (or after `timeout` ms at the latest); returns a
 * cancel function. Falls back to a short timer where requestIdleCallback is missing.
 */
export function onIdle(callback: () => void, timeout = 2000): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(callback, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(callback, 200);
  return () => window.clearTimeout(id);
}

/** False until the browser has been idle once after mount: for work that can wait. */
export function useAfterIdle(timeout?: number): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => onIdle(() => setReady(true), timeout), [timeout]);
  return ready;
}
