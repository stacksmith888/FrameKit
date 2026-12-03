import type { ComponentType } from "react";
import { Composition, Folder, type CalculateMetadataFunction } from "remotion";
import type { z } from "zod";
import { compositionId, EXAMPLE_CATEGORIES, EXAMPLE_FPS, EXAMPLE_SIZES, EXAMPLES } from "./catalog";
import { EXAMPLE_MODULES } from "./index";

/** Composition, typed for any example: each module's own types are checked in its index.tsx. */
const ExampleComposition = Composition as unknown as ComponentType<{
  id: string;
  component: ComponentType<Record<string, unknown>>;
  schema: z.ZodType;
  defaultProps: Record<string, unknown>;
  calculateMetadata: CalculateMetadataFunction<Record<string, unknown>>;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
}>;

/**
 * Registers every example in Remotion Studio: Examples / <category> / <id>-<size>. The length
 * (and any data an example loads) comes from the example's calculateMetadata.
 */
export function ExampleCompositions() {
  return (
    <Folder name="Examples">
      {EXAMPLE_CATEGORIES.map((category) => (
        <Folder key={category.id} name={category.id}>
          {EXAMPLES.filter((e) => e.category === category.id).flatMap((e) => {
            const m = EXAMPLE_MODULES[e.id];
            if (!m) throw new Error(`examples: no module for ${e.id}`);
            return e.sizes.map((size) => (
              <ExampleComposition
                key={size}
                id={compositionId(e.id, size)}
                component={m.component}
                schema={m.schema}
                defaultProps={m.props}
                calculateMetadata={m.calculateMetadata}
                durationInFrames={Math.round(e.seconds * EXAMPLE_FPS)}
                fps={EXAMPLE_FPS}
                width={EXAMPLE_SIZES[size].width}
                height={EXAMPLE_SIZES[size].height}
              />
            ));
          })}
        </Folder>
      ))}
    </Folder>
  );
}
