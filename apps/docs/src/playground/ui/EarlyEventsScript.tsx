"use client";
// The early-events recorder (early-events.ts) as an inline script, in the server's HTML only.
// There it runs as the HTML is parsed, before any JavaScript has loaded. After a client-side
// navigation the page is live at once and nothing needs recording, and React would create a
// <script> element it never runs (and warn about it), so it renders nothing then.
import { EARLY_EVENTS_SCRIPT } from "./early-events";
import { useStartedStatic } from "./Island";

export function EarlyEventsScript() {
  // True on the server and while hydrating that HTML (React keeps the server's node, so the
  // already-run script isn't touched); false when the page is mounted by client navigation.
  const fromServerHtml = useStartedStatic();
  return fromServerHtml ? (
    <script dangerouslySetInnerHTML={{ __html: EARLY_EVENTS_SCRIPT }} />
  ) : null;
}
