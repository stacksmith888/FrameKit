import { Folder } from "remotion";
import { changelog } from "./changelog/Changelog";
import { productLaunch } from "./product-launch/ProductLaunch";
import { statsRecap } from "./stats-recap/StatsRecap";
import { testimonialReel } from "./testimonial-reel/TestimonialReel";
import { TemplateFolder } from "./TemplateFolder";
import { yearInReview } from "./year-in-review/YearInReview";

export { changelog, productLaunch, statsRecap, testimonialReel, yearInReview };

/** Every template, in display order (same order as TEMPLATE_META in ./meta). */
export const TEMPLATES = [
  productLaunch,
  statsRecap,
  changelog,
  testimonialReel,
  yearInReview,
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
    </Folder>
  );
}
