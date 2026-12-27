/**
 * Today's El Paso weather from the National Weather Service (api.weather.gov):
 * free, no key, run by the U.S. government. The forecast comes from the NWS
 * El Paso office's grid for downtown, and "right now" from the official
 * observing station at El Paso International Airport (KELP).
 *
 * Everything here runs on the server and is cached (forecast 30 min,
 * observation 10 min), so visitors never call the NWS themselves. If the NWS
 * is slow or down, getWeather() returns null and the site simply hides the
 * weather instead of showing an error.
 */

import { isDaylight } from './sun';

const NWS = process.env.NWS_API_BASE ?? 'https://api.weather.gov';
const POINT = '31.7619,-106.4850'; // downtown El Paso, same spot as lib/sun.ts
const STATION = 'KELP';
const HEADERS = {
  // The NWS asks every app to identify itself.
  'User-Agent': '(elpaso.fyi, hello@elpaso.fyi)',
  Accept: 'application/geo+json',
};

export const WEATHER_SOURCE = {
  name: 'National Weather Service',
  url: 'https://forecast.weather.gov/MapClick.php?lat=31.7619&lon=-106.485',
};

export type WeatherKind =
  | 'sun'
  | 'moon'
  | 'partly-day'
  | 'partly-night'
  | 'cloud'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'fog'
  | 'wind'
  /** An airport temperature with no description of the sky. */
  | 'thermo';

export type WeatherNow = {
  /** From the airport reading only; null when that reading is late or missing. */
  tempF: number | null;
  /** The airport's own description, or '' when it gave none. */
  text: string;
  kind: WeatherKind;
  /** ISO time of the airport reading, or null when the reading was missing. */
  observedAt: string | null;
};

export type WeatherDay = {
  /** "Today", "Tonight", "Wednesday" ... as the NWS names it. */
  name: string;
  /** YYYY-MM-DD in El Paso time. */
  date: string;
  high: number | null;
  low: number | null;
  text: string;
  kind: WeatherKind;
  rainChance: number | null;
  detail: string;
};

export type WeatherReport = {
  now: WeatherNow;
  days: WeatherDay[];
  /** When the NWS last updated the forecast (ISO). */
  updated: string;
  /** When this site fetched it from the NWS (ISO), so a page can tell an old copy from a fresh one. */
  fetchedAt?: string;
};

/** Pick an icon from the NWS's own short wording, e.g. "Mostly Sunny" or "Chance Showers And Thunderstorms". */
export function weatherKind(text: string, isDay: boolean): WeatherKind {
  const t = text.toLowerCase();
  if (/thunder|t-storm|tstorm/.test(t)) return 'storm';
  if (/snow|sleet|flurr|ice|wintry|freezing/.test(t)) return 'snow';
  if (/rain|shower|drizzle/.test(t)) return 'rain';
  if (/fog|haze|smoke|dust|sand/.test(t)) return 'fog';
  if (/wind|breezy|blustery/.test(t)) return 'wind';
  if (/partly|mostly sunny|mostly clear|few clouds|scattered clouds/.test(t)) return isDay ? 'partly-day' : 'partly-night';
  if (/cloud|overcast/.test(t)) return 'cloud';
  return isDay ? 'sun' : 'moon';
}

type NwsPeriod = {
  name: string;
  startTime: string;
  endTime?: string;
  isDaytime: boolean;
  temperature: number;
  temperatureUnit: string;
  probabilityOfPrecipitation?: { value: number | null } | null;
  shortForecast: string;
  detailedForecast: string;
};

const toF = (t: number, unit: string) => (unit === 'C' ? Math.round((t * 9) / 5 + 32) : t);

