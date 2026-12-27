'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Car, Droplets, Thermometer } from 'lucide-react';
import WeatherIcon from '../components/WeatherIcon';
import type { WeatherDay, WeatherNow } from '../lib/weather';

type Weather = { ok: true; now: WeatherNow; days: WeatherDay[] };
type Border = { ok: true; shortest: { name: string; minutes: number }; updated: string };

/** Hot enough, or wet enough, that indoors wins. */
export function indoorDay(day: WeatherDay | undefined): boolean {
  if (!day) return false;
  return (day.high ?? 0) >= 95 || (day.rainChance ?? 0) >= 50 || day.kind === 'storm' || day.kind === 'rain' || day.kind === 'snow';
}

/**
 * The live part of /today: the airport reading, today's forecast and the
 * shortest car wait into the U.S. Each piece stays hidden until its source
 * answers, so the page never shows a made-up number. It also tells the page
 * which list of things to do to lead with.
 */
export default function TodayLive({ today, onIndoor }: { today: string; onIndoor?: (indoor: boolean) => void }) {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [border, setBorder] = useState<Border | null>(null);
  const [failed, setFailed] = useState({ weather: false, border: false });

  useEffect(() => {
    let alive = true;
    fetch('/api/weather')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return;
        if (d?.ok) setWeather(d);
        else setFailed((f) => ({ ...f, weather: true }));
      })
      .catch(() => alive && setFailed((f) => ({ ...f, weather: true })));
    fetch('/api/border')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return;
        if (d?.ok) setBorder(d);
        else setFailed((f) => ({ ...f, border: true }));
      })
      .catch(() => alive && setFailed((f) => ({ ...f, border: true })));
    return () => {
      alive = false;
    };
  }, []);

  const day = weather?.days.find((d) => d.date === today && !/night/i.test(d.name)) ?? weather?.days.find((d) => d.date === today);

  useEffect(() => {
    if (day) onIndoor?.(indoorDay(day));
  }, [day, onIndoor]);

  const card = 'flex min-w-0 gap-3 rounded-card border border-sand-line bg-white p-4';
  const label = 'block text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-faint';

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Link href="/weather" className={`${card} hover:border-sun`}>
        {weather ? (
          <WeatherIcon kind={day?.kind ?? weather.now.kind} className="h-9 w-9 shrink-0" />
        ) : (
          <span aria-hidden className="h-9 w-9 shrink-0 rounded-full bg-sand-deep" />
        )}
        <span className="min-w-0">
          <span className={label}>Weather</span>
          {weather ? (
            <>
              <span className="block font-extrabold text-ink">
                {weather.now.tempF !== null ? `${weather.now.tempF}° now` : 'Today'}
                {day?.high != null ? ` · high ${day.high}°` : ''}
                {day?.low != null ? ` · low ${day.low}°` : ''}
              </span>
              <span className="mt-0.5 block text-sm text-ink-soft">
                {day?.text || weather.now.text}
                {day?.rainChance ? (
                  <span className="ml-1 inline-flex items-center gap-1">
                    <Droplets aria-hidden className="h-3.5 w-3.5 text-teal" /> {day.rainChance}% rain
                  </span>
                ) : null}
              </span>
            </>
          ) : (
            <span className="block text-sm text-ink-soft">
              {failed.weather ? 'The forecast is not loading right now. See the weather page.' : 'Loading the National Weather Service forecast…'}
            </span>
          )}
        </span>
      </Link>

      <Link href="/border-wait-times" className={`${card} hover:border-sun`}>
        <Car aria-hidden className="h-9 w-9 shrink-0 text-teal" />
        <span className="min-w-0">
          <span className={label}>Shortest car wait into the U.S.</span>
          {border ? (
            <>
              <span className="block font-extrabold text-ink">
                {border.shortest.minutes} min at {border.shortest.name}
              </span>
              <span className="mt-0.5 block text-sm text-ink-soft">General lanes, from CBP. Every bridge on the wait times page.</span>
            </>
          ) : (
            <span className="block text-sm text-ink-soft">
              {failed.border ? 'CBP has no wait to show right now. See every bridge.' : 'Loading CBP wait times…'}
            </span>
          )}
        </span>
      </Link>
      {weather && day && indoorDay(day) && (
        <p className="flex items-center gap-2 text-sm text-ink-soft sm:col-span-2">
          <Thermometer aria-hidden className="h-4 w-4 text-sun" />
          {(day.high ?? 0) >= 95 ? 'A hot one, so the indoor picks come first below.' : 'Rain or storms in the forecast, so the indoor picks come first below.'}
        </p>
      )}
    </div>
  );
}
