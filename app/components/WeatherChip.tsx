'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import WeatherIcon from './WeatherIcon';
import type { WeatherDay, WeatherNow } from '../lib/weather';

type Data = { ok: true; now: WeatherNow; days: WeatherDay[]; updated: string };

const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Denver' });

const deg = (n: number | null) => (n === null ? '–' : `${n}°`);

/** "Thu" for a YYYY-MM-DD date, so names like "Christmas Day" still fit. */
const weekday = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });

/**
 * A small "58°" in the header. Tapping it opens today's weather and the next
 * few days, with a link to the full week and the weather month by month.
 * It stays hidden until the forecast arrives, and stays hidden if it never does.
 */
export default function WeatherChip() {
  const [data, setData] = useState<Data | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let alive = true;
    fetch('/api/weather')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && d?.ok) setData(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!data || data.now.tempF === null) return null;
  const { now, days } = data;
  const today = days[0];
  const ahead = days.slice(1, 5);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="weather-panel"
        aria-label={`El Paso weather: ${now.tempF}°F${now.text ? `, ${now.text}` : ''}. Show forecast`}
        className={`inline-flex min-h-[40px] animate-fadeIn whitespace-nowrap items-center gap-1.5 rounded-xl border px-2 text-sm sm:px-2.5 font-bold text-ink transition-colors ${
          open ? 'border-ink bg-white' : 'border-sand-line hover:border-ink'
        }`}
      >
        <WeatherIcon kind={now.kind} className="h-[18px] w-[18px] max-[400px]:hidden" />
        {now.tempF}°
      </button>

      {open && (
        <div
          id="weather-panel"
          role="dialog"
          aria-label="El Paso weather"
          className="fixed left-4 right-4 top-[4.5rem] z-50 animate-rise rounded-card border border-sand-line bg-white p-5 shadow-lift sm:absolute sm:left-auto sm:right-0 sm:top-[calc(100%+0.6rem)] sm:w-80"
        >
          <p className="eyebrow">El Paso right now</p>
          <div className="mt-3 flex items-center gap-4">
            <WeatherIcon kind={now.kind} className="h-11 w-11" />
            <div>
              <p className="text-4xl font-extrabold leading-none tracking-tight">{now.tempF}°</p>
              <p className="mt-1 text-sm font-semibold text-ink-soft">{now.text || 'At the airport'}</p>
            </div>
          </div>
          {today && (
            <p className="mt-3 text-sm text-ink-soft">
              {today.name}:{' '}
              {today.high !== null && <span className="font-bold text-ink">High {today.high}°</span>}
              {today.high !== null && today.low !== null && ' · '}
              {today.low !== null && <span className="font-bold text-ink">Low {today.low}°</span>}
              {today.rainChance && today.rainChance >= 10 ? ` · ${today.rainChance}% rain` : ''}
            </p>
          )}

          {ahead.length > 0 && (
            <ul className="mt-4 grid grid-cols-4 gap-1 border-t border-sand-line pt-4 text-center">
              {ahead.map((d) => (
                <li key={d.date} className="flex flex-col items-center gap-1">
                  <span className="text-xs font-bold text-ink-faint">{weekday(d.date)}</span>
                  <WeatherIcon kind={d.kind} className="h-5 w-5" />
                  <span className="text-sm font-bold">{deg(d.high)}</span>
                  <span className="text-xs text-ink-faint">{deg(d.low)}</span>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/weather"
            className="mt-4 flex items-center justify-between rounded-xl bg-sand-deep px-4 py-3 text-sm font-bold text-ink hover:bg-teal-soft hover:text-teal"
          >
            The week, and the best time to visit
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-3 text-[11px] text-ink-faint">
            National Weather Service · updated {clock(now.observedAt ?? data.updated)} MT
          </p>
        </div>
      )}
    </div>
  );
}
