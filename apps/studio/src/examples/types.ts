import type { ComponentType } from "react";
import type { CalculateMetadataFunction } from "remotion";
import type { z } from "zod";

/**
 * What each example's index.tsx exports as `example`, so the studio, the docs Player and the
 * scripts can register and render any example the same way. Only this object is FrameKit
 * plumbing: the rest of an example is plain Remotion code you can copy into your own project.
 */
export type ExampleModule<P extends Record<string, unknown> = Record<string, unknown>> = {
  component: ComponentType<P>;
  /** Validates props.json (and any edited props) before rendering. */
  schema: z.ZodType<P>;
  /** The sample props (props.json). */
  props: P;
  /** Works out the length from the props (and may load data, e.g. a CSV or an API). */
  calculateMetadata: CalculateMetadataFunction<P>;
  /**
   * Compositions the example makes its own assets from, e.g. the screen recording it plays:
   * registered in the studio next to it as <example-id>-<name>, rendered once and committed.
   */
  sources?: ReadonlyArray<{
    name: string;
    component: ComponentType;
    width: number;
    height: number;
    seconds: number;
  }>;
};
