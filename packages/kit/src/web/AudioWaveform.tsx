"use client";

import { audioLengthMs } from "../core/audioWaveform.js";
import { AudioWaveformView, type AudioWaveformViewProps } from "../views/AudioWaveformView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebAudioWaveformProps = AudioWaveformViewProps & WebTimingProps;

/**
 * AudioWaveform for the web. Bars that follow the loudness of an audio track, from a
 * precomputed `samples` array (see the docs for computing it from a file). It plays no sound:
 * start your `<audio>` together with it. `durationMs` defaults to the audio's length.
 *
 * @example
 * <AudioWaveform samples={samples} samplesPerSecond={30} />
 */
export function AudioWaveform({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebAudioWaveformProps) {
  const lengthMs = props.lengthMs ?? audioLengthMs(props.samples ?? [], props.samplesPerSecond);
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    lengthMs,
  );
  return <AudioWaveformView ref={ref} progress={progress} {...props} lengthMs={lengthMs} />;
}
