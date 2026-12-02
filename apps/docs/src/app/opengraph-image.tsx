import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "FrameKit: animated React components for web and video";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: "React + Remotion",
    title: "Animated components for your site and your videos",
    text: "Charts, counters, text and mockups that run live in React and render to MP4.",
  });
}
