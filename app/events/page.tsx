import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronDown, ExternalLink } from 'lucide-react';
import PageHero from '../components/PageHero';
import HappeningNext from '../components/HappeningNext';
import DayList from '../components/DayList';
import SubscribeCalendar from '../components/SubscribeCalendar';
import NewsCard from '../components/NewsCard';
import { ANNUAL_EVENTS, EVENTS_VERIFIED, eventsByMonth, formatEventDate, upcomingEvents } from '../content/events';
import { DATED_EVENTS_CHECKED } from '../content/dated-events';
import { OCCURRENCES, asUpcoming, byWeek, oneOffs } from '../lib/dated';
import { longDate } from '../lib/links';
import { NEWS_SOURCES, SITE } from '../content/site';
import { eventSchemas } from '../lib/eventschema';
import { NEWS } from '../content/news';
import { currentEventPosts, elPasoDay, prettyRange } from '../lib/weekend';
import StayNearLink from '../components/StayNearLink';
import { HOTEL_LINK_NOTE, hotelsNearEvent } from '../lib/event-stays';

export const metadata: Metadata = {
  title: 'El Paso Events — What\u2019s On and the Annual Calendar',
  description:
    'El Paso events: confirmed dates coming up, our checked event picks for the weeks ahead, and the annual calendar of the Sun Bowl, Plaza Classic, Viva! El Paso, Chalk the Block and more.',
  alternates: { canonical: '/events' },
};

// Regenerate hourly so confirmed dates drop off the "next up" list as they pass.
export const revalidate = 3600;

