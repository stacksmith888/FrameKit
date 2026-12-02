"use client";

// Client-side syntax highlighting for the code panel: Shiki's core with precompiled grammars and
// the raw JavaScript engine (no WebAssembly, no regex translation at run time, so the first
// highlight is cheap), only the three grammars the panel uses, loaded once the page is idle.
import type { HighlighterCore } from "@shikijs/core";
import { useEffect, useMemo, useState } from "react";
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

/**
 * Highlighted HTML for `code`, or null until the highlighter has loaded (show plain text
 * meanwhile). Once loaded, highlighting is synchronous, so edits never flash unstyled code.
 */
export function useHighlighted(code: string, lang: CodeLang): string | null {
  const [highlighter, setHighlighter] = useState<HighlighterCore | null>(null);
  useEffect(() => {
    let live = true;
    const start = () =>
      loadHighlighter().then(
        (h) => live && setHighlighter(h),
        () => undefined, // plain text is a fine fallback
      );
    // After hydration and the first paints: plain text shows meanwhile, in the same layout.
    const cancel = onIdle(start);
    return () => {
      live = false;
      cancel();
    };
  }, []);
  return useMemo(
    () => (highlighter ? highlighter.codeToHtml(code, { lang, theme: CODE_THEME }) : null),
    [highlighter, code, lang],
  );
}
