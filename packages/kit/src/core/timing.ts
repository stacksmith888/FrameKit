/**
 * Progress of an animation in a video, from the current frame.
 * Reaches exactly 1 on the last frame of the animation (`delay + duration - 1`), so a rendered
 * video always ends on the final state. Not clamped: core state functions clamp.
 */
export function frameProgress(frame: number, durationInFrames: number, delayInFrames = 0): number {
  const local = frame - delayInFrames;
  if (durationInFrames <= 1) return local >= 0 ? 1 : 0;
  return local / (durationInFrames - 1);
}

/** Converts seconds to a whole number of frames at the given fps. */
export function secondsToFrames(seconds: number, fps: number): number {
  return Math.round(seconds * fps);
}

/** Converts milliseconds to a whole number of frames at the given fps. */
export function msToFrames(ms: number, fps: number): number {
  return Math.round((ms / 1000) * fps);
}

/** Converts frames to milliseconds at the given fps. */
export function framesToMs(frames: number, fps: number): number {
  return (frames / fps) * 1000;
}
