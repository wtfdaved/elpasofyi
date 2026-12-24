import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink, Droplets } from 'lucide-react';
import PageHero from '../components/PageHero';
import WeatherIcon from '../components/WeatherIcon';
import { getWeather, mtClock, shortDay, WEATHER_SOURCE } from '../lib/weather';
import { ANNUAL_NORMAL, CLIMATE_SOURCE, MONTH_NORMALS, SEASONS } from '../content/climate';
import { longDate } from '../lib/links';
import { SITE } from '../content/site';

export const metadata: Metadata = {
  title: 'El Paso Weather — This Week and Month by Month',
  description:
    'Today’s El Paso weather and the 7-day forecast from the National Weather Service, plus average highs, lows, rain and snow for every month, so you can pick the best time to visit.',
  alternates: { canonical: '/weather' },
};

// The forecast part refreshes every 30 minutes; the month-by-month part never changes.
export const revalidate = 1800;

// The scale for the month bars, in °F.
const SCALE_MIN = 25;
const SCALE_MAX = 105;
const pct = (f: number) => ((f - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
const MAX_RAIN = Math.max(...MONTH_NORMALS.map((m) => m.rain));
const r0 = (n: number) => Math.round(n);

const FAQ = [
  {
    q: 'What is the best time to visit El Paso?',
    a: 'For mild weather, March to May and October to November. Average highs run from the low 70s to the high 80s, and those months see little rain. Summer is hot, and winter days are sunny but nights get close to freezing.',
  },
  {
    q: 'When is monsoon season in El Paso?',
    a: 'July to September. Those three months bring 4.77 of the city’s 8.78 inches of rain in an average year, mostly in short afternoon storms. August is the wettest month.',
  },
  {
    q: 'Does it snow in El Paso?',
    a: 'A little. The city averages 2.8 inches of snow a year, nearly all of it from November to February. December is the snowiest month, at 1.3 inches.',
  },
  {
    q: 'How hot does El Paso get in summer?',
    a: 'June is the hottest month, with an average high of 97°F. July and August average 94 to 96°F, and nights stay in the low 70s.',
  },
];

export default async function WeatherPage() {
  const report = await getWeather();
  const thisMonth = Number(
    new Date().toLocaleDateString('en-US', { month: 'numeric', timeZone: 'America/Denver' }),
  ) - 1;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'El Paso Weather — This Week and Month by Month',
      url: `${SITE.url}/weather`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero
        eyebrow="Weather"
        title="El Paso weather, this week and all year"
        dek="The live forecast from the National Weather Service, and what every month is usually like, so you know what to pack and when to come."
      >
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
      </PageHero>

      <div className="container-custom py-14">
        {/* --- This week -------------------------------------------------- */}
        <section aria-labelledby="week">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">The next 7 days</p>
              <h2 id="week" className="mt-2 text-3xl sm:text-4xl">This week in El Paso</h2>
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
          ) : (
            <div className="card p-6 text-ink-soft">
              The forecast isn’t loading right now. The National Weather Service has it on{' '}
              <a href={WEATHER_SOURCE.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-sun underline underline-offset-4">
                its El Paso page
              </a>
              .
            </div>
          )}
          <p className="mt-4 text-xs text-ink-faint">
            Forecast from the{' '}
            <a href={WEATHER_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">
              National Weather Service
            </a>
            , El Paso office. Current conditions from El Paso International Airport. Times are Mountain time.
          </p>
        </section>

        {/* --- Through the year ------------------------------------------- */}
        <section aria-labelledby="year" className="mt-20">
          <div className="mb-8">
            <p className="eyebrow">Through the year</p>
            <h2 id="year" className="mt-2 text-3xl sm:text-4xl">What El Paso weather is like, month by month</h2>
            <p className="mt-3 max-w-2xl text-ink-soft">
              Averages for 1991 to 2020. El Paso gets {ANNUAL_NORMAL.rain} inches of rain in a typical year, and the
              average high is {r0(ANNUAL_NORMAL.high)}°F. The bar runs from the average low to the average high.
            </p>
          </div>

          <div className="card overflow-hidden">
            <div className="hidden grid-cols-[7rem_1fr_6rem] gap-4 border-b border-sand-line bg-sand-deep px-5 py-3 text-xs font-bold uppercase tracking-widest text-ink-faint sm:grid">
              <span>Month</span>
              <span>Low to high</span>
              <span className="text-right">Rain</span>
            </div>
            <ul>
              {MONTH_NORMALS.map((m, i) => {
                const current = i === thisMonth;
                return (
                  <li
                    key={m.month}
                    className={`grid grid-cols-[4.5rem_1fr_4.5rem] items-center gap-3 border-b border-sand-line/70 px-4 py-4 last:border-b-0 sm:grid-cols-[7rem_1fr_6rem] sm:gap-4 sm:px-5 ${
                      current ? 'bg-teal-soft/60' : ''
                    }`}
                  >
                    <div>
                      <p className="font-extrabold">
                        <span className="sm:hidden">{m.short}</span>
                        <span className="hidden sm:inline">{m.month}</span>
                      </p>
                      {current && <p className="text-[11px] font-bold uppercase tracking-wider text-teal">Now</p>}
                    </div>
                    <div>
                      <div className="relative h-7">
                        <div className="absolute inset-y-[11px] left-0 right-0 rounded-full bg-sand-deep" />
                        <div
                          className="absolute inset-y-[7px] rounded-full bg-gradient-to-r from-teal to-sun"
                          style={{ left: `${pct(m.low)}%`, right: `${100 - pct(m.high)}%` }}
                        />
                        <span
                          className="absolute top-1/2 -translate-x-full -translate-y-1/2 pr-2 text-xs font-bold text-ink-faint"
                          style={{ left: `${pct(m.low)}%` }}
                        >
                          {r0(m.low)}°
                        </span>
                        <span
                          className="absolute top-1/2 -translate-y-1/2 pl-2 text-xs font-bold text-ink"
                          style={{ left: `${pct(m.high)}%` }}
                        >
                          {r0(m.high)}°
                        </span>
                      </div>
                      <p className="mt-1 hidden text-xs text-ink-soft sm:block">{m.feel}</p>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <span
                        aria-hidden
                        className="hidden h-2 rounded-full bg-teal/70 sm:block"
                        style={{ width: `${Math.max(4, (m.rain / MAX_RAIN) * 40)}px` }}
                      />
                      <span className="text-sm font-bold tabular-nums">{m.rain.toFixed(2)}″</span>
                    </div>
                    <p className="col-span-3 -mt-1 text-xs text-ink-soft sm:hidden">{m.feel}</p>
                  </li>
                );
              })}
            </ul>
          </div>

          <details className="mt-4 text-sm">
            <summary className="cursor-pointer font-semibold text-ink-soft hover:text-ink">See the numbers as a table</summary>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead className="text-xs uppercase tracking-widest text-ink-faint">
                  <tr>
                    <th className="py-2 pr-4">Month</th>
                    <th className="py-2 pr-4">Avg high</th>
                    <th className="py-2 pr-4">Avg low</th>
                    <th className="py-2 pr-4">Rain</th>
                    <th className="py-2">Snow</th>
                  </tr>
                </thead>
                <tbody>
                  {MONTH_NORMALS.map((m) => (
                    <tr key={m.month} className="border-t border-sand-line">
                      <td className="py-2 pr-4 font-semibold">{m.month}</td>
                      <td className="py-2 pr-4 tabular-nums">{m.high}°F</td>
                      <td className="py-2 pr-4 tabular-nums">{m.low}°F</td>
                      <td className="py-2 pr-4 tabular-nums">{m.rain.toFixed(2)} in</td>
                      <td className="py-2 tabular-nums">{m.snow ? `${m.snow} in` : '0'}</td>
                    </tr>
                  ))}
                  <tr className="border-t border-ink/20 font-bold">
                    <td className="py-2 pr-4">Year</td>
                    <td className="py-2 pr-4 tabular-nums">{ANNUAL_NORMAL.high}°F</td>
                    <td className="py-2 pr-4 tabular-nums">{ANNUAL_NORMAL.low}°F</td>
                    <td className="py-2 pr-4 tabular-nums">{ANNUAL_NORMAL.rain} in</td>
                    <td className="py-2 tabular-nums">{ANNUAL_NORMAL.snow} in</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </details>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEASONS.map((s) => (
              <div key={s.name} className="card p-5">
                <p className="text-lg font-extrabold">{s.name}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-sun">{s.months}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{s.text}</p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-ink-faint">
            Source:{' '}
            <a href={CLIMATE_SOURCE.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-ink">
              {CLIMATE_SOURCE.name} <ExternalLink className="h-3 w-3" />
            </a>
            , checked {longDate(CLIMATE_SOURCE.checked)}.
          </p>
        </section>

        {/* --- Questions ---------------------------------------------------- */}
        <section aria-labelledby="faq" className="mt-20 max-w-3xl">
          <p className="eyebrow">Good to know</p>
          <h2 id="faq" className="mt-2 text-3xl">El Paso weather questions</h2>
          <div className="mt-6 divide-y divide-sand-line border-y border-sand-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer list-none font-bold text-ink marker:hidden">
                  <span className="mr-2 inline-block text-sun transition-transform group-open:rotate-45">+</span>
                  {f.q}
                </summary>
                <p className="mt-2 pl-5 leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/plan" className="btn-primary">Plan your trip</Link>
            <Link href="/events" className="btn-secondary">What’s on each month</Link>
          </div>
        </section>
      </div>
    </>
  );
}
