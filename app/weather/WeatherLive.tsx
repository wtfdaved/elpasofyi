'use client';

import { Droplets } from 'lucide-react';
import WeatherIcon from '../components/WeatherIcon';
import { mtClock, shortDay, WEATHER_SOURCE, type WeatherReport } from '../lib/weather';
import { useLiveReport } from '../lib/use-live';
import { MAX_AGE } from '../lib/freshness';

const LIVE = '/api/weather/full';

/** The reading at the airport, or today's forecast when there is no reading. */
export function WeatherNowCard({ initial }: { initial: WeatherReport | null }) {
  const { report } = useLiveReport<WeatherReport>(LIVE, initial, MAX_AGE.weather);
  return (
    <>
      {report && report.now.tempF !== null && (
        <div className="inline-flex items-center gap-4 rounded-card border border-sand-line bg-white/80 px-5 py-4 shadow-card backdrop-blur">
          <WeatherIcon kind={report.now.kind} className="h-10 w-10" />
          <div>
            <p className="text-3xl font-extrabold leading-none">{report.now.tempF}°F</p>
            <p className="mt-1 text-sm font-semibold text-ink-soft">
              {report.now.text}
              {report.now.observedAt && (
                <span className={report.now.text ? 'font-normal text-ink-faint' : ''}>
                  {report.now.text ? ' · at the airport, ' : 'At the airport, '}
                  {mtClock(report.now.observedAt)} MT
                </span>
              )}
            </p>
          </div>
        </div>
      )}
      {report && report.now.tempF === null && report.days[0] && (
        <div className="inline-flex items-center gap-4 rounded-card border border-sand-line bg-white/80 px-5 py-4 shadow-card backdrop-blur">
          <WeatherIcon kind={report.days[0].kind} className="h-10 w-10" />
          <div>
            <p className="text-xl font-extrabold leading-tight">
              {report.days[0].name}:{' '}
              {[
                report.days[0].high !== null ? `high ${report.days[0].high}°F` : null,
                report.days[0].low !== null ? `low ${report.days[0].low}°F` : null,
              ]
                .filter(Boolean)
                .join(', ')}
            </p>
            <p className="mt-1 text-sm font-semibold text-ink-soft">
              {report.days[0].text}
              <span className="font-normal text-ink-faint"> · the current reading isn’t available right now</span>
            </p>
          </div>
        </div>
      )}
    </>
  );
}

/** The next 7 days from the NWS. */
export function WeatherWeek({ initial }: { initial: WeatherReport | null }) {
  const { report, status } = useLiveReport<WeatherReport>(LIVE, initial, MAX_AGE.weather);
  return (
    <section aria-labelledby="week">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">The next 7 days</p>
          <h2 id="week" className="mt-2 text-3xl sm:text-4xl">
            This week in El Paso
          </h2>
        </div>
        {report && (
          <p className="text-xs font-bold uppercase tracking-widest text-ink-faint">
            NWS forecast, updated {mtClock(report.updated)} MT
          </p>
        )}
      </div>

      {report ? (
        <ol className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {report.days.slice(0, 7).map((d, i) => (
            <li
              key={d.date}
              className={`card flex flex-col p-4 sm:p-5 ${i === 0 ? 'col-span-2 border-sun/40 lg:col-span-1' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-extrabold">{d.name}</p>
                  <p className="text-xs font-semibold text-ink-faint">{shortDay(d.date)}</p>
                </div>
                <WeatherIcon kind={d.kind} className="h-8 w-8" />
              </div>
              <p className="mt-4 flex items-baseline gap-2">
                {d.high !== null && <span className="text-3xl font-extrabold">{d.high}°</span>}
                {d.low !== null && (
                  <span className={d.high === null ? 'text-3xl font-extrabold' : 'text-lg font-bold text-ink-faint'}>
                    {d.high === null ? `${d.low}°` : `/ ${d.low}°`}
                  </span>
                )}
                {d.high === null && <span className="text-sm text-ink-faint">low tonight</span>}
              </p>
              <p className="mt-2 text-sm font-semibold text-ink">{d.text}</p>
              {d.rainChance && d.rainChance >= 10 ? (
                <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-teal">
                  <Droplets className="h-3.5 w-3.5" /> {d.rainChance}% chance of rain
                </p>
              ) : null}
              <p className={`mt-3 text-xs leading-relaxed text-ink-faint ${i === 0 ? '' : 'hidden sm:block'}`}>{d.detail}</p>
            </li>
          ))}
        </ol>
      ) : status === 'checking' ? (
        <div className="card p-6 text-ink-soft" role="status">
          Getting the latest forecast from the National Weather Service…
        </div>
      ) : (
        <div className="card p-6 text-ink-soft" role="status">
          The forecast isn’t loading right now. The National Weather Service has it on{' '}
          <a
            href={WEATHER_SOURCE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-sun underline underline-offset-4"
          >
            its El Paso page
          </a>
          .
        </div>
      )}
      <p className="mt-4 text-xs text-ink-faint">
        Forecast from the{' '}
        <a
          href={WEATHER_SOURCE.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 hover:text-ink"
        >
          National Weather Service
        </a>
        , El Paso office. Current conditions from El Paso International Airport. Times are Mountain time.
      </p>
    </section>
  );
}
