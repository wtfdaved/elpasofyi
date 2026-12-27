import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Sunrise, Sunset } from 'lucide-react';
import PageHero from '../components/PageHero';
import Breadcrumbs from '../components/Breadcrumbs';
import ShareBar from '../components/ShareBar';
import { getList, thingsFor, type DoList } from '../content/best-lists';
import { SITE } from '../content/site';
import { elPasoClock, sunTimes } from '../lib/sun';
import { addDays, elPasoDay } from '../lib/weekend';

export const metadata: Metadata = {
  title: 'Sunset Time in El Paso Today, and Where to Watch It',
  description:
    'Tonight’s sunrise and sunset time in El Paso, Texas, the next two weeks and every month of the year, plus the overlooks and canyons to watch it from.',
  alternates: { canonical: '/sunset' },
};

export const revalidate = 3600;

const weekday = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const monthName = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
const minutesOf = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 60_000);
const hm = (m: number) => `${Math.floor(m / 60)} h ${m % 60} min`;

export default function SunsetPage() {
  const today = elPasoDay(new Date());
  const t = sunTimes(today);
  const goldenStart = new Date(t.set.getTime() - 60 * 60_000);
  const next = Array.from({ length: 14 }, (_, i) => addDays(today, i + 1));
  const year = Number(today.slice(0, 4));
  const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}-15`);
  const spots = thingsFor(getList('sunset-spots') as DoList);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Sunset time in El Paso',
    url: `${SITE.url}/sunset`,
    description: 'Sunrise and sunset times for El Paso, Texas, and where to watch the sunset.',
  };

  const th = 'px-3 py-2 text-left text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink-faint';
  const td = 'px-3 py-2';

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero eyebrow="Sunset in El Paso" title={`Sunset tonight is at ${elPasoClock(t.set)}`} dek="Tonight's sunrise and sunset, the next two weeks, the whole year, and the overlooks and canyons to watch it from.">
        <ul className="flex flex-wrap gap-2 text-sm">
          <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2">
            <Sunrise aria-hidden className="h-4 w-4 text-sun" /> Sunrise {elPasoClock(t.rise)}
          </li>
          <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2">
            <Sunset aria-hidden className="h-4 w-4 text-sun" /> Golden hour from about {elPasoClock(goldenStart)}
          </li>
          <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-ink-soft">{hm(minutesOf(t.rise, t.set))} of daylight</li>
        </ul>
      </PageHero>

      <div className="container-custom py-10 sm:py-12">
        <Breadcrumbs items={[{ label: 'Today', href: '/today' }, { label: 'Sunset' }]} className="mb-6" />

        <section aria-labelledby="spots-h">
          <h2 id="spots-h" className="text-2xl sm:text-3xl">
            Where to watch it
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-ink-soft">
            Get there 20 to 30 minutes early, and stay a while after: the sky often keeps its color well after the sun drops.
          </p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {spots.map((s) => (
              <li key={s.slug}>
                <Link href={`/do/${s.slug}`} className="card-hover flex h-full flex-col p-5">
                  <span className="chip self-start">{s.kind}</span>
                  <span className="mt-3 text-lg font-bold leading-snug text-ink">{s.name}</span>
                  <span className="mt-1 flex items-center gap-1.5 text-xs text-ink-faint">
                    <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" /> {s.area}
                  </span>
                  <span className="mt-3 text-sm leading-relaxed text-ink-soft">{s.blurb}</span>
                  {s.note && <span className="mt-2 rounded-lg bg-sand/60 px-3 py-2 text-xs text-ink-soft">{s.note}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-14 grid gap-10 lg:grid-cols-2">
          <section aria-labelledby="next-h">
            <h2 id="next-h" className="text-2xl">The next two weeks</h2>
            <div className="mt-4 overflow-x-auto rounded-card border border-sand-line bg-white">
              <table className="w-full text-sm">
                <thead className="border-b border-sand-line">
                  <tr>
                    <th scope="col" className={th}>Day</th>
                    <th scope="col" className={th}>Sunrise</th>
                    <th scope="col" className={th}>Sunset</th>
                  </tr>
                </thead>
                <tbody>
                  {next.map((d) => {
                    const s = sunTimes(d);
                    return (
                      <tr key={d} className="border-b border-sand-line/60 last:border-0">
                        <th scope="row" className={`${td} text-left font-semibold`}>{weekday(d)}</th>
                        <td className={td}>{elPasoClock(s.rise)}</td>
                        <td className={`${td} font-bold`}>{elPasoClock(s.set)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="year-h">
            <h2 id="year-h" className="text-2xl">Through the year</h2>
            <div className="mt-4 overflow-x-auto rounded-card border border-sand-line bg-white">
              <table className="w-full text-sm">
                <thead className="border-b border-sand-line">
                  <tr>
                    <th scope="col" className={th}>Mid-month</th>
                    <th scope="col" className={th}>Sunrise</th>
                    <th scope="col" className={th}>Sunset</th>
                    <th scope="col" className={th}>Daylight</th>
                  </tr>
                </thead>
                <tbody>
                  {months.map((d) => {
                    const s = sunTimes(d);
                    return (
                      <tr key={d} className="border-b border-sand-line/60 last:border-0">
                        <th scope="row" className={`${td} text-left font-semibold`}>{monthName(d)}</th>
                        <td className={td}>{elPasoClock(s.rise)}</td>
                        <td className={`${td} font-bold`}>{elPasoClock(s.set)}</td>
                        <td className={`${td} text-ink-soft`}>{hm(minutesOf(s.rise, s.set))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <p className="mt-8 max-w-prose text-xs leading-relaxed text-ink-faint">
          Times are worked out for downtown El Paso with the standard sunrise equation, the same approximation NOAA&rsquo;s simple
          calculators use, and are good to a minute or two. From low ground, mountains can hide the sun a little earlier.
          Times follow daylight saving time when it is in effect.
        </p>
        <ShareBar title="Sunset time in El Paso" path="/sunset" className="mt-8" />
      </div>
    </>
  );
}
