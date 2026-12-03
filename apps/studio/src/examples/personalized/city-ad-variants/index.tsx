// City ad variants: "Now delivering in <city>" for a fictional grocery delivery service, one
// square ad per city in cities.json: a map pin on the city, the local headline and the
// (fictional) delivery fee. props.json holds the first city; the batch script renders all ten
// (pnpm examples:batch city-ad-variants). 1080×1080, 30 fps, 10 seconds.
import { boundsAround } from "@framekit/kit/core";
import { Enter, KineticHeadline, MapPins, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { cityAdSchema, SECONDS, type CityAdProps } from "./schema";

const FPS = 30;

export function CityAd(p: CityAdProps) {
  const s = useSeconds();
  const c = p.city;
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      <AbsoluteFill className="items-center pt-[40px]">
        <MapPins
          pins={[{ label: c.city, lat: c.lat, lon: c.lng, detail: c.country }]}
          region={boundsAround({ lon: c.lng, lat: c.lat })}
          durationInFrames={s(1.4)}
          delayInFrames={s(0.3)}
          className="w-[1000px] text-[34px]"
        />
      </AbsoluteFill>
      <AbsoluteFill
        className="justify-end gap-[28px] px-[80px] pb-[80px]"
        style={{ background: "linear-gradient(to top, var(--fk-background) 48%, transparent 72%)" }}
      >
        <KineticHeadline
          text={`Now delivering in ${c.city}`}
          emphasis={[c.city]}
          emphasisColor="primary"
          effect="slide"
          durationInFrames={s(1)}
          delayInFrames={s(1.2)}
          className="text-[92px] leading-[1.02] font-black tracking-tight"
        />
        <Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(2.6)}>
          <p className="m-0 text-[48px] leading-tight font-semibold text-fk-muted">{c.headline}</p>
        </Enter>
        <Enter
          effect="rise"
          durationInFrames={s(0.6)}
          delayInFrames={s(4)}
          className="flex items-center gap-[24px]"
        >
          <span className="rounded-full bg-fk-primary px-[36px] py-[16px] text-[42px] font-bold whitespace-nowrap text-fk-primary-foreground">
            Delivery {c.deliveryFee}
          </span>
          <span className="flex flex-col text-[32px] leading-tight">
            <span className="font-bold">{p.brand.name}</span>
            <span className="text-fk-muted">{p.brand.url}</span>
          </span>
        </Enter>
        <p className="m-0 text-[24px] text-fk-muted">
          {p.brand.tagline} · {p.note}
        </p>
      </AbsoluteFill>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<CityAdProps> = ({ props }) => ({
  durationInFrames: SECONDS * FPS,
  props: cityAdSchema.parse(props),
});

export const example: ExampleModule<CityAdProps> = {
  component: CityAd,
  schema: cityAdSchema,
  props: props as CityAdProps,
  calculateMetadata,
};