export default function EventsPage() {
  const grouped = eventsByMonth();
  const upcomingCount = upcomingEvents().length;
  const today = elPasoDay(new Date());
  const stories = currentEventPosts(NEWS, today);
  const dated = oneOffs(OCCURRENCES.filter((o) => o.day >= today));
  const [thisWeek, ...laterWeeks] = byWeek(dated);
  // Event data for search engines: this week's events and the bigger ones after it.
  const withData = dated.filter((o) => o.event.place && (o.event.pick || o.day <= thisWeek.to));

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'El Paso Annual Events Calendar',
    url: `${SITE.url}/events`,
    description: 'Recurring annual events in El Paso, Texas, listed by the window they usually fall in.',
  };

  const calendars = NEWS_SOURCES.filter((s) => s.name.includes('Visit El Paso') || s.name.includes('El Paso Live'));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {eventSchemas([...upcomingEvents(), ...withData.map((o) => asUpcoming(o, today))]).map((e, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(e) }} />
      ))}
      <PageHero
        eyebrow="Events"
        title="El Paso events"
        dek="What is coming up, our checked picks for the weeks ahead, and the annual calendar of traditions the city organizes itself around. Annual events show the window they usually fall in until we confirm a date."
      >
        <div className="flex flex-wrap gap-3">
          <Link href="/this-weekend" className="btn-primary text-xs">
            This weekend in El Paso
          </Link>
          {calendars.map((c) => (
            <a key={c.url} href={c.url} target="_blank" rel="noopener noreferrer" className="btn-secondary text-xs">
              {c.name} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
      </PageHero>

      <div className="container-custom py-14">
        {thisWeek && (
          <section id="whats-on" className="mb-16 scroll-mt-24">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Day by day</p>
                <h2 className="mt-2 text-3xl">What&rsquo;s on in El Paso</h2>
              </div>
              <p className="font-bold text-xs uppercase tracking-widest text-ink-faint">Updated {longDate(DATED_EVENTS_CHECKED)}</p>
            </div>
            <DayList items={thisWeek.items} />
            {laterWeeks.length > 0 && (
              <div className="mt-8 space-y-3">
                {laterWeeks.map((w) => (
                  <details key={w.to} className="group/week rounded-card border border-sand-line bg-sand-deep/40">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 sm:px-5 [&::-webkit-details-marker]:hidden">
                      <span className="text-lg font-bold text-ink">{prettyRange(w.from, w.to)}</span>
                      <span className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
                        {w.items.length} {w.items.length === 1 ? 'event' : 'events'}
                        <ChevronDown className="h-4 w-4 transition-transform group-open/week:rotate-180" aria-hidden />
                      </span>
                    </summary>
                    <div className="px-3 pb-4 sm:px-5">
                      <DayList items={w.items} />
                    </div>
                  </details>
                ))}
              </div>
            )}
            <p className="mt-4 text-sm text-ink-soft">
              Weekly classes and drop-ins are on{' '}
              <Link href="/today" className="font-semibold text-sun underline underline-offset-4">
                Today
              </Link>{' '}
              and{' '}
              <Link href="/this-weekend" className="font-semibold text-sun underline underline-offset-4">
                This Weekend
              </Link>{' '}
              on the days they run.
            </p>
          </section>
        )}
        {upcomingCount > 0 && (
          <section className="mb-16">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Every year</p>
                <h2 className="mt-2 text-3xl">Annual events coming up</h2>
              </div>
              <p className="font-bold text-xs uppercase tracking-widest text-ink-faint">
                Updated {longDate(EVENTS_VERIFIED)}
              </p>
            </div>
            <HappeningNext limit={6} />
          </section>
        )}
        <SubscribeCalendar className="mb-16" />

        {stories.length > 0 && (
          <section className="mb-16">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Our event picks</p>
                <h2 className="mt-2 text-3xl">Concerts, shows, hikes and more, checked with each organizer</h2>
              </div>
              <Link href="/news/category/events" className="text-sm font-bold text-teal hover:text-teal-deep">
                All event stories
              </Link>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((p) => (
                <li key={p.slug}>
                  <NewsCard post={p} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mb-8 flex items-center gap-4">
          <h2 className="text-3xl">The annual calendar</h2>
          <span className="h-px flex-1 bg-sand-line" />
        </div>

        <p className="font-bold text-xs uppercase tracking-widest text-ink-faint">
          {ANNUAL_EVENTS.length} recurring events, all year
        </p>
        <p className="mt-2 text-xs text-ink-faint">{HOTEL_LINK_NOTE}</p>

        <div className="mt-8 space-y-14">
          {grouped.map((group) => (
            <section key={group.month}>
              <div className="flex items-center gap-4">
                <h2 className="text-2xl">{group.month}</h2>
                <span className="h-px flex-1 bg-sand-line" />
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {group.events.map((event) => (
                  <article key={event.slug} className="card flex flex-col p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[0.65rem] uppercase tracking-widest text-sun">
                        {event.window}
                      </span>
                      {event.marquee && (
                        <span className="chip border-gold bg-gold/15 text-ink">Marquee</span>
                      )}
                    </div>
                    <h3 className="mt-3 text-xl leading-snug">{event.name}</h3>
                    <p className="mt-1 text-sm text-ink-faint">{event.where}</p>
                    {event.next && (
                      <p className="mt-3 inline-flex items-center rounded-full bg-sun/10 px-3 py-1 text-xs font-semibold text-sun-deep">
                        Confirmed: {formatEventDate(event.next)}
                        {event.next.detail ? ` · ${event.next.detail}` : ''}
                      </p>
                    )}
                    {!event.next && event.latest && (
                      <p className="mt-3 text-xs leading-relaxed text-ink-faint">{event.latest}</p>
                    )}
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{event.what}</p>
                    {event.why && (
                      <p className="mt-3 border-l-2 border-sun pl-3 text-sm italic leading-relaxed text-ink-soft">
                        {event.why}
                      </p>
                    )}
                    {event.source && (
                      <a
                        href={event.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sun hover:text-sun-deep"
                      >
                        Confirm dates at {event.source.label}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {(() => {
                      const stay = hotelsNearEvent(event.slug);
                      return stay ? <StayNearLink href={stay.href} label={`Hotels near ${stay.area}`} className="mt-3" /> : null;
                    })()}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-16 rounded-card border border-sand-line bg-white p-6 text-sm leading-relaxed text-ink-soft">
          <strong className="font-semibold text-ink">Running an event in El Paso?</strong>{' '}
          <Link href="/submit" className="text-sun underline underline-offset-4">
            Send us the details
          </Link>{' '}
          and we will look at adding it. Recurring events go in the annual calendar, and one-off dates go
          in the day-by-day list at the top.
        </div>
      </div>
    </>
  );
}
