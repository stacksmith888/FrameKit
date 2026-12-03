import { Folder } from "remotion";
import { speakerAnnouncement } from "./speaker-announcement/SpeakerAnnouncement";
import { audiogram } from "./audiogram/Audiogram";
import { changelog } from "./changelog/Changelog";
import { milestoneCelebration } from "./milestone-celebration/MilestoneCelebration";
import { productLaunch } from "./product-launch/ProductLaunch";
import { statsRecap } from "./stats-recap/StatsRecap";
import { testimonialReel } from "./testimonial-reel/TestimonialReel";
import { TemplateFolder } from "./TemplateFolder";
import { yearInReview } from "./year-in-review/YearInReview";

export {
  speakerAnnouncement,
  audiogram,
  changelog,
  milestoneCelebration,
  productLaunch,
  statsRecap,
  testimonialReel,
  yearInReview,
};

/** Every template, in display order (same order as TEMPLATE_META in ./meta). */
export const TEMPLATES = [
  productLaunch,
  statsRecap,
  changelog,
  testimonialReel,
  yearInReview,
  milestoneCelebration,
  audiogram,
  speakerAnnouncement,
] as const;
export { FORMATS, TEMPLATE_FPS, type FormatName } from "./shared/format";
export type { Template } from "./shared/template";

/** All templates, in the order shown in Studio and on the docs site. */
export function TemplateCompositions() {
  return (
    <Folder name="Templates">
      <TemplateFolder template={productLaunch} />
      <TemplateFolder template={statsRecap} />
      <TemplateFolder template={changelog} />
      <TemplateFolder template={testimonialReel} />
      <TemplateFolder template={yearInReview} />
      <TemplateFolder template={milestoneCelebration} />
      <TemplateFolder template={audiogram} />
      <TemplateFolder template={speakerAnnouncement} />
    </Folder>
  );
}
