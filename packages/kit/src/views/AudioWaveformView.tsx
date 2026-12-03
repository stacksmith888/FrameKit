import type { Ref } from "react";
import { audioWaveformState, type AudioWaveformProps } from "../core/audioWaveform.js";
import { cx } from "../core/cx.js";

export type AudioWaveformViewProps = AudioWaveformProps & {
  /** Accessible description. Default: "Audio waveform, N seconds". */
  ariaLabel?: string;
  /** Width, any CSS length. Default `"100%"`. */
  width?: string;
  /** Height, any CSS length. Default `"4em"`. */
  height?: string;
  /** Gap between bars as a fraction of a bar slot. Default `0.35`. */
  gap?: number;
  /** Extra classes for the root element. */
  className?: string;
};

/**
 * Draws one frame of AudioWaveform: rounded bars following the audio's loudness, live around
 * the current moment or as the whole track with a playhead.
 */
export function AudioWaveformView({
  progress,
  ref,
  ariaLabel,
  width = "100%",
  height = "4em",
  gap = 0.35,
  className,
  ...p
}: AudioWaveformViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = audioWaveformState(progress, p);
  const mirror = (p.shape ?? "mirror") === "mirror";
  const slot = 100 / s.bars.length;
  const barWidth = slot * (1 - Math.min(0.9, Math.max(0, gap)));
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-audio-waveform relative", className)}
      style={{ width, height, opacity: s.opacity }}
    >
      {s.bars.map((b, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${i * slot + (slot - barWidth) / 2}%`,
            width: `${barWidth}%`,
            height: `${b.height * 100}%`,
            top: mirror ? `${(1 - b.height) * 50}%` : undefined,
            bottom: mirror ? undefined : 0,
            background: b.played ? s.color : s.restColor,
          }}
        />
      ))}
      {s.playhead !== null && (
        <span
          className="absolute top-[-8%] bottom-[-8%] w-[0.12em] -translate-x-1/2 rounded-full bg-fk-foreground"
          style={{ left: `${s.playhead * 100}%` }}
        />
      )}
    </div>
  );
}
