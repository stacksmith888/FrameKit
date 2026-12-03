import { getWaveformPortion, useAudioData, type MediaUtilsAudioData } from "@remotion/media-utils";
import { useMemo } from "react";
import { useVideoConfig } from "remotion";
import { audioLengthMs } from "../core/audioWaveform.js";
import { AudioWaveformView, type AudioWaveformViewProps } from "../views/AudioWaveformView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

/** Samples per second computed from an audio file. */
export const AUDIO_SAMPLES_PER_SECOND = 40;

/**
 * Loudness samples (0..1, normalized to the loudest moment) of decoded audio, at
 * `samplesPerSecond`. Uses `getWaveformPortion` from `@remotion/media-utils`.
 */
export function samplesFromAudioData(
  audioData: MediaUtilsAudioData,
  samplesPerSecond = AUDIO_SAMPLES_PER_SECOND,
): number[] {
  const count = Math.max(2, Math.round(audioData.durationInSeconds * samplesPerSecond));
  return getWaveformPortion({
    audioData,
    startTimeInSeconds: 0,
    durationInSeconds: audioData.durationInSeconds,
    numberOfSamples: count,
  }).map((b) => b.amplitude);
}

export type RemotionAudioWaveformProps = Omit<AudioWaveformViewProps, "samples"> &
  RemotionTimingProps & {
    /** Loudness samples, as on the web. Leave out when you pass `src`. */
    samples?: number[];
    /**
     * An audio file (`staticFile()` or a URL with CORS) to compute the samples from, with
     * `useAudioData` from `@remotion/media-utils`. It plays no sound: add `<Audio>` yourself.
     */
    src?: string;
  };

/** Waveform of an audio file; rendered once the file is decoded. */
function FromFile({ src, ...rest }: Omit<RemotionAudioWaveformProps, "samples"> & { src: string }) {
  const audioData = useAudioData(src);
  const samples = useMemo(() => (audioData ? samplesFromAudioData(audioData) : null), [audioData]);
  if (!samples) return null;
  return <FromSamples {...rest} samples={samples} samplesPerSecond={AUDIO_SAMPLES_PER_SECOND} />;
}

function FromSamples({
  durationInFrames,
  delayInFrames,
  ...props
}: Omit<RemotionAudioWaveformProps, "src"> & { samples: number[] }) {
  const { fps } = useVideoConfig();
  const lengthMs = props.lengthMs ?? audioLengthMs(props.samples, props.samplesPerSecond);
  const progress = useRemotionProgress({
    durationInFrames: durationInFrames ?? Math.max(1, Math.round((lengthMs / 1000) * fps)),
    delayInFrames,
  });
  return <AudioWaveformView progress={progress} {...props} lengthMs={lengthMs} />;
}

/**
 * AudioWaveform for Remotion. Bars that follow the loudness of an audio track: pass `src` to
 * compute them from a file, or precomputed `samples`. By default it runs for the length of the
 * audio, in step with an `<Audio>` that starts at the same frame.
 *
 * @example
 * <AudioWaveform src={staticFile("episode.mp3")} />
 */
export function AudioWaveform({ src, samples, ...props }: RemotionAudioWaveformProps) {
  if (src) return <FromFile {...props} src={src} />;
  return <FromSamples {...props} samples={samples ?? []} />;
}
