import { presetNames, type ThemePresetName } from "@framekit/kit/remotion";
import type { ComponentType } from "react";
import { z } from "zod";
import { FORMATS, TEMPLATE_FPS, type FormatName } from "./format";
import { Stage } from "./Stage";
import { Scenes, scenesDuration, type Scene } from "./timeline";

/** Theme preset picker shared by every template schema. */
export const themeSchema = z
  .enum(presetNames as [ThemePresetName, ...ThemePresetName[]])
  .describe("Theme preset");

/** An image: a URL, an absolute path, or a file in the studio's public/ folder. */
export const imageSchema = z.string().min(1).describe("Image URL or public/ path");

export type TemplateDef<P extends { theme: ThemePresetName }> = {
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

export type Template<P extends { theme: ThemePresetName }> = TemplateDef<P> & {
  component: ComponentType<P>;
  /** Parses props with the schema; throws a readable error listing every problem. */
  validate: (props: unknown) => P;
  /** Length in frames at 30 fps for a set of props. */
  duration: (props: P) => number;
  /** Composition ids, one per format. */
  compositions: Array<{ id: string; format: FormatName; width: number; height: number }>;
};

/** Turns a template definition into a component plus the data Root needs to register it. */
export function defineTemplate<P extends { theme: ThemePresetName }>(
  def: TemplateDef<P>,
): Template<P> {
  function TemplateComposition(props: P) {
    return (
      <Stage theme={props.theme}>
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
