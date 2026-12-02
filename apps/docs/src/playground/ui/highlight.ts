"use client";

// Client-side syntax highlighting for the code panel: Shiki's core with precompiled grammars and
// the raw JavaScript engine (no WebAssembly, no regex translation at run time, so the first
// highlight is cheap), only the three grammars the panel uses. Loaded once the code is about to
// be read (see useHighlighted), so a phone, where the panel starts below the first screen,
// doesn't spend its first seconds compiling grammars.
import type { HighlighterCore } from "@shikijs/core";
import { useEffect, useMemo, useState, type RefObject } from "react";
import type { CodeLang } from "../codegen";
import { onIdle } from "./idle";

export const CODE_THEME = "github-dark-default";

let loading: Promise<HighlighterCore> | null = null;

function loadHighlighter(): Promise<HighlighterCore> {
  loading ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRawEngine }] = await Promise.all([
      import("@shikijs/core"),
      import("@shikijs/engine-javascript"),
    ]);
    return createHighlighterCore({
      themes: [import("@shikijs/themes/github-dark-default")],
      langs: [
        import("@shikijs/langs-precompiled/tsx"),
        import("@shikijs/langs-precompiled/json"),
        import("@shikijs/langs-precompiled/bash"),
      ],
      engine: createJavaScriptRawEngine(),
    });
  })().catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
}

/** How much of the code area must be on screen before highlighting starts. */
const VISIBLE_PX = 48;

/**
 * Highlighted HTML for `code`, or null until the highlighter has loaded (show plain text
 * meanwhile, in the same layout). The highlighter loads, when the browser is idle, once at least
 * VISIBLE_PX of `area` is on screen, or the visitor focuses or touches it. Once loaded,
 * highlighting is synchronous, so edits never flash unstyled code.
 */
export function useHighlighted(
  code: string,
  lang: CodeLang,
  area: RefObject<HTMLElement | null>,
): string | null {
  const [highlighter, setHighlighter] = useState<HighlighterCore | null>(null);
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    let live = true;
    let cancelIdle = () => {};
    const start = () => {
      stop();
      cancelIdle = onIdle(() =>
        loadHighlighter().then(
          (h) => live && setHighlighter(h),
          () => undefined, // plain text is a fine fallback
        ),
      );
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) start();
      },
      { rootMargin: `0px 0px -${VISIBLE_PX}px 0px` },
    );
    observer.observe(el);
    el.addEventListener("focusin", start);
    el.addEventListener("pointerdown", start);
    function stop() {
      observer.disconnect();
      el!.removeEventListener("focusin", start);
      el!.removeEventListener("pointerdown", start);
    }
    return () => {
      live = false;
      stop();
      cancelIdle();
    };
  }, [area]);
  return useMemo(
    () => (highlighter ? highlighter.codeToHtml(code, { lang, theme: CODE_THEME }) : null),
    [highlighter, code, lang],
  );
}
