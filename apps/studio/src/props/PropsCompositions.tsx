// One composition per component in the "Props" folder of Remotion Studio. Each takes the
// component's schema (plus theme and timing), so Studio's props panel edits the same props as
// the docs playground.
import * as R from "@framekit/kit/remotion";
import {
  COMPONENT_PROPS,
  timingSchema,
  type ComponentName,
  type PropsSpec,
} from "@framekit/kit/schemas";
import { AbsoluteFill, Composition, Folder, staticFile, useVideoConfig } from "remotion";
import { z } from "zod";
import { remotionKit } from "../compositions/DemoComposition";
import { DEMO_STAGE, frameTiming } from "../demos/types";
import { asset } from "../templates/shared/Stage";
import { componentDuration, renderProps } from "./presentation";

const themeField = z.enum(R.presetNames as [R.ThemePresetName, ...R.ThemePresetName[]]);

/** The schema a Props composition takes: the component's props plus theme and timing. */
export function propsCompositionSchema(spec: PropsSpec) {
  return spec.schema.extend({ theme: themeField, ...timingSchema.shape });
}

type CompositionProps = Record<string, unknown> & {
  theme: R.ThemePresetName;
  duration: number;
  delay: number;
};

/** Site paths such as /templates/x.svg are files in the studio's public/ folder. */
const studioAsset = (src: string) =>
  src.startsWith("/") && !src.startsWith("//") ? staticFile(src.slice(1)) : asset(src);

function makePropsComposition(name: ComponentName) {
  function PropsComposition({ theme, duration, delay, ...values }: CompositionProps) {
    const { fps } = useVideoConfig();
    return (
      <AbsoluteFill>
        <R.ThemeProvider theme={theme} className="flex h-full w-full items-center justify-center">
          {renderProps({
            name,
            spec: COMPONENT_PROPS[name] as unknown as PropsSpec,
            K: remotionKit,
            t: frameTiming(fps),
            values,
            timing: { duration, delay },
            asset: studioAsset,
          })}
        </R.ThemeProvider>
      </AbsoluteFill>
    );
  }
  PropsComposition.displayName = `${name}Props`;
  return PropsComposition;
}

const ENTRIES = (Object.keys(COMPONENT_PROPS) as ComponentName[]).map((name) => {
  const spec = COMPONENT_PROPS[name] as unknown as PropsSpec;
  return {
    name,
    schema: propsCompositionSchema(spec),
    component: makePropsComposition(name),
    defaultProps: { ...(spec.defaults as Record<string, unknown>), theme: "dark", ...spec.timing },
  };
});

export function PropsCompositions() {
  return (
    <Folder name="Props">
      {ENTRIES.map(({ name, schema, component, defaultProps }) => (
        <Composition
          key={name}
          id={`${name}-Props`}
          component={component as never}
          schema={schema}
          defaultProps={defaultProps as never}
          durationInFrames={componentDuration({ duration: 2, delay: 0 })}
          calculateMetadata={({ props }) => {
            // Remotion only warns about props that fail the schema; fail loudly instead.
            const res = schema.safeParse(props);
            if (!res.success) {
              throw new Error(`Invalid ${name} props:\n${z.prettifyError(res.error)}`);
            }
            const p = res.data as CompositionProps;
            return { durationInFrames: componentDuration(p, DEMO_STAGE.fps) };
          }}
          {...DEMO_STAGE}
        />
      ))}
    </Folder>
  );
}
