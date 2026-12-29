import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BadgeCheck, ChevronDown, Dices, HandPlatter, MapPin, Scale } from 'lucide-react';
import PageHero from '../components/PageHero';
import SponsorSlot from '../components/SponsorSlot';
import BestListLinks from '../components/BestListLinks';
import EatFinder, { type FinderPlace } from '../components/EatFinder';
import { inline } from '../components/Prose';
import { CITYWIDE, CRAVINGS, EAT_AREAS, MUST_TRIES, eatFaqs, type EatArea } from '../content/eat-guide';
import { EAT_CHECKED, MEAL_LABELS, PERK_LABELS, PLACES, getPlace, type Place } from '../content/places';
import { PINS } from '../content/pins';
import { SITE } from '../content/site';
import { longDate, mapsUrl } from '../lib/links';

// A sponsor card shows only inside its paid dates, so check the date every hour.
export const revalidate = 3600;

const TITLE = 'Where to Eat in El Paso: Best Local Restaurants & Tacos';
const DESCRIPTION =
  'Where to eat in El Paso, Texas: red chile enchiladas, tacos, mariscos, brisket and pan dulce, by part of town, plus a picker that chooses for you.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/eat' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE.url}/eat`,
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'elpaso.fyi' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/og-image.svg'] },
};

/** Plain text for the FAQ markup: [label](url) becomes label. */
const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

function areaOf(p: Place): EatArea | undefined {
  return EAT_AREAS.find((a) => a.zones.includes(p.zone));
}

/** Card width inside a swipeable row: most of the screen on a phone, a grid from large screens up. */
const SLIDE = 'w-[84%] shrink-0 snap-start sm:w-[46%] lg:w-auto';

function PlaceCard({ place }: { place: Place }) {
  const marks = [...place.meals.map((m) => MEAL_LABELS[m]), ...(place.perks ?? []).map((x) => PERK_LABELS[x])];
  return (
    <article className={`${SLIDE} flex flex-col rounded-xl2 border border-sand-line bg-white p-5`}>
      <div className="flex items-start justify-between gap-3">
        <span className="chip">{place.kind}</span>
        <span className="text-xs font-bold text-ink-faint">{place.price}</span>
      </div>
      <h3 className="mt-3 text-lg font-extrabold leading-snug">
        <Link href={`/eat/${place.slug}`} className="hover:text-teal">
          {place.name}
        </Link>
      </h3>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-faint">
        <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" /> {place.area}
      </p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{place.blurb}</p>
      {place.drinksOnly ? (
        <p className="mt-3 text-xs font-bold text-ink-faint">Drinks only, no kitchen of its own</p>
      ) : (
        marks.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Good for">
            {marks.map((m) => (
              <li key={m} className="rounded-full bg-sand-deep px-2.5 py-0.5 text-[0.7rem] font-bold text-ink-soft">
                {m}
              </li>
            ))}
          </ul>
        )
      )}
      <Link href={`/eat/${place.slug}`} className="mt-4 text-sm font-semibold text-sun hover:text-sun-deep">
        What to order →
      </Link>
    </article>
  );
}

function PlaceRow({ places, label }: { places: Place[]; label: string }) {
  return (
    <>
      {places.length > 1 && (
        <p className="mt-5 flex items-center justify-end gap-1 text-xs font-bold text-teal lg:hidden">
          Swipe for all {places.length} <ArrowRight className="h-3.5 w-3.5" />
        </p>
      )}
      <div
        className="-mx-5 mt-3 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0"
        aria-label={label}
      >
        {places.map((p) => (
          <PlaceCard key={p.slug} place={p} />
        ))}
      </div>
    </>
  );
}

export default function EatPage() {
  const food = PLACES.filter((p) => !p.drinksOnly);
  const finderPlaces: FinderPlace[] = food.map((p) => {
    const pin = PINS[`eat/${p.slug}`];
    return {
      slug: p.slug,
      name: p.name,
      kind: p.kind,
      area: p.zone === CITYWIDE ? '' : (areaOf(p)?.key ?? ''),
      areaText: p.area,
      price: p.price,
      meals: p.meals,
      perks: p.perks ?? [],
      blurb: p.blurb,
      ...(p.order ? { order: p.order } : {}),
      ...(p.canon ? { canon: true } : {}),
      want: CRAVINGS.filter((c) => c.test(p)).map((c) => c.key),
      maps: mapsUrl(p.name, p.zone === CITYWIDE ? undefined : p.address, p.city),
      ...(pin ? { lat: pin.lat, lng: pin.lng } : {}),
    };
  });
  const cravings = CRAVINGS.map(({ key, label }) => ({ key, label })).filter((c) => finderPlaces.some((p) => p.want.includes(c.key)));
  const areas = EAT_AREAS.map(({ key, name, id }) => ({ key, name, id }));
  const citywide = PLACES.filter((p) => p.zone === CITYWIDE);
  const faqs = eatFaqs(PLACES.length);

  const pageUrl = `${SITE.url}/eat`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
          { '@type': 'ListItem', position: 2, name: 'Where to Eat', item: pageUrl },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Where to eat in El Paso',
        url: pageUrl,
        numberOfItems: PLACES.length,
        itemListElement: PLACES.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': p.category === 'bar' || p.category === 'brewery' ? 'BarOrPub' : 'Restaurant',
            name: p.name,
            servesCuisine: p.kind,
            priceRange: p.price,
            url: `${pageUrl}/${p.slug}`,
            ...(p.address
              ? {
                  address: {
                    '@type': 'PostalAddress',
                    streetAddress: p.address,
                    addressLocality: p.city ?? 'El Paso',
                    addressRegion: p.zone === 'New Mexico' ? 'NM' : 'TX',
                    addressCountry: 'US',
                  },
                }
              : {}),
          },
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero
        eyebrow="Eat & Drink"
        title="Where to eat in El Paso"
        dek="Red chile enchiladas older than most of the city, rolled tacos in tomato broth, barbacoa on a Sunday morning and heirloom masa getting national attention. Can’t decide? Tell us what you feel like and we will pick a place for you."
      >
        <a href="#picker" className="btn-primary px-6 py-3.5 text-base">
          <Dices className="h-4 w-4" /> Pick a place for me
        </a>
        <p className="mt-6 text-sm font-bold text-ink-soft">Or jump to:</p>
        <nav aria-label="On this page" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <a href="#must-try" className="pill shrink-0 whitespace-nowrap bg-white/80 hover:border-teal hover:text-teal">
            What to eat here
          </a>
          {EAT_AREAS.map((a) => (
            <a key={a.id} href={`#${a.id}`} className="pill shrink-0 whitespace-nowrap bg-white/80 hover:border-teal hover:text-teal">
              {a.name}
            </a>
          ))}
          <a href="#questions" className="pill shrink-0 whitespace-nowrap bg-white/80 hover:border-teal hover:text-teal">
            Questions
          </a>
        </nav>
      </PageHero>

      <div className="container-custom py-12 sm:py-14">
        <SponsorSlot page="eat" className="mb-10" />

        <EatFinder places={finderPlaces} cravings={cravings} areas={areas} />
        <BestListLinks groups={['food', 'area']} className="mt-12" />

        {/* The dishes to come for */}
        <section id="must-try" className="mt-16 scroll-mt-24 border-t border-sand-line pt-12" aria-labelledby="must-try-h">
          <p className="eyebrow">Only in El Paso</p>
          <h2 id="must-try-h" className="mt-2 max-w-3xl text-2xl sm:text-3xl">
            What to eat in El Paso, and where to get it
          </h2>
          <p className="mt-3 max-w-prose leading-relaxed text-ink-soft">
            El Paso food is its own border thing, not the Mexican food of the interior and not the Tex-Mex of Dallas. These are the
            plates to come for.
          </p>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MUST_TRIES.map((m, i) => {
              const where = m.places.map(getPlace).filter((p): p is Place => Boolean(p));
              return (
                <li key={m.dish} className="flex flex-col rounded-xl2 border border-sand-line bg-white p-5">
                  <p className="text-[0.7rem] font-bold uppercase tracking-widest text-sun">No. {i + 1}</p>
                  <h3 className="mt-1 text-lg font-extrabold leading-snug">{m.dish}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{m.line}</p>
                  <p className="mt-3 text-sm">
                    <span className="font-bold text-ink">Get it at </span>
                    {where.map((p, j) => (
                      <span key={p.slug}>
                        {j > 0 && (j === where.length - 1 ? ' or ' : ', ')}
                        <Link href={`/eat/${p.slug}`} className="font-semibold text-sun hover:text-sun-deep">
                          {p.name}
                        </Link>
                      </span>
                    ))}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>

        {/* One section per part of town */}
        {EAT_AREAS.map((area, n) => {
          const here = PLACES.filter((p) => area.zones.includes(p.zone));
          if (!here.length) return null;
          const eats = here.filter((p) => !p.drinksOnly).length;
          return (
            <section key={area.id} id={area.id} className="mt-12 scroll-mt-24 border-t border-sand-line pt-10" aria-labelledby={`${area.id}-h`}>
              <p className="eyebrow">
                Part {n + 1} of {EAT_AREAS.length} · {here.length} {here.length === 1 ? 'place' : 'places'}
              </p>
              <h2 id={`${area.id}-h`} className="mt-2 max-w-3xl text-2xl sm:text-3xl">
                {area.heading}
              </h2>
              <p className="mt-3 max-w-prose leading-relaxed text-ink-soft">{area.intro}</p>
              {eats > 1 && (
                <a href={`?area=${area.key}#picker`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-teal hover:text-teal-deep">
                  <Dices className="h-4 w-4" /> Pick a place in {area.name} for me
                </a>
              )}
              <PlaceRow places={here} label={`Places to eat and drink: ${area.name}`} />
            </section>
          );
        })}

        {citywide.length > 0 && (
          <section id="eat-citywide" className="mt-12 scroll-mt-24 border-t border-sand-line pt-10" aria-labelledby="eat-citywide-h">
            <p className="eyebrow">All over town · {citywide.length} places</p>
            <h2 id="eat-citywide-h" className="mt-2 max-w-3xl text-2xl sm:text-3xl">
              Local names with rooms all over town
            </h2>
            <p className="mt-3 max-w-prose leading-relaxed text-ink-soft">
              These El Paso favorites have several locations, so there is one near wherever you are. The picker counts them in every part
              of town.
            </p>
            <PlaceRow places={citywide} label="Places with several locations" />
          </section>
        )}

        {/* Why trust this page */}
        <section className="mt-14 grid gap-3 sm:grid-cols-3" aria-label="How we pick">
          {[
            { Icon: BadgeCheck, t: 'Every place checked', d: `We checked that each place is open and its address is right. Each listing shows the day we checked it, and the latest check was ${longDate(EAT_CHECKED)}.` },
            { Icon: HandPlatter, t: 'Written by us', d: 'No paid rankings, no star ratings and no scraped reviews. Just places we would send a friend, and what to order. Sponsors are labeled and kept separate.' },
            { Icon: Scale, t: 'No hours or prices', d: 'They change, and a wrong hour wastes a drive. Price marks are relative: $ is cheap, $$$ is a splurge. Check before you go.' },
          ].map(({ Icon, t, d }) => (
            <div key={t} className="flex gap-3 rounded-xl2 border border-sand-line bg-white p-4">
              <Icon aria-hidden className="h-5 w-5 shrink-0 text-teal" />
              <div>
                <p className="text-sm font-extrabold">{t}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{d}</p>
              </div>
            </div>
          ))}
        </section>

        {/* FAQ */}
        <section id="questions" className="mt-16 scroll-mt-24" aria-labelledby="questions-h">
          <h2 id="questions-h" className="text-2xl sm:text-3xl">
            Questions about eating in El Paso
          </h2>
          <div className="mt-5 divide-y divide-sand-line rounded-xl2 border border-sand-line bg-white">
            {faqs.map((f, i) => (
              <details key={f.q} className="group px-5 py-4 sm:px-6" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-extrabold text-ink">
                  <h3 className="text-base font-extrabold leading-snug">{f.q}</h3>
                  <ChevronDown aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ink-faint transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-soft">{inline(f.a, `faq-${i}`)}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Plan the rest */}
        <section className="mt-16" aria-labelledby="plan-h">
          <h2 id="plan-h" className="text-2xl sm:text-3xl">
            Plan the rest of your trip
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { href: '/guides/tex-mex-crawl', label: 'The Tex-Mex and taco crawl', line: 'One big eating day, in the right order.' },
              { href: '/guides/first-48-hours-in-el-paso', label: 'Your first 48 hours in El Paso', line: 'A full weekend, hour by hour.' },
              { href: '/guides/downtown-on-foot', label: 'Downtown on foot', line: 'Half a day of plazas, murals and lunch.' },
              { href: '/stay', label: 'Where to stay', line: 'The right part of town for your trip.' },
              { href: '/plan', label: 'Plan my trip', line: 'Tell us your days and we build the plan.' },
              { href: '/map', label: 'The map', line: 'Every place we list, on one map.' },
            ].map((g) => (
              <li key={g.href}>
                <Link href={g.href} className="group flex h-full flex-col rounded-xl2 border border-sand-line bg-white p-5 hover:border-teal">
                  <span className="font-extrabold text-ink group-hover:text-teal">{g.label}</span>
                  <span className="mt-1 text-sm leading-relaxed text-ink-soft">{g.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-10 max-w-prose text-sm leading-relaxed text-ink-faint">
          Run a place we should know about, or see something out of date?{' '}
          <a href={`mailto:${SITE.email}`} className="text-sun underline underline-offset-4">
            Tell us
          </a>
          .
        </p>
      </div>
    </>
  );
}
