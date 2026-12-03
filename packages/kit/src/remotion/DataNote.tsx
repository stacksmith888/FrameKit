import { useVideoConfig } from "remotion";
import { DataNoteView, type DataNoteViewProps } from "../views/DataNoteView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionDataNoteProps = DataNoteViewProps & RemotionTimingProps;

/**
 * DataNote for Remotion. A small pill that says where numbers come from, or that they are sample
 * data. It fades in over `durationInFrames` (default: 0.6 s, not the rest of the composition)
 * and then stays.
 *
 * @example
 * <DataNote text="Sample data" className="absolute top-[72px] right-[96px] text-[26px]" />
 */
export function DataNote({ durationInFrames, delayInFrames, ...props }: RemotionDataNoteProps) {
  const { fps } = useVideoConfig();
  const progress = useRemotionProgress({
    durationInFrames: durationInFrames ?? Math.max(1, Math.round(0.6 * fps)),
    delayInFrames,
  });
  return <DataNoteView progress={progress} {...props} />;
}