/** Turn the NWS's day/night periods into one entry per day, with a high and a low. */
export function groupPeriods(periods: NwsPeriod[]): WeatherDay[] {
  const days: WeatherDay[] = [];
  for (let i = 0; i < periods.length; i++) {
    const p = periods[i];
    const temp = toF(p.temperature, p.temperatureUnit);
    const rain = p.probabilityOfPrecipitation?.value ?? null;
    if (p.isDaytime) {
      const next = periods[i + 1];
      const night = next && !next.isDaytime ? next : null;
      const nightRain = night?.probabilityOfPrecipitation?.value ?? null;
      days.push({
        name: /^this (afternoon|morning)$/i.test(p.name) ? 'Today' : p.name,
        date: p.startTime.slice(0, 10),
        high: temp,
        low: night ? toF(night.temperature, night.temperatureUnit) : null,
        text: p.shortForecast,
        kind: weatherKind(p.shortForecast, true),
        rainChance: rain === null && nightRain === null ? null : Math.max(rain ?? 0, nightRain ?? 0),
        detail: p.detailedForecast,
      });
      if (night) i++;
    } else if (days.length === 0) {
      // The forecast starts in the evening: today only has its night left.
      days.push({
        name: p.name,
        date: p.startTime.slice(0, 10),
        high: null,
        low: temp,
        text: p.shortForecast,
        kind: weatherKind(p.shortForecast, false),
        rainChance: rain,
        detail: p.detailedForecast,
      });
    }
  }
  return days;
}

async function nws<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const url = path.startsWith('http') ? path : `${NWS}${path}`;
    const res = await fetch(url, {
      headers: HEADERS,
      next: { revalidate },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getWeather(): Promise<WeatherReport | null> {
  const point = await nws<{ properties?: { forecast?: string } }>(`/points/${POINT}`, 86400);
  const forecastUrl = point?.properties?.forecast;
  if (!forecastUrl) return null;

  const [forecast, obs] = await Promise.all([
    nws<{ properties?: { periods?: NwsPeriod[]; updateTime?: string; generatedAt?: string } }>(forecastUrl, 1800),
    nws<{
      properties?: {
        timestamp?: string;
        textDescription?: string;
        temperature?: { value: number | null; qualityControl?: string };
      };
    }>(`/stations/${STATION}/observations/latest`, 600),
  ]);

  // Drop periods that have already ended: the NWS issues the forecast a few
  // times a day, so by evening its first period can be a daytime one that is over.
  const nowMs = Date.now();
  const periods = forecast?.properties?.periods?.filter(
    (pd) => !pd.endTime || new Date(pd.endTime).getTime() > nowMs,
  );
  if (!periods?.length) return null;
  const days = groupPeriods(periods);
  if (!days.length) return null;

  const isDay = isDaylight(new Date(nowMs));
  // "Right now" comes only from a real airport reading under three hours old.
  // When it is late, missing or fails NWS quality control, tempF is null: the
  // header hides its temperature and /weather shows the forecast instead.
  const p = obs?.properties;
  const age = p?.timestamp ? Date.now() - new Date(p.timestamp).getTime() : Infinity;
  const fresh = age > -10 * 60 * 1000 && age < 3 * 3600 * 1000; // a little slack for clock drift
  const c = p?.temperature?.value;
  const qcOk = !p?.temperature?.qualityControl || !['X', 'Q', 'B'].includes(p.temperature.qualityControl);
  const f = typeof c === 'number' && Number.isFinite(c) ? Math.round((c * 9) / 5 + 32) : null;
  const obsTemp = fresh && qcOk && f !== null && f > -30 && f < 130 ? f : null;
  // The words and icon describe the airport reading only. With no description
  // the reading still shows, with a plain thermometer, never the forecast's words.
  const text = obsTemp !== null ? p?.textDescription?.trim() ?? '' : '';

  return {
    now: {
      tempF: obsTemp,
      text,
      kind: text ? weatherKind(text, isDay) : 'thermo',
      observedAt: obsTemp !== null ? p!.timestamp! : null,
    },
    days,
    updated: forecast?.properties?.updateTime ?? forecast?.properties?.generatedAt ?? new Date().toISOString(),
    fetchedAt: new Date(nowMs).toISOString(),
  };
}

/** "3:05 PM" in El Paso time. */
export function mtClock(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/Denver',
  });
}

/** "Dec 24" for a YYYY-MM-DD date. */
export function shortDay(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}
