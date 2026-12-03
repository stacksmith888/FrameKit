import { ThemeProvider, type ThemePresetName } from "@framekit/kit/remotion";
import { presets } from "@framekit/kit/theme";
import type { ReactNode } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Resolves an image prop: URLs, absolute paths and data URIs pass through; anything else is
 * a file in the studio's public/ folder (e.g. "templates/dashboard.svg").
 */
export function asset(src: string): string;
export function asset(src: string | undefined): string | undefined;
export function asset(src: string | undefined) {
  if (!src) return src;
  // URLs (including blob: URLs of local files picked in the docs playground) pass through.
  return /^(https?:|data:|blob:|\/)/.test(src) ? src : staticFile(src);
}

/**
 * Full-frame themed stage with a slowly drifting glow. The drift is a pure function of the
 * frame, so renders are deterministic.
 */
export function Stage({
  theme,
  accent,
  children,
}: {
  theme: ThemePresetName;
  /** A brand color replacing the theme's primary color. */
  accent?: string;
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const preset = presets[theme];
  const resolved = accent ? { ...preset, colors: { ...preset.colors, primary: accent } } : theme;
  const { durationInFrames } = useVideoConfig();
  const t = frame / Math.max(1, durationInFrames - 1);
  return (
    <AbsoluteFill>
      <ThemeProvider theme={resolved} className="relative h-full w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: [
              `radial-gradient(60% 45% at ${20 + t * 30}% ${15 + t * 10}%, color-mix(in srgb, var(--fk-primary) 22%, transparent), transparent 70%)`,
              `radial-gradient(50% 40% at ${85 - t * 25}% ${90 - t * 15}%, color-mix(in srgb, var(--fk-accent) 16%, transparent), transparent 70%)`,
            ].join(", "),
          }}
        />
        {children}
      </ThemeProvider>
    </AbsoluteFill>
  );
}

/** Centers content in the safe area. */
export function Center({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex min-h-0 flex-1 flex-col items-center justify-center ${className ?? ""}`}>
      {children}
    </div>
  );
}
