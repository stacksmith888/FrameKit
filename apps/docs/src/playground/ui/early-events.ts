// Clicks and keys before the page has hydrated, when no React handler is there yet. An inline
// script, run as the HTML is parsed, records them in `window.__fkEarly`:
//  - on static islands (see Island.tsx): clicks and keys, replayed by the island once live;
//  - elsewhere in the playground (`data-pg`): clicks, done again once the page has hydrated
//    (replayPageClicks), so a tap on "Edit props" during a slow start isn't lost.
// It stops recording as soon as React's handlers are in place (`window.__fkHydrated`). Plain
// module (not "use client"), so the server page can inline the string.

/** A recorded event: on `el`, inside the island `root` (or elsewhere on the page). */
export type EarlyEvent =
  | { kind: "click"; root: Element | "page"; el: Element }
  | { kind: "key"; root: Element; el: Element; init: KeyboardEventInit };

export type EarlyWindow = { __fkEarly?: EarlyEvent[]; __fkHydrated?: boolean };

/** Controls whose click does something. */
export const CLICKABLE =
  'button, [role="tab"], summary, input[type="checkbox"], input[type="radio"]';

/** Keys the browser handles itself (focus moves, button activation, which becomes a click). */
export const NATIVE_KEYS = ["Tab", "Enter", " ", "Escape"];

export const EARLY_EVENTS_SCRIPT = `(function(){
var q=window.__fkEarly=[],C=${JSON.stringify(CLICKABLE)},N=${JSON.stringify(NATIVE_KEYS)};
function on(e){
  if(window.__fkHydrated)return;
  var t=e.target;if(!t||!t.closest)return;
  var r=t.closest("[data-island]")||(t.closest("[data-pg]")&&"page");if(!r)return;
  if(r==="page"&&e.type!=="click")return;
  if(e.type==="click"){
    var c=t.closest(C);if(!c||(r!=="page"&&!r.contains(c)))return;
    e.preventDefault();q.push({kind:"click",root:r,el:c});
  }else{
    if(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||N.indexOf(e.key)>=0)return;
    e.preventDefault();
    q.push({kind:"key",root:r,el:t,init:{key:e.key,code:e.code,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,altKey:e.altKey,metaKey:e.metaKey,bubbles:true,cancelable:true}});
  }
}
document.addEventListener("click",on,true);document.addEventListener("keydown",on,true);
})();`;

/** Marks the page hydrated (the recorder stops) and clicks again what was clicked before. */
export function replayPageClicks(): void {
  const w = window as EarlyWindow;
  w.__fkHydrated = true;
  const early = w.__fkEarly ?? [];
  w.__fkEarly = early.filter((e) => e.root !== "page");
  for (const e of early) {
    if (e.root === "page" && e.el.isConnected && e.el instanceof HTMLElement) e.el.click();
  }
}
