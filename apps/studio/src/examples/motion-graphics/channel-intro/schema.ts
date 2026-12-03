import { zColor } from "@remotion/zod-types";
import { z } from "zod";

export const channelIntroSchema = z.object({
  /** A FrameKit theme preset: colors, radius and fonts for every component. */
  theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
  /** Brand color; replaces the theme's primary color. */
  accent: zColor().optional(),
  /** The kinetic opener. New line: line break. */
  headline: z.string().min(1).max(60),
  /** Words of the headline drawn in the brand color. */
  emphasis: z.array(z.string().min(1)).max(6),
  channelName: z.string().min(1).max(24),
  tagline: z.string().max(60),
});

export type ChannelIntroProps = z.infer<typeof channelIntroSchema>;
