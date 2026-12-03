import type { ThemePresetName } from "@framekit/kit/remotion";
import type { ComponentType } from "react";
import { z } from "zod";
import { FORMATS, TEMPLATE_FPS, type FormatName } from "./format";
import { Stage } from "./Stage";
import { Scenes, scenesDuration, type Scene } from "./timeline";

export { accentSchema, imageSchema, themeSchema } from "./schema";

type Themed = { theme: ThemePresetName; accent?: string };

export type TemplateDef<P extends Themed> = {
  /** Composition id prefix, e.g. "ProductLaunch" → ProductLaunch-Vertical, -Square, -Landscape. */
  id: string;
  title: string;
  description: string;
  /** Shorthand used by the npm render script, e.g. "launch" for `pnpm render:launch`. */
  script: string;
  schema: z.ZodType<P>;
  sample: P;
  /** The scenes for a set of props. Drives both rendering and the video length. */
  scenes: (props: P) => Scene[];
};

export type Template<P extends Themed> = TemplateDef<P> & {
  component: ComponentType<P>;
  /** Parses props with the schema; throws a readable error listing every problem. */
  validate: (props: unknown) => P;
  /**
   * Length in frames at 30 fps for a set of props. Rendered at another frame rate, the scenes
   * keep their length in seconds (see timeline.tsx).
   */
  duration: (props: P) => number;
  /** Composition ids, one per format. */
  compositions: Array<{ id: string; format: FormatName; width: number; height: number }>;
};

/** Turns a template definition into a component plus the data Root needs to register it. */
export function defineTemplate<P extends Themed>(def: TemplateDef<P>): Template<P> {
  function TemplateComposition(props: P) {
    return (
      <Stage theme={props.theme} accent={props.accent}>
        <Scenes scenes={def.scenes(props)} />
      </Stage>
    );
  }
  TemplateComposition.displayName = def.id;
  return {
    ...def,
    component: TemplateComposition,
    validate: (props) => {
      const res = def.schema.safeParse(props);
      if (!res.success) {
        throw new Error(`Invalid ${def.id} props:\n${z.prettifyError(res.error)}`);
      }
      return res.data;
    },
    duration: (props) => scenesDuration(def.scenes(props), TEMPLATE_FPS),
    compositions: (Object.keys(FORMATS) as FormatName[]).map((format) => ({
      id: `${def.id}-${format}`,
      format,
      ...FORMATS[format],
    })),
  };
}
