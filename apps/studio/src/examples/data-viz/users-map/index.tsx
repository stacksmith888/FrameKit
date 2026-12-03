// Users map: where a fictional app's users are, from props.json (city, lat/lng, users). Pins drop
// city by city, routes arc out from home, a counter adds up the users, and the top city is
// called out at the end. 1920×1080, 30 fps, 15 seconds.
import { AnimatedCounter, Enter, MapPins, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { SECONDS, topCity, totalUsers, usersMapSchema, type UsersMapProps } from "./schema";

const FPS = 30;
const fmt = (n: number) => n.toLocaleString("en-US");

/** When the pins drop, and when the top city is called out (seconds). */
const PINS = { delay: 0.6, duration: 7 };
const CALLOUT_AT = 9.5;

export function UsersMap(p: UsersMapProps) {
  const s = useSeconds();
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  const top = topCity(p);
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      <AbsoluteFill className="items-center justify-center pt-[80px]">
        <MapPins
          pins={p.cities.map((c) => ({
            label: c.name,
            lat: c.lat,
            lon: c.lng,
            detail: `${fmt(c.users)} users`,
          }))}
          routes={p.routesTo.map((to) => ({ from: 0, to }))}
          durationInFrames={s(PINS.duration)}
          delayInFrames={s(PINS.delay)}
          className="w-[1720px] text-[26px]"
        />
      </AbsoluteFill>

      <AbsoluteFill className="justify-between px-[96px] py-[72px]">
        <div className="flex items-start justify-between">
          <Enter effect="rise" durationInFrames={s(0.6)} className="flex flex-col gap-2">
            <p className="m-0 text-[28px] font-semibold tracking-[0.12em] text-fk-primary uppercase">
              {p.app}
            </p>
            <h1 className="m-0 text-[64px] leading-none font-semibold tracking-tight">{p.title}</h1>
          </Enter>
          <div className="flex items-center gap-3 rounded-full border border-fk-border bg-fk-surface px-6 py-2.5 text-[26px] font-medium text-fk-muted">
            <span className="h-3 w-3 rounded-full bg-fk-primary" aria-hidden="true" />
            {p.dataNote}
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div className="flex flex-col gap-1 rounded-[28px] border border-fk-border bg-fk-surface/90 px-[36px] py-[24px]">
            <span className="text-[26px] text-fk-muted">Users in {p.cities.length} cities</span>
            <AnimatedCounter
              from={0}
              to={totalUsers(p)}
              easing="easeInOutCubic"
              durationInFrames={s(PINS.duration)}
              delayInFrames={s(PINS.delay)}
              className="text-[64px] leading-none font-semibold"
            />
          </div>
          <Enter
            effect="slide-left"
            durationInFrames={s(0.6)}
            delayInFrames={s(CALLOUT_AT)}
            className="flex flex-col items-end gap-1 rounded-[28px] bg-fk-primary px-[36px] py-[24px] text-fk-primary-foreground"
          >
            <span className="text-[26px] opacity-90">Top city</span>
            <span className="text-[52px] leading-none font-semibold">
              {top.name} · {fmt(top.users)}
            </span>
          </Enter>
        </div>
      </AbsoluteFill>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<UsersMapProps> = ({ props }) => ({
  durationInFrames: SECONDS * FPS,
  props: usersMapSchema.parse(props),
});

export const example: ExampleModule<UsersMapProps> = {
  component: UsersMap,
  schema: usersMapSchema,
  props: props as UsersMapProps,
  calculateMetadata,
};
