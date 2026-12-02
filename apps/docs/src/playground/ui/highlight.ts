"use client";

// Client-side syntax highlighting for the code panel: Shiki's core with the JavaScript regex
// engine (no WebAssembly) and only the three grammars the panel uses, loaded on first use.
import type { HighlighterCore } from "@shikijs/core";
import { useEffect, useMemo, useState } from "react";
import type { CodeLang } from "../codegen";

export const CODE_THEME = "github-dark-default";

let loading: Promise<HighlighterCore> | null = null;

function loadHighlighter(): Promise<HighlighterCore> {
  loading ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import("@shikijs/core"),
      import("@shikijs/engine-javascript"),
    ]);
    return createHighlighterCore({
      themes: [import("@shikijs/themes/github-dark-default")],
      langs: [
        import("@shikijs/langs/tsx"),
        import("@shikijs/langs/json"),
        import("@shikijs/langs/bash"),
      ],
      engine: createJavaScriptRegexEngine(),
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
    loadHighlighter().then(
      (h) => live && setHighlighter(h),
      () => undefined, // plain text is a fine fallback
    );
    return () => {
      live = false;
    };
  }, []);
  return useMemo(
    () => (highlighter ? highlighter.codeToHtml(code, { lang, theme: CODE_THEME }) : null),
    [highlighter, code, lang],
  );
}
