import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Sunset } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import HappeningNext from '../components/HappeningNext';
import DayList from '../components/DayList';
import NewsCard from '../components/NewsCard';
import PhotoCredits from '../components/PhotoCredits';
import ShareBar from '../components/ShareBar';
import WeekendDropSignup from '../components/WeekendDropSignup';
import SubscribeCalendar from '../components/SubscribeCalendar';
import { eventSchemas } from '../lib/eventschema';
import { postPhotoKey } from '../lib/newsphoto';
import { elPasoClock, sunTimes } from '../lib/sun';
import { addDays, prettyRange, weekendWindow } from '../lib/weekend';
import ByDay from '../components/ByDay';
import { groupDays, servedDays } from '../lib/day-variants';
import { weekendFor } from '../lib/day-pages';
import { asUpcoming, oneOffs } from '../lib/dated';
import { SITE } from '../content/site';

const TITLE = 'Things to Do in El Paso This Weekend';
const DESCRIPTION = 'What is on in El Paso this weekend: confirmed events, our latest picks, free things to do and sunset times, refreshed every day.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/this-weekend' },
  openGraph: {
    title: `${TITLE} | elpaso.fyi`,
    description: DESCRIPTION,
    url: `${SITE.url}/this-weekend`,
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'elpaso.fyi' }],
  },
  twitter: { card: 'summary_large_image', title: `${TITLE} | elpaso.fyi`, description: DESCRIPTION, images: ['/og-image.svg'] },
};

// The weekend moves on its own. The static site is rebuilt every day, and the
// browser picks the right day's version when the page is read.
export const revalidate = 3600;

export default function ThisWeekendPage() {
  const buildDay = weekendWindow().today;
  // Built for today and the next two El Paso days; the browser shows the day it is when read.
  // Search engines and the first paint get today's, with its event data.
  const { byDay, keys } = groupDays(servedDays(buildDay), (d) => d);
  const { weekend, dated } = weekendFor(buildDay);
  const withData = [...weekend, ...oneOffs(dated).filter((o) => o.event.place).map((o) => asUpcoming(o, buildDay))];
  return (
    <>
      {eventSchemas(withData).map((e, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(e) }} />
      ))}
      <ByDay
        buildDay={buildDay}
        byDay={byDay}
        staleNote
        variants={Object.fromEntries(keys.map(({ key, day }) => [key, <WeekendBody key={key} day={day} />]))}
      />
    </>
  );
}

function WeekendBody({ day }: { day: string }) {
  const { fri, sun, today, weekend, ahead, weekendPicks, morePicks, dated } = weekendFor(day);
  const free = weekend.filter((e) => e.event.tags.includes('free'));
  // Our picks (see sortPicks). A post with event dates leads only if its dates
  // fall on this weekend; later dates and season or month guides go under
  // "More picks"; a post whose dates have passed is left out.

  const days = [fri, addDays(fri, 1), sun].filter((d) => d >= today);
  const dayName = (iso: string) =>
    new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
      weekday: 'long',
      timeZone: 'UTC',
    });

  return (
    <>
      <section className="bg-dusk text-white">
        <div className="container-custom py-12 sm:py-16">
          <Breadcrumbs
            items={[{ label: 'Events', href: '/events' }, { label: 'This weekend' }]}
            className="[&_a]:text-white/70 [&_span]:text-white/80 [&_ol]:text-white/75"
          />
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-gold">This weekend in El Paso</p>
          <h1 className="mt-3 text-4xl leading-tight text-white sm:text-6xl">{prettyRange(fri, sun)}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">
            Confirmed events, our latest picks and what is free. This page moves on to the next weekend by itself.
          </p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {days.map((d) => (
              <li key={d} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
                <Sunset className="h-4 w-4 text-gold" aria-hidden />
                <span className="font-semibold">{dayName(d)}</span>
                <span className="text-white/70">sunset {elPasoClock(sunTimes(d).set)}</span>
              </li>
            ))}
            <li>
              <Link
                href="/weather"
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-ink hover:bg-teal-soft"
              >
                Weekend forecast <ArrowRight className="h-4 w-4" />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <div className="container-custom py-12 sm:py-16">
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Our picks</p>
              <h2 className="mt-2 text-3xl">What we would do this weekend</h2>
            </div>
            <Link href="/news/category/events" className="text-sm font-bold text-teal hover:text-teal-deep">
              All event picks
            </Link>
          </div>
          {weekendPicks.length ? (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {weekendPicks.map((p) => (
                <li key={p.slug}>
                  <NewsCard post={p} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="max-w-2xl text-ink-soft">
              We have no dated picks for this weekend yet. The calendar below and our longer guides have ideas.
            </p>
          )}
        </section>

        <section className="mt-16">
          <p className="eyebrow">Confirmed dates</p>
          <h2 className="mt-2 text-3xl">On the calendar this weekend</h2>
          {dated.length > 0 && (
            <div className="mt-6">
              <DayList items={dated} />
            </div>
          )}
          {weekend.length > 0 && (
            <div className="mt-8">
              <HappeningNext events={weekend} limit={12} columns="sm:grid-cols-2 lg:grid-cols-3" />
            </div>
          )}
          {weekend.length + dated.length === 0 && (
            <p className="mt-4 max-w-2xl text-ink-soft">
              Nothing on our calendar for this weekend yet. Our picks above have things worth doing.
            </p>
          )}
          {free.length > 0 && (
            <p className="mt-5 text-sm text-ink-soft">
              <strong className="text-ink">Free this weekend:</strong> {free.map((e) => e.event.name).join(', ')}. More in our{' '}
              <Link href="/guides/free-things-to-do-in-el-paso" className="font-semibold text-sun underline underline-offset-4">
                free things to do guide
              </Link>
              .
            </p>
          )}
        </section>

        {morePicks.length > 0 && (
          <section className="mt-16">
            <p className="eyebrow">More picks</p>
            <h2 className="mt-2 text-3xl">Other dates and longer guides</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {morePicks.map((p) => (
                <li key={p.slug}>
                  <NewsCard post={p} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {ahead.length > 0 && (
          <section className="mt-16">
            <p className="eyebrow">Plan ahead</p>
            <h2 className="mt-2 text-3xl">The next two weeks</h2>
            <div className="mt-6">
              <HappeningNext events={ahead} limit={6} columns="sm:grid-cols-2 lg:grid-cols-3" />
            </div>
          </section>
        )}

        <SubscribeCalendar className="mt-16" />

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl2 border border-sand-line bg-white p-7">
            <h2 className="text-2xl">Running something this weekend?</h2>
            <p className="mt-2 text-ink-soft">Send us the details and we will check it and look at adding it.</p>
            <Link href="/submit" className="btn-primary mt-5">
              Submit an event <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <WeekendDropSignup />
        </div>

        <ShareBar path="/this-weekend" title={`Things to do in El Paso this weekend, ${prettyRange(fri, sun)}`} className="mt-10" />
        <PhotoCredits keys={[...weekendPicks, ...morePicks].map(postPhotoKey)} className="mt-8" />
      </div>
    </>
  );
}
