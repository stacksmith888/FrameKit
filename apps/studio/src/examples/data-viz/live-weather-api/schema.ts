import { zColor } from "@remotion/zod-types";
import { z } from "zod";

/** The part of Open-Meteo's /v1/forecast response this example reads (daily values). */
export const openMeteoSchema = z.object({
  daily_units: z.object({ temperature_2m_max: z.string() }),
  daily: z
    .object({
      time: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).min(2),
      temperature_2m_max: z.array(z.number().nullable()),
      temperature_2m_min: z.array(z.number().nullable()),
      weather_code: z.array(z.number().int().nullable()),
      precipitation_probability_max: z.array(z.number().nullable()),
    })
    .refine(
      (d) =>
        [
          d.temperature_2m_max,
          d.temperature_2m_min,
          d.weather_code,
          d.precipitation_probability_max,
        ].every((a) => a.length === d.time.length),
      "every daily array has one value per day",
    ),
});

const daySchema = z.object({
  date: z.string(),
  max: z.number(),
  min: z.number(),
  code: z.number().int(),
  rain: z.number(),
});

export const forecastSchema = z.object({
  city: z.string(),
  unit: z.string(),
  days: z.array(daySchema).min(2),
  /** "live": fetched while rendering. "recorded": the saved response in fixture.json. */
  source: z.enum(["live", "recorded"]),
  recordedOn: z.string().optional(),
});

export type Forecast = z.infer<typeof forecastSchema>;

export const liveWeatherSchema = z.object({
  theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
  accent: zColor().optional(),
  city: z.string().min(1).max(24),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  /** "live" calls Open-Meteo while rendering; "fixture" uses the response saved in fixture.json. */
  dataSource: z.enum(["live", "fixture"]),
  /** Filled by calculateMetadata: the forecast, or null when the API couldn't be reached. */
  forecast: forecastSchema.nullable().optional(),
  error: z.string().optional(),
});

export type LiveWeatherProps = z.infer<typeof liveWeatherSchema>;

export const SECONDS = 12;

export function forecastUrl(p: Pick<LiveWeatherProps, "latitude" | "longitude">) {
  const q = new URLSearchParams({
    latitude: String(p.latitude),
    longitude: String(p.longitude),
    daily: "temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "7",
  });
  return `https://api.open-meteo.com/v1/forecast?${q}`;
}

/** Days with a value for everything; the API returns null for days it has no data for. */
export function forecastFrom(
  response: unknown,
  city: string,
  source: Forecast["source"],
  recordedOn?: string,
): Forecast {
  const r = openMeteoSchema.parse(response);
  const d = r.daily;
  const days = d.time.flatMap((date, i) => {
    const [max, min, code, rain] = [
      d.temperature_2m_max[i],
      d.temperature_2m_min[i],
      d.weather_code[i],
      d.precipitation_probability_max[i],
    ];
    return max == null || min == null || code == null
      ? []
      : [{ date, max, min, code, rain: rain ?? 0 }];
  });
  return forecastSchema.parse({
    city,
    unit: r.daily_units.temperature_2m_max,
    days,
    source,
    recordedOn,
  });
}

/** WMO weather interpretation codes (as Open-Meteo documents them), grouped for icons. */
export type Sky = "clear" | "partly" | "cloudy" | "fog" | "rain" | "snow" | "storm";

export function skyOf(code: number): { sky: Sky; label: string } {
  if (code === 0) return { sky: "clear", label: "Clear sky" };
  if (code === 1) return { sky: "partly", label: "Mainly clear" };
  if (code === 2) return { sky: "partly", label: "Partly cloudy" };
  if (code === 3) return { sky: "cloudy", label: "Overcast" };
  if (code === 45 || code === 48) return { sky: "fog", label: "Fog" };
  if (code >= 51 && code <= 57) return { sky: "rain", label: "Drizzle" };
  if (code >= 61 && code <= 67) return { sky: "rain", label: "Rain" };
  if (code >= 71 && code <= 77) return { sky: "snow", label: "Snow" };
  if (code >= 80 && code <= 82) return { sky: "rain", label: "Rain showers" };
  if (code === 85 || code === 86) return { sky: "snow", label: "Snow showers" };
  if (code >= 95) return { sky: "storm", label: "Thunderstorm" };
  return { sky: "cloudy", label: "Cloudy" };
}
