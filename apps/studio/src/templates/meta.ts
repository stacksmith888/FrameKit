// Template metadata without any Remotion or React imports, so server code (the docs site's
// template pages, sitemap, registry) can read titles, schemas and sample props.
import type { z } from "zod";
import {
  productLaunchInfo,
  statsRecapInfo,
  changelogInfo,
  testimonialReelInfo,
  type TemplateInfo,
} from "./info";
import { changelogSample, changelogSchema } from "./changelog/schema";
import { productLaunchSample, productLaunchSchema } from "./product-launch/schema";
import { statsRecapSample, statsRecapSchema } from "./stats-recap/schema";
import { testimonialReelSample, testimonialReelSchema } from "./testimonial-reel/schema";

export type TemplateMeta<S extends z.ZodType = z.ZodType> = TemplateInfo & {
  schema: S;
  sample: z.infer<S>;
};

function meta<S extends z.ZodType>(m: TemplateMeta<S>): TemplateMeta<S> {
  return m;
}

export const productLaunchMeta = meta({
  ...productLaunchInfo,
  schema: productLaunchSchema,
  sample: productLaunchSample,
});

export const statsRecapMeta = meta({
  ...statsRecapInfo,
  schema: statsRecapSchema,
  sample: statsRecapSample,
});

export const changelogMeta = meta({
  ...changelogInfo,
  schema: changelogSchema,
  sample: changelogSample,
});

export const testimonialReelMeta = meta({
  ...testimonialReelInfo,
  schema: testimonialReelSchema,
  sample: testimonialReelSample,
});

export const TEMPLATE_META = [
  productLaunchMeta,
  statsRecapMeta,
  changelogMeta,
  testimonialReelMeta,
] as const satisfies readonly TemplateMeta[];

export { FORMAT_SIZES, TEMPLATE_INFO, type TemplateInfo } from "./info";
