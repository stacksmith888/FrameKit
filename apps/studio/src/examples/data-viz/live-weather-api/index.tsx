// Live weather: a 7-day forecast fetched from the Open-Meteo API (free, no key) while the video
// renders, for the city and coordinates in the props. calculateMetadata does the request, so
// the forecast is fixed before the first frame. Offline, the video shows an error card instead
// of failing; dataSource "fixture" uses the response recorded in fixture.json (CI and the docs
// gallery). Weather data by Open-Meteo.com, CC BY 4.0. 1080×1920, 30 fps, 12 seconds.
import { AnimatedCounter, Enter, StaggerList, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill } from "remotion";
import type { ExampleModule } from "../../types";
import fixture from "./fixture.json";
import props from "./props.json";
import {
  forecastFrom,
  forecastUrl,
  liveWeatherSchema,
  SECONDS,
  skyOf,
  type Forecast,
  type LiveWeatherProps,
} from "./schema";
import { WeatherIcon } from "./WeatherIcon";

const FPS = 30;
/** How long the request may take before the video is rendered with the error card. */
const TIMEOUT_MS = 10_000;

const weekday = (date: string, i: number) =>
  i === 0
    ? "Today"
    : new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "UTC",
      });
const longDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

function Today({ f }: { f: Forecast }) {
  const s = useSeconds();
  const today = f.days[0]!;
  const { sky, label } = skyOf(today.code);
  return (
    <Enter effect="rise" durationInFrames={s(0.8)} delayInFrames={s(0.4)}>
      <div className="flex items-center gap-[40px] rounded-[48px] border border-fk-border bg-fk-surface p-[48px]">
        <WeatherIcon sky={sky} className="h-[240px] w-[240px] shrink-0" />
        <div className="flex flex-col gap-3">
          <AnimatedCounter
            from={0}
            to={today.max}
            suffix="°"
            durationInFrames={s(1.4)}
            delayInFrames={s(0.7)}
            className="text-[180px] leading-none font-semibold tracking-tight"
          />
          <p className="m-0 text-[48px] font-medium">{label}</p>
          <p className="m-0 text-[38px] text-fk-muted">
            Low {Math.round(today.min)}° · Rain {Math.round(today.rain)}%
          </p>
        </div>
      </div>
    </Enter>
  );
}

function Week({ f }: { f: Forecast }) {
  const s = useSeconds();
  const days = f.days.slice(1);
  const lo = Math.min(...f.days.map((d) => d.min));
  const hi = Math.max(...f.days.map((d) => d.max));
  const at = (t: number) => `${((t - lo) / Math.max(1, hi - lo)) * 100}%`;
  return (
    <StaggerList
      as="ol"
      gap="18px"
      durationInFrames={s(2.2)}
      delayInFrames={s(2.2)}
      className="m-0 p-0 text-[44px]"
      items={days.map((d, i) => (
        <div
          key={d.date}
          className="grid w-full grid-cols-[150px_84px_80px_1fr_80px] items-center gap-[20px]"
        >
          <span className="font-medium">{weekday(d.date, i + 1)}</span>
          <WeatherIcon sky={skyOf(d.code).sky} className="h-[84px] w-[84px]" />
          <span className="text-right text-fk-muted tabular-nums">{Math.round(d.min)}°</span>
          <span className="relative h-[14px] rounded-full bg-fk-border">
            <span
              className="absolute inset-y-0 rounded-full"
              style={{
                left: at(d.min),
                right: `calc(100% - ${at(d.max)})`,
                background: "linear-gradient(90deg, #60a5fa, var(--fk-accent))",
              }}
            />
          </span>
          <span className="tabular-nums">{Math.round(d.max)}°</span>
        </div>
      ))}
    />
  );
}

function Unavailable({ error }: { error?: string }) {
  const s = useSeconds();
  return (
    <Enter effect="rise" durationInFrames={s(0.8)} delayInFrames={s(0.4)}>
      <div className="flex flex-col gap-[28px] rounded-[48px] border border-fk-border bg-fk-surface p-[56px]">
        <WeatherIcon sky="cloudy" className="h-[200px] w-[200px] opacity-60" />
        <p className="m-0 text-[64px] leading-tight font-semibold">Forecast unavailable</p>
        <p className="m-0 text-[38px] leading-snug text-fk-muted">
          {error ?? "The weather service couldn't be reached"} when this video was rendered. Render
          it again when you're online.
        </p>
      </div>
    </Enter>
  );
}

export function LiveWeather(p: LiveWeatherProps) {
  const s = useSeconds();
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, accent: p.accent ?? preset.colors.accent },
  };
  const f = p.forecast;
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      <AbsoluteFill
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(70% 40% at 80% 10%, color-mix(in srgb, var(--fk-accent) 22%, transparent), transparent 70%)",
        }}
      />
      {/* Safe area for Reels, Shorts and TikTok: clear of the top bar and the caption zone. */}
      <AbsoluteFill className="gap-[56px] px-[90px] pt-[250px] pb-[400px]">
        <Enter effect="rise" durationInFrames={s(0.6)} className="flex flex-col gap-3">
          <p className="m-0 text-[34px] font-semibold tracking-[0.12em] text-fk-accent uppercase">
            7-day forecast
          </p>
          <h1 className="m-0 text-[120px] leading-none font-semibold tracking-tight">
            {f?.city ?? p.city}
          </h1>
        </Enter>
        {f ? (
          <>
            <Today f={f} />
            <Week f={f} />
          </>
        ) : (
          <Unavailable error={p.error} />
        )}
        <p className="m-0 mt-auto text-[28px] leading-snug text-fk-muted">
          Weather data by Open-Meteo.com (CC BY 4.0)
          {f?.source === "recorded" && f.recordedOn
            ? ` · Recorded forecast from ${longDate(f.recordedOn)}`
            : ""}
        </p>
      </AbsoluteFill>
    </ThemeProvider>
  );
}

async function fetchForecast(p: LiveWeatherProps, abortSignal: AbortSignal) {
  const signal = AbortSignal.any([abortSignal, AbortSignal.timeout(TIMEOUT_MS)]);
  try {
    const res = await fetch(forecastUrl(p), { signal });
    if (!res.ok) return { forecast: null, error: `Open-Meteo answered HTTP ${res.status}` };
    return { forecast: forecastFrom(await res.json(), p.city, "live") };
  } catch (e) {
    // The studio cancelled (new props): let Remotion handle it. Anything else: the error card.
    if (abortSignal.aborted) throw e;
    const timedOut = e instanceof DOMException && e.name === "TimeoutError";
    return {
      forecast: null,
      error: timedOut ? "Open-Meteo didn't answer in time" : "Open-Meteo couldn't be reached",
    };
  }
}

export const calculateMetadata: CalculateMetadataFunction<LiveWeatherProps> = async ({
  props,
  abortSignal,
}) => {
  const p = liveWeatherSchema.parse(props);
  const result =
    p.dataSource === "fixture"
      ? { forecast: forecastFrom(fixture.response, fixture.city, "recorded", fixture.recordedOn) }
      : await fetchForecast(p, abortSignal);
  return { durationInFrames: SECONDS * FPS, props: { ...p, ...result } };
};

export const example: ExampleModule<LiveWeatherProps> = {
  component: LiveWeather,
  schema: liveWeatherSchema,
  props: props as LiveWeatherProps,
  calculateMetadata,
};
