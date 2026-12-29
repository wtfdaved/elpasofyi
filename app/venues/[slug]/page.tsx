import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, MapPin, Ticket } from 'lucide-react';
import PageHero from '../../components/PageHero';
import Breadcrumbs from '../../components/Breadcrumbs';
import ShareBar from '../../components/ShareBar';
import PrintButton from '../../components/PrintButton';
import GameDayAlertBox from '../../components/GameDayAlertBox';
import WeekendDropSignup from '../../components/WeekendDropSignup';
import { PartnerStayPicks } from '../../components/PartnerStays';
import { VENUES, VENUES_CHECKED, alertShowing, getVenue } from '../../content/venues';
import { TEAMS } from '../../content/sports';
import { PLACES, type Place } from '../../content/places';
import { PINS } from '../../content/pins';
import { milesBetween } from '../../lib/nearby';
import { SITE } from '../../content/site';
import { longDate } from '../../lib/links';
import { elPasoDay } from '../../lib/weekend';

export function generateStaticParams() {
  return VENUES.map((v) => ({ slug: v.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const v = getVenue(slug);
  if (!v) return { title: 'Not found' };
  const title = `${v.short}: Bag Policy, Parking & Tickets`;
  const description = `Going to ${v.short}? The clear bag rule, cash or card, re-entry, kids’ tickets, where to park and where to buy tickets, from the venue’s own rules.`;
  return {
    title,
    description,
    alternates: { canonical: `/venues/${v.slug}` },
    openGraph: { title, description, url: `${SITE.url}/venues/${v.slug}`, type: 'website', siteName: SITE.name },
  };
}

/** The closest listed places to eat, by straight-line distance from a pin. */
function eatsNear(key: string | undefined, max = 4): Place[] {
  const from = key ? PINS[key] : undefined;
  if (!from) return [];
  return PLACES.map((p) => ({ p, pin: PINS[`eat/${p.slug}`] }))
    .filter((x) => x.pin && milesBetween(from, x.pin) <= 1.5)
    .sort((a, b) => milesBetween(from, a.pin!) - milesBetween(from, b.pin!))
    .slice(0, max)
    .map((x) => x.p);
}

export default async function VenuePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getVenue(slug);
  if (!v) notFound();
  const eats = eatsNear(v.eatNear);
  const teams = TEAMS.filter((t) => v.teams?.includes(t.id));
  const others = VENUES.filter((x) => x.slug !== v.slug);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'EventVenue',
    name: v.name,
    url: `${SITE.url}/venues/${v.slug}`,
    address: v.address,
    sameAs: v.officialUrl,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero eyebrow={`Venue guide · ${v.area}`} title={v.name} dek={v.hosts}>
        <p className="flex items-start gap-2 text-sm text-ink-soft">
          <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-sun" /> {v.address}
        </p>
        {v.size && <p className="mt-1 text-sm text-ink-soft">{v.size}</p>}
      </PageHero>

      <div className="container-custom py-10 sm:py-12">
        <Breadcrumbs items={[{ label: 'Venue guide', href: '/venues' }, { label: v.short }]} className="mb-6" />
        <div className="flex flex-wrap items-center gap-4">
          <ShareBar path={`/venues/${v.slug}`} title={`${v.short}: bags, parking and tickets`} />
          <PrintButton label="Print or save as PDF" />
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0 max-w-prose">
            {alertShowing(v.alert, elPasoDay(new Date())) && <GameDayAlertBox alert={v.alert!} className="mb-8" />}
            <section className="rounded-xl2 border-l-4 border-sun bg-white p-5">
              <h2 className="font-heading text-lg">What people get wrong</h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-soft">
                {v.heads.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </section>

            <h2 className="mt-10 text-2xl">At the door</h2>
            {v.alert && <p className="mt-1 text-sm font-semibold text-sun-deep">{v.alert.usualLabel.replace('The rest of this page is', 'These are')}</p>}
            <dl className="mt-4 space-y-4">
              {v.rules.map((r) => (
                <div key={r.label}>
                  <dt className="font-bold text-ink">{r.label}</dt>
                  <dd className="mt-1 leading-relaxed text-ink-soft">{r.text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-ink-faint">
              Rules can change for a single event. The event page and{' '}
              <a href={v.officialUrl} target="_blank" rel="noopener noreferrer" className="text-sun underline underline-offset-4">
                {v.officialLabel}
              </a>{' '}
              have the final word.
            </p>

            <h2 className="mt-10 text-2xl">Parking</h2>
            {v.alert && <p className="mt-1 text-sm font-semibold text-sun-deep">{v.alert.usualLabel.replace('The rest of this page is', 'These are')}</p>}
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink-soft">
              {v.parking.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>

            <h2 className="mt-10 flex items-center gap-2 text-2xl">
              <Ticket aria-hidden className="h-5 w-5 text-sun" /> Tickets
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink-soft">
              {v.tickets.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>

            <h2 className="mt-10 text-2xl">Accessibility</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink-soft">
              {v.access.map((a) => (
                <li key={a}>{a}</li>
              ))}
              {v.accessNote && (
                <li>
                  {v.accessNote.text}{' '}
                  <a href={v.accessNote.url} target="_blank" rel="noopener noreferrer" className="text-sun underline underline-offset-4 hover:text-sun-deep">
                    {v.accessNote.linkLabel}
                  </a>{' '}
                  {v.accessNote.after}
                </li>
              )}
            </ul>

            {eats.length > 0 && (
              <section className="mt-12">
                <h2 className="text-2xl">Eat before the show</h2>
                <p className="mt-1 text-sm text-ink-soft">Close by, from our list.</p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {eats.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/eat/${p.slug}`} className="card-hover block h-full p-4">
                        <span className="font-bold text-ink">{p.name}</span>
                        <span className="mt-0.5 block text-xs text-ink-faint">
                          {p.kind} · {p.area}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {v.stayIds.length > 0 && (
              <section className="mt-12">
                <h2 className="text-2xl">Staying the night?</h2>
                <PartnerStayPicks ids={v.stayIds} title={`Hotels and stays near ${v.short}`} />
                <p className="mt-4 text-sm">
                  <Link href="/stay" className="font-semibold text-sun hover:text-sun-deep">
                    Every hotel and house we list →
                  </Link>
                </p>
              </section>
            )}

            <footer className="mt-14 border-t border-sand-line pt-6">
              <p className="font-bold text-xs uppercase tracking-widest text-ink-faint">Checked {longDate(VENUES_CHECKED)}</p>
              <h2 className="mt-5 font-heading text-lg">Sources</h2>
              <ul className="mt-3 space-y-2">
                {[...(v.alert?.sources ?? []), ...v.sources].map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-sun hover:text-sun-deep">
                      {s.label} <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </footer>
            <WeekendDropSignup className="mt-14" />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {teams.length > 0 && (
              <div className="card p-6">
                <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Plays here</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {teams.map((t) => (
                    <li key={t.id}>
                      <Link href={`/sports#${t.id}`} className="font-semibold text-ink hover:text-sun">
                        {t.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {v.doHref && (
              <Link href={v.doHref} className="card-hover block p-6">
                <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">On our list</p>
                <p className="mt-2 font-heading text-lg text-ink">Why it is worth a visit →</p>
              </Link>
            )}
            <div className="card p-6">
              <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Other venues</p>
              <ul className="mt-3 space-y-2 text-sm">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/venues/${o.slug}`} className="text-ink-soft hover:text-sun">
                      {o.short}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
