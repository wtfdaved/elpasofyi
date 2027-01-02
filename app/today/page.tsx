import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Sunrise, Sunset } from 'lucide-react';
import PageHero from '../components/PageHero';
import Breadcrumbs from '../components/Breadcrumbs';
import HappeningNext from '../components/HappeningNext';
import DayList from '../components/DayList';
import WeekendDropSignup from '../components/WeekendDropSignup';
import SubscribeCalendar from '../components/SubscribeCalendar';
import InstallApp from '../components/InstallApp';
import TodayPicks, { type OpenThing } from './TodayPicks';
import { NEWS } from '../content/news';
import { THINGS } from '../content/things-to-do';
import { VISITS } from '../content/visits';
import { visitOpen } from '../lib/planner';
import { elPasoClock, sunTimes } from '../lib/sun';
import { elPasoDay } from '../lib/weekend';
import ByDay from '../components/ByDay';
import { groupDays, servedDays } from '../lib/day-variants';
import { todayEvents } from '../lib/day-pages';
import { SITE } from '../content/site';

const TITLE = 'Today in El Paso: Weather, Border Waits, What Is Open and On';
const DESCRIPTION =
  'One page for today in El Paso, Texas: the forecast, sunrise and sunset, the shortest border wait, events on today and the museums, parks and sights open today.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/today' },
  openGraph: {
    title: `${TITLE} | elpaso.fyi`,
    description: DESCRIPTION,
    url: `${SITE.url}/today`,
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'elpaso.fyi' }],
  },
  twitter: { card: 'summary_large_image', title: `${TITLE} | elpaso.fyi`, description: DESCRIPTION, images: ['/og-image.svg'] },
};

// "Today" moves on its own. The static site is rebuilt every day, and the
// browser picks the right day's version when the page is read.
export const revalidate = 3600;

const dayLabel = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

export default function TodayPage() {
  const buildDay = elPasoDay(new Date());
  // Built for today and the next two El Paso days; the browser shows the day it is when read.
  const { byDay, keys } = groupDays(servedDays(buildDay), (d) => d);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Today in El Paso',
    url: `${SITE.url}/today`,
    description: 'The forecast, border waits, events and what is open today in El Paso, Texas.',
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ByDay
        buildDay={buildDay}
        byDay={byDay}
        staleNote
        variants={Object.fromEntries(keys.map(({ key, day }) => [key, <TodayBody key={key} today={day} />]))}
      />
    </>
  );
}

function TodayBody({ today }: { today: string }) {
  const wd = new Date(`${today}T12:00:00Z`).getUTCDay();
  const sun = sunTimes(today);
  const daylight = Math.round((sun.set.getTime() - sun.rise.getTime()) / 60_000);

  const open: (OpenThing & { indoor: boolean })[] = THINGS.flatMap((t) => {
    const v = VISITS[t.slug];
    if (!v || !visitOpen(v, wd, today)) return [];
    const note = v.dateNotesOn?.[today] ?? v.dateNotes?.[today.slice(5)] ?? v.note;
    return [
      {
        slug: t.slug,
        name: t.name,
        kind: t.kind,
        area: t.area,
        cost: t.cost,
        note,
        indoor: v.indoor,
      },
    ];
  });
  const strip = ({ indoor: _i, ...rest }: OpenThing & { indoor: boolean }): OpenThing => rest; // eslint-disable-line @typescript-eslint/no-unused-vars
  const indoor = open.filter((t) => t.indoor).map(strip);
  const outdoor = open.filter((t) => !t.indoor).map(strip);

  const { onToday, soon, datedToday, datedSoon } = todayEvents(today);
  const posts = NEWS.filter(
    (p) => p.category === 'Events' && p.covers && !p.covers.broad && p.covers.start <= today && (p.covers.end ?? p.covers.start) >= today,
  ).slice(0, 4);

  return (
    <>
      <PageHero
        eyebrow="Today in El Paso"
        title={dayLabel(today)}
        dek="The weather, the border, what is on and what is open, on one page. It moves on to tomorrow by itself."
      >
        <ul className="flex flex-wrap gap-2 text-sm">
          <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2">
            <Sunrise aria-hidden className="h-4 w-4 text-sun" /> Sunrise {elPasoClock(sun.rise)}
          </li>
          <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2">
            <Sunset aria-hidden className="h-4 w-4 text-sun" /> Sunset {elPasoClock(sun.set)}
          </li>
          <li className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-ink-soft">
            {Math.floor(daylight / 60)} h {daylight % 60} min of daylight
          </li>
          <li>
            <Link href="/sunset" className="inline-flex items-center gap-1 rounded-full px-3 py-2 font-bold text-sun hover:text-sun-deep">
              Where to watch it <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </li>
        </ul>
      </PageHero>

      <div className="container-custom py-10 sm:py-12">
        <Breadcrumbs items={[{ label: 'Today' }]} className="mb-6" />
        <InstallApp className="mb-6" />
        <TodayPicks today={today} indoor={indoor} outdoor={outdoor} />

        <section className="mt-14 border-t border-sand-line pt-10" aria-labelledby="on-h">
          <h2 id="on-h" className="text-2xl sm:text-3xl">
            On today
          </h2>
          {datedToday.length > 0 && (
            <div className="mt-5">
              <DayList items={datedToday} heading={false} />
            </div>
          )}
          {onToday.length > 0 && (
            <div className="mt-6">
              <HappeningNext events={onToday} limit={6} />
            </div>
          )}
          {datedToday.length + onToday.length === 0 && (
            <p className="mt-3 text-sm text-ink-soft">
              Nothing on our calendar today. What is coming up is below, and the weekend page has more.
            </p>
          )}
          {posts.length > 0 && (
            <ul className="mt-6 space-y-2">
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/news/${p.slug}`} className="inline-flex items-start gap-2 font-semibold text-sun hover:text-sun-deep">
                    <CalendarDays aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {soon.length + datedSoon.length > 0 && (
            <>
              <h3 className="mb-4 mt-10 text-2xl">Coming up this week</h3>
              {soon.length > 0 && (
                <div className="mb-6">
                  <HappeningNext events={soon} limit={4} />
                </div>
              )}
              <DayList items={datedSoon.slice(0, 6)} />
              {datedSoon.length > 6 && (
                <p className="mt-4">
                  <Link href="/events#whats-on" className="btn-secondary">
                    See all {datedSoon.length} this week
                  </Link>
                </p>
              )}
            </>
          )}
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <Link href="/this-weekend" className="text-sun hover:text-sun-deep">
              This weekend in El Paso →
            </Link>
            <Link href="/events" className="text-sun hover:text-sun-deep">
              The events calendar →
            </Link>
            <Link href="/eat#picker" className="text-teal hover:text-teal-deep">
              Pick a place to eat for me →
            </Link>
          </div>
        </section>

        <SubscribeCalendar className="mt-10" />
        <div className="mt-10">
          <WeekendDropSignup />
        </div>
      </div>
    </>
  );
}
