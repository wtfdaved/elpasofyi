'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Car, Sunset } from 'lucide-react';
import WeatherIcon from './WeatherIcon';
import { elPasoClock, sunTimes } from '../lib/sun';
import type { WeatherNow } from '../lib/weather';

type Weather = { ok: true; now: WeatherNow };
type Border = { ok: true; shortest: { name: string; minutes: number }; updated: string };

/**
 * "Right now in El Paso": the weather at the airport, tonight's sunset, the
 * shortest car wait CBP is reporting into the U.S., and the next big date.
 * Each live piece stays hidden until its source answers, and stays hidden if
 * it never does, so the strip never shows a made-up number.
 */
export default function RightNow({ next }: { next?: { name: string; when: string; href: string } }) {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [border, setBorder] = useState<Border | null>(null);
  const [sunset, setSunset] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Denver' });
    setSunset(elPasoClock(sunTimes(today).set));
    fetch('/api/weather')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d?.ok && d.now?.tempF !== null && setWeather(d))
      .catch(() => {});
    fetch('/api/border')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d?.ok && setBorder(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const cell = 'flex h-full min-h-[4.75rem] min-w-0 items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 text-left shadow-card ring-1 ring-black/5 backdrop-blur transition-colors hover:bg-white';
  const label = 'block text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-faint';
  const value = 'block truncate text-sm font-extrabold text-ink';

  return (
    <ul className="grid auto-rows-fr grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4" aria-label="Right now in El Paso">
      <li className="min-w-0">
        <Link href="/weather" className={cell}>
          {weather ? (
            <WeatherIcon kind={weather.now.kind} className="h-7 w-7 shrink-0 text-sun" />
          ) : (
            <span className="h-7 w-7 shrink-0 rounded-full bg-sand-deep" aria-hidden />
          )}
          <span className="min-w-0">
            <span className={label}>Weather</span>
            <span className={value}>
              {weather ? `${weather.now.tempF}° ${weather.now.text || ''}`.trim() : 'This week'}
            </span>
          </span>
        </Link>
      </li>
      <li className="min-w-0">
        <Link href="/do/scenic-drive-overlook" className={cell}>
          <Sunset className="h-7 w-7 shrink-0 text-sun" aria-hidden />
          <span className="min-w-0">
            <span className={label}>Sunset today</span>
            <span className={value}>{sunset ?? 'Scenic Drive'}</span>
          </span>
        </Link>
      </li>
      <li className="min-w-0">
        <Link href="/border-wait-times" className={cell}>
          <Car className="h-7 w-7 shrink-0 text-sun" aria-hidden />
          <span className="min-w-0">
            <span className={label}>Shortest border wait</span>
            <span className={value}>
              {border ? `${border.shortest.minutes} min, ${border.shortest.name.replace(/\s*\(.*\)/, '')}` : 'Live times'}
            </span>
          </span>
        </Link>
      </li>
      <li className="min-w-0">
        <Link href={next?.href ?? '/events'} className={cell}>
          <CalendarDays className="h-7 w-7 shrink-0 text-sun" aria-hidden />
          <span className="min-w-0">
            <span className={label}>{next ? next.when : 'Calendar'}</span>
            <span className={value}>{next ? next.name : 'What happens every year'}</span>
          </span>
        </Link>
      </li>
    </ul>
  );
}
