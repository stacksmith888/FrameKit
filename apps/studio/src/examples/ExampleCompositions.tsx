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
 * (and any data an example loads) comes from the example's calculateMetadata. An example's
 * `sources` (compositions its assets are rendered from) sit next to it.
 */
export function ExampleCompositions() {
  return (
    <Folder name="Examples">
      {EXAMPLE_CATEGORIES.map((category) => (
        <Folder key={category.id} name={category.id}>
          {EXAMPLES.filter((e) => e.category === category.id).flatMap((e) => {
            const m = EXAMPLE_MODULES[e.id];
            if (!m) throw new Error(`examples: no module for ${e.id}`);
            const sources = (m.sources ?? []).map((src) => (
              <Composition
                key={src.name}
                id={`${e.id}-${src.name}`}
                component={src.component}
                durationInFrames={Math.round(src.seconds * EXAMPLE_FPS)}
                fps={EXAMPLE_FPS}
                width={src.width}
                height={src.height}
              />
            ));
            return [
              ...e.sizes.map((size) => (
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
              )),
              ...sources,
            ];
          })}
        </Folder>
      ))}
    </Folder>
  );
}
