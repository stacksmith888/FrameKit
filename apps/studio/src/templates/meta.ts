// Template metadata (info, docs copy, schema and sample props) without any Remotion or React
// imports, so server code (the docs site's template pages, sitemap, registry) can read titles,
// copy, schemas and sample props.
import type { z } from "zod";
import {
  productLaunchInfo,
  statsRecapInfo,
  changelogInfo,
  testimonialReelInfo,
  yearInReviewInfo,
  milestoneCelebrationInfo,
  audiogramInfo,
  speakerAnnouncementInfo,
  type TemplateInfo,
} from "./info";
import {
  changelogCopy,
  productLaunchCopy,
  statsRecapCopy,
  testimonialReelCopy,
  yearInReviewCopy,
  milestoneCelebrationCopy,
  audiogramCopy,
  speakerAnnouncementCopy,
  type TemplateCopy,
} from "./copy";
import { changelogSample, changelogSchema } from "./changelog/schema";
import { productLaunchSample, productLaunchSchema } from "./product-launch/schema";
import { statsRecapSample, statsRecapSchema } from "./stats-recap/schema";
import { testimonialReelSample, testimonialReelSchema } from "./testimonial-reel/schema";
import { yearInReviewSample, yearInReviewSchema } from "./year-in-review/schema";
import {
  milestoneCelebrationSample,
  milestoneCelebrationSchema,
} from "./milestone-celebration/schema";

import { audiogramSample, audiogramSchema } from "./audiogram/schema";

import {
  speakerAnnouncementSample,
  speakerAnnouncementSchema,
} from "./speaker-announcement/schema";

export type TemplateMeta<S extends z.ZodType = z.ZodType> = TemplateInfo &
  TemplateCopy & {
    schema: S;
    sample: z.infer<S>;
  };

function meta<S extends z.ZodType>(m: TemplateMeta<S>): TemplateMeta<S> {
  return m;
}

export const productLaunchMeta = meta({
  ...productLaunchInfo,
  ...productLaunchCopy,
  schema: productLaunchSchema,
  sample: productLaunchSample,
});

export const statsRecapMeta = meta({
  ...statsRecapInfo,
  ...statsRecapCopy,
  schema: statsRecapSchema,
  sample: statsRecapSample,
});

export const changelogMeta = meta({
  ...changelogInfo,
  ...changelogCopy,
  schema: changelogSchema,
  sample: changelogSample,
});

export const testimonialReelMeta = meta({
  ...testimonialReelInfo,
  ...testimonialReelCopy,
  schema: testimonialReelSchema,
  sample: testimonialReelSample,
});

export const yearInReviewMeta = meta({
  ...yearInReviewInfo,
  ...yearInReviewCopy,
  schema: yearInReviewSchema,
  sample: yearInReviewSample,
});

export const milestoneCelebrationMeta = meta({
  ...milestoneCelebrationInfo,
  ...milestoneCelebrationCopy,
  schema: milestoneCelebrationSchema,
  sample: milestoneCelebrationSample,
});

export const audiogramMeta = meta({
  ...audiogramInfo,
  ...audiogramCopy,
  schema: audiogramSchema,
  sample: audiogramSample,
});

export const speakerAnnouncementMeta = meta({
  ...speakerAnnouncementInfo,
  ...speakerAnnouncementCopy,
  schema: speakerAnnouncementSchema,
  sample: speakerAnnouncementSample,
});

export const TEMPLATE_META = [
  productLaunchMeta,
  statsRecapMeta,
  changelogMeta,
  testimonialReelMeta,
  yearInReviewMeta,
  milestoneCelebrationMeta,
  audiogramMeta,
  speakerAnnouncementMeta,
] as const satisfies readonly TemplateMeta[];

export { FORMAT_SIZES, TEMPLATE_INFO, type TemplateInfo } from "./info";
export type { TemplateCopy } from "./copy";
