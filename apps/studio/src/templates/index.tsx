import type { ThemePresetName } from "@framekit/kit/remotion";
import { Composition, Folder } from "remotion";
import { changelog } from "./changelog/Changelog";
import { productLaunch } from "./product-launch/ProductLaunch";
import { statsRecap } from "./stats-recap/StatsRecap";
import { testimonialReel } from "./testimonial-reel/TestimonialReel";
import { TEMPLATE_FPS } from "./shared/format";
import type { Template } from "./shared/template";

export { changelog, productLaunch, statsRecap, testimonialReel };

/** Every template, in display order (same order as TEMPLATE_META in ./meta). */
export const TEMPLATES = [productLaunch, statsRecap, changelog, testimonialReel] as const;
export { FORMATS, TEMPLATE_FPS, type FormatName } from "./shared/format";
export type { Template } from "./shared/template";

/** Registers one template's three compositions (vertical, square, landscape). */
function TemplateFolder<P extends { theme: ThemePresetName } & Record<string, unknown>>({
  template,
}: {
  template: Template<P>;
}) {
  return (
    <Folder name={template.id}>
      {template.compositions.map((c) => (
        <Composition
          key={c.id}
          id={c.id}
          component={template.component}
          schema={template.schema}
          defaultProps={template.sample}
          // Remotion only warns when props do not match the schema; fail early and clearly instead.
          calculateMetadata={({ props }) => ({
            durationInFrames: template.duration(template.validate(props)),
          })}
          durationInFrames={template.duration(template.sample)}
          fps={TEMPLATE_FPS}
          width={c.width}
          height={c.height}
        />
      ))}
    </Folder>
  );
}

/** All templates, in the order shown in Studio and on the docs site. */
export function TemplateCompositions() {
  return (
    <Folder name="Templates">
      <TemplateFolder template={productLaunch} />
      <TemplateFolder template={statsRecap} />
      <TemplateFolder template={changelog} />
      <TemplateFolder template={testimonialReel} />
    </Folder>
  );
}
