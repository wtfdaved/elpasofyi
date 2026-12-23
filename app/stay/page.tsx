import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ChevronDown,
  ExternalLink,
  Footprints,
  MapPin as MapPinIcon,
  Navigation,
  Users,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import MapView, { type MapPin } from '../components/MapView';
import BookStay, { AFFILIATE_NOTE } from '../components/BookStay';
import BookingBox from '../components/BookingBox';
import { inline } from '../components/Prose';
import { PartnerStayCard } from '../components/PartnerStays';
import { EXPEDIA_FOR_STAY, PARTNER_STAYS, partnerStay, type PartnerStay } from '../content/partner-stays';
import { QUICK_PICKS, STAY_AREAS, stayFaqs, type StayArea } from '../content/stay-guide';
import { STAYS, type Stay } from '../content/stays';
import { SITE } from '../content/site';
import { PINS } from '../content/pins';
import { getPhoto } from '../content/photos';
import { THINGS } from '../content/things-to-do';
import { mapsUrl, stay22CityUrl } from '../lib/links';
import { walkLabel, walkMinutes } from '../lib/geo';

const TITLE = 'Where to Stay in El Paso: Best Areas and Hotels';
const DESCRIPTION =
  'Where to stay in El Paso, area by area: downtown for a first visit, UTEP for the Sun Bowl, the airport for early flights, and houses for groups.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/stay' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE.url}/stay`,
    siteName: SITE.name,
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'elpaso.fyi' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/og-image.svg'] },
};

/** One note for every booking button on the page: Stay22 (Booking.com), Expedia and Vrbo. */
const BOOKING_NOTE =
  'The booking buttons below are affiliate links to Booking.com (through Stay22), Expedia and Vrbo. If you book, we may earn a commission at no cost to you. It never changes which places we list.';

/** The downtown spots each hotel's walking times are measured to. All three are pinned in pins.ts. */
const LANDMARKS = ['san-jacinto-plaza', 'el-paso-museum-of-history', 'mexican-american-cultural-center'] as const;
const LANDMARK_LABEL: Record<(typeof LANDMARKS)[number], string> = {
  'san-jacinto-plaza': 'San Jacinto Plaza',
  'el-paso-museum-of-history': 'Museum of History',
  'mexican-american-cultural-center': 'the Cultural Center',
};

/** The Expedia creator link for a STAYS card, where we have one. */
function expediaFor(stay: Stay) {
  const id = Object.keys(EXPEDIA_FOR_STAY).find((k) => EXPEDIA_FOR_STAY[k] === stay.slug);
  return id ? partnerStay(id)?.url : undefined;
}

function pinFor(stay: Stay) {
  return PINS[`stay/${stay.slug}`];
}

function walks(stay: Stay) {
  const from = pinFor(stay);
  if (!from || stay.area !== 'Downtown') return [];
  return LANDMARKS.flatMap((slug) => {
    const to = PINS[`do/${slug}`];
    return to ? [{ slug, label: LANDMARK_LABEL[slug], text: walkLabel(from, to), minutes: walkMinutes(from, to) }] : [];
  });
}

/** The hand-written stays (stays.ts) that belong to an area of the guide. */
function featuredFor(area: StayArea): Stay[] {
  if (area.key === 'downtown') return STAYS.filter((s) => s.area === 'Downtown');
  if (area.key === 'sunland') return STAYS.filter((s) => s.area.startsWith('Sunland Park'));
  return [];
}

/** Expedia hotels and Vrbo houses in an area, leaving out the four that already have a full card. */
function partnersFor(area: StayArea, kind: PartnerStay['kind']) {
  if (area.key === 'sunland') return [];
  const list = PARTNER_STAYS.filter((s) => s.area === area.key && s.kind === kind && !EXPEDIA_FOR_STAY[s.id]);
  return kind === 'rental' ? list.sort((a, b) => (b.sleeps ?? 0) - (a.sleeps ?? 0)) : list;
}

/** Plain text for the FAQ markup: [label](url) becomes label. */
const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

/** A full card for a hotel we wrote up ourselves, with walking times and both booking links. */
function StayFeature({ stay }: { stay: Stay }) {
  const photo = getPhoto(`stay/${stay.slug}`);
  const w = walks(stay);
  const expedia = expediaFor(stay);
  return (
    <article id={stay.slug} className={`card scroll-mt-24 overflow-hidden ${photo ? 'grid md:grid-cols-[2fr_3fr]' : ''}`}>
      {photo && (
        <figure className="relative min-h-[14rem] bg-sand-deep">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt={photo.alt} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
          <figcaption className="absolute bottom-0 left-0 right-0 bg-ink/60 px-3 py-1.5 text-[0.7rem] text-white">
            Photo:{' '}
            <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
              {photo.author}
            </a>
            ,{' '}
            {photo.licenseUrl ? (
              <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline">
                {photo.license}
              </a>
            ) : (
              photo.license
            )}
          </figcaption>
        </figure>
      )}
      <div className="flex flex-col p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-sun px-3 py-1 text-xs font-bold text-white">{stay.bestFor}</span>
          <span className="chip">{stay.kind}</span>
          <span className="ml-auto text-sm font-bold text-ink-faint" aria-label={`Price ${stay.price.length} of 3`}>
            {stay.price}
          </span>
        </div>
        <h3 className="mt-4 text-2xl leading-snug">{stay.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-faint">
          <MapPinIcon className="h-3.5 w-3.5" /> {stay.address ?? stay.area}
        </p>
        <p className="mt-4 leading-relaxed text-ink-soft">{stay.blurb}</p>
        <ul className="mt-4 space-y-2">
          {stay.why.map((x) => (
            <li key={x} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
              <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sun" />
              {x}
            </li>
          ))}
        </ul>

        {w.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Walking times">
            {w.map((x) => (
              <li key={x.slug} className="flex items-center gap-1.5 rounded-full bg-teal-soft px-3 py-1 text-xs font-bold text-teal-deep">
                <Footprints className="h-3.5 w-3.5" /> {x.text} to {x.label}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          {stay.bookable === false && stay.website ? (
            <a href={stay.website} target="_blank" rel="noopener noreferrer" className="btn-base rounded-xl bg-teal text-white hover:bg-teal-deep">
              See the trailers on Ardovino’s site <ExternalLink className="h-4 w-4" />
            </a>
          ) : (
            <BookStay stay={stay} campaign="stay_page" className="px-6 py-3.5 text-base" />
          )}
          {expedia && (
            <a
              href={expedia}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-teal"
            >
              <ExternalLink className="h-4 w-4" /> Or see it on Expedia
            </a>
          )}
          <a
            href={mapsUrl(stay.name, stay.address)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-teal"
          >
            <Navigation className="h-4 w-4" /> Directions
          </a>
        </div>
        {stay.bookable !== false && <p className="mt-2 text-xs text-ink-faint">Opens live prices and open dates. Looking is free.</p>}
        {stay.note && <p className="mt-5 border-t border-sand-line pt-4 text-xs leading-relaxed text-ink-faint">{stay.note}</p>}
      </div>
    </article>
  );
}

export default function StayPage() {
  const downtown = STAYS.filter((s) => s.area === 'Downtown');
  const plazaPin = PINS['do/san-jacinto-plaza'];
  const farthest = Math.max(...downtown.map((s) => (pinFor(s) && plazaPin ? walkMinutes(pinFor(s)!, plazaPin) : 0)));
  const faqs = stayFaqs(farthest);
  const rentals = PARTNER_STAYS.filter((s) => s.kind === 'rental').sort((a, b) => (b.sleeps ?? 0) - (a.sleeps ?? 0));
  const areaName = (key: string) => STAY_AREAS.find((a) => a.key === key)?.name ?? key;
  const cityUrl = stay22CityUrl('stay_page_all');

  const mapPins: MapPin[] = [
    ...downtown.flatMap((s) => {
      const p = pinFor(s);
      return p ? [{ key: `stay/${s.slug}`, group: 'stay' as const, name: s.name, kind: s.bestFor, href: `#${s.slug}`, address: p.matched, lat: p.lat, lng: p.lng }] : [];
    }),
    ...LANDMARKS.flatMap((slug) => {
      const p = PINS[`do/${slug}`];
      const t = THINGS.find((x) => x.slug === slug);
      return p && t ? [{ key: `do/${slug}`, group: 'do' as const, name: t.name, kind: t.kind, href: `/do/${slug}`, address: p.matched, lat: p.lat, lng: p.lng }] : [];
    }),
  ];

  const pageUrl = `${SITE.url}/stay`;
  const lodging = [
    ...STAYS.map((s) => ({
      '@type': 'Hotel',
      name: s.name,
      url: `${pageUrl}#${s.slug}`,
      ...(s.address ? { address: s.address } : {}),
    })),
    ...PARTNER_STAYS.filter((s) => !EXPEDIA_FOR_STAY[s.id]).map((s) => ({
      '@type': s.kind === 'rental' ? 'LodgingBusiness' : 'Hotel',
      name: s.name,
      url: `${pageUrl}#${s.id}`,
    })),
  ];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
          { '@type': 'ListItem', position: 2, name: 'Where to Stay', item: pageUrl },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Where to stay in El Paso',
        url: pageUrl,
        numberOfItems: lodging.length,
        itemListElement: lodging.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: plain(f.a) },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero
        eyebrow="Where to Stay"
        title="Where to stay in El Paso"
        dek="For a first visit, stay downtown. It is the one part of El Paso you can see on foot, with the museums, the Plaza Theatre, the ballpark and the walking bridge to Juárez a few blocks apart. Here is who every other part of town suits, and the hotels and houses we would book in each."
      >
        <p className="text-sm font-bold text-ink-soft">Jump to a part of town:</p>
        <nav aria-label="Parts of town" className="mt-3 flex flex-wrap gap-2">
          {STAY_AREAS.map((a) => (
            <a key={a.id} href={`#${a.id}`} className="pill bg-white/80 hover:border-teal hover:text-teal">
              {a.name}
            </a>
          ))}
          <a href="#rentals" className="pill bg-white/80 hover:border-teal hover:text-teal">
            Houses for groups
          </a>
          <a href="#questions" className="pill bg-white/80 hover:border-teal hover:text-teal">
            Questions
          </a>
        </nav>
      </PageHero>

      <div className="container-custom py-12 sm:py-14">
        {/* Quick picks */}
        <section aria-labelledby="picks">
          <h2 id="picks" className="text-2xl sm:text-3xl">
            The short answer: our pick for every kind of trip
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_PICKS.map((p) => (
              <li key={p.label}>
                <a href={p.href} className="group flex h-full flex-col rounded-xl2 border border-sand-line bg-white p-5 hover:border-teal">
                  <span className="text-[0.7rem] font-bold uppercase tracking-widest text-sun">{p.label}</span>
                  <span className="mt-1.5 font-extrabold text-ink group-hover:text-teal">{p.name}</span>
                  <span className="mt-1 flex-1 text-sm leading-relaxed text-ink-soft">{p.line}</span>
                  <span className="mt-3 flex items-center gap-1 text-xs font-bold text-teal">
                    See it below <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Areas compared */}
        <section className="mt-14" aria-labelledby="areas">
          <h2 id="areas" className="text-2xl sm:text-3xl">
            The best areas to stay in El Paso, compared
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            El Paso is about 25 miles end to end, so where you sleep decides how much you drive. Pick the part of town closest to
            what you came for.
          </p>
          <div className="mt-5 overflow-x-auto rounded-xl2 border border-sand-line bg-white">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="border-b border-sand-line bg-sand-deep text-xs uppercase tracking-wide text-ink-faint">
                <tr>
                  <th scope="col" className="px-5 py-3 font-bold">Area</th>
                  <th scope="col" className="px-5 py-3 font-bold">Best for</th>
                  <th scope="col" className="px-5 py-3 font-bold">Getting around</th>
                  <th scope="col" className="px-5 py-3 font-bold">Places listed</th>
                </tr>
              </thead>
              <tbody>
                {STAY_AREAS.map((a) => {
                  const count = featuredFor(a).length + partnersFor(a, 'hotel').length + partnersFor(a, 'rental').length;
                  return (
                    <tr key={a.id} className="border-b border-sand-line last:border-0">
                      <th scope="row" className="px-5 py-3 font-bold">
                        <a href={`#${a.id}`} className="text-ink hover:text-teal">
                          {a.name}
                        </a>
                      </th>
                      <td className="px-5 py-3 text-ink-soft">{a.bestFor}</td>
                      <td className="px-5 py-3 text-ink-soft">{a.around}</td>
                      <td className="px-5 py-3 text-ink-soft">{count}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* One section per part of town, with its stays */}
        {STAY_AREAS.map((area) => {
          const featured = featuredFor(area);
          const hotels = partnersFor(area, 'hotel');
          const houses = partnersFor(area, 'rental');
          return (
            <section key={area.id} id={area.id} className="mt-16 scroll-mt-24 border-t border-sand-line pt-12" aria-labelledby={`${area.id}-h`}>
              <h2 id={`${area.id}-h`} className="max-w-3xl text-2xl sm:text-3xl">
                {area.heading}
              </h2>
              <p className="mt-3 max-w-prose text-[1.05rem] leading-relaxed text-ink-soft">{area.intro}</p>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl2 border border-sand-line bg-white p-5">
                  <p className="font-extrabold text-ink">Stay here for</p>
                  <ul className="mt-3 space-y-2">
                    {area.goodFor.map((g) => (
                      <li key={g} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                        <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sun" />
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl2 border border-sand-line bg-white p-5">
                  <p className="font-extrabold text-ink">Close by</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {area.nearby.map((n) => (
                      <li key={n.href}>
                        <Link href={n.href} className="chip hover:border-teal hover:text-teal">
                          {n.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm text-ink-soft">
                    <span className="font-bold text-ink">Getting around:</span> {area.around}.{' '}
                    {area.neighborhoods.map((n, i) => (
                      <span key={n.href}>
                        {i === 0 ? 'More on ' : i === area.neighborhoods.length - 1 ? ' and ' : ', '}
                        <Link href={n.href} className="font-semibold text-sun hover:text-sun-deep">
                          {n.label}
                        </Link>
                      </span>
                    ))}
                    .
                  </p>
                </div>
              </div>

              <p className="mt-8 max-w-prose text-xs leading-relaxed text-ink-faint">{BOOKING_NOTE}</p>

              {featured.length > 0 && (
                <div className="mt-4 space-y-6">
                  {featured.map((s) => (
                    <StayFeature key={s.slug} stay={s} />
                  ))}
                </div>
              )}

              {area.key === 'downtown' && (
                <div className="mt-8">
                  <h3 className="text-xl font-extrabold">How close it all is</h3>
                  <p className="mt-1 max-w-2xl text-sm text-ink-soft">
                    The downtown picks above, with the plaza and two museums. Tap a pin to jump to that hotel.
                  </p>
                  <div className="mt-4">
                    <MapView pins={mapPins} heightClass="h-[20rem] sm:h-[28rem]" showLegend />
                  </div>
                  <p className="mt-2 text-xs text-ink-faint">
                    Walking times are estimates from each address, a little longer than a straight line. Price marks are relative: $
                    is the cheapest of our downtown picks, $$$ the most.
                  </p>
                </div>
              )}

              {hotels.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xl font-extrabold">{featured.length ? `More ${area.name.toLowerCase()} hotels` : `Hotels in ${area.name === 'Airport' ? 'the airport area' : area.name}`}</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {hotels.map((s) => (
                      <PartnerStayCard key={s.id} stay={s} anchor />
                    ))}
                  </div>
                </div>
              )}

              {houses.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xl font-extrabold">{houses.length === 1 ? 'A house to rent here' : 'Houses to rent here'}</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {houses.map((s) => (
                      <PartnerStayCard key={s.id} stay={s} anchor />
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}

        {/* Houses compared */}
        <section id="rentals" className="mt-16 scroll-mt-24 border-t border-sand-line pt-12" aria-labelledby="rentals-h">
          <h2 id="rentals-h" className="text-2xl sm:text-3xl">
            Vacation rentals in El Paso for families and groups
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Coming with family, a team or a crowd for the Sun Bowl? A whole house gives everyone a kitchen and a place to sit
            together. Here are all {rentals.length} houses on this page, biggest first. Check each listing for cleaning fees, pet rules
            and house rules before you book.
          </p>
          <div className="mt-5 overflow-x-auto rounded-xl2 border border-sand-line bg-white">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="border-b border-sand-line bg-sand-deep text-xs uppercase tracking-wide text-ink-faint">
                <tr>
                  <th scope="col" className="px-5 py-3 font-bold">House</th>
                  <th scope="col" className="px-5 py-3 font-bold">Sleeps</th>
                  <th scope="col" className="px-5 py-3 font-bold">Area</th>
                  <th scope="col" className="px-5 py-3 font-bold">Good for</th>
                </tr>
              </thead>
              <tbody>
                {rentals.map((s) => (
                  <tr key={s.id} className="border-b border-sand-line last:border-0">
                    <th scope="row" className="px-5 py-3 font-bold">
                      <a href={`#${s.id}`} className="text-ink hover:text-teal">
                        {s.name}
                      </a>
                    </th>
                    <td className="px-5 py-3 text-ink-soft">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" /> {s.sleeps}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-ink-soft">{areaName(s.area)}</td>
                    <td className="px-5 py-3 text-ink-soft">{s.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-ink-faint">Each name jumps to the house in its part of town, with its Vrbo button.</p>
        </section>

        {/* Why trust this page */}
        <section className="mt-16 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl2 border border-sand-line bg-white p-6">
            <BadgeCheck className="h-6 w-6 text-teal" />
            <p className="mt-3 font-extrabold">Every place checked</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              We opened every listing on this page and only wrote what it showed: pools, breakfast, shuttles, pets and how many a
              house sleeps.
            </p>
          </div>
          <div className="rounded-xl2 border border-sand-line bg-white p-6">
            <Footprints className="h-6 w-6 text-teal" />
            <p className="mt-3 font-extrabold">Picked by part of town</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              El Paso is big. We group stays by where you will spend your days, so you are not driving across town twice a day.
            </p>
          </div>
          <div className="rounded-xl2 border border-sand-line bg-white p-6">
            <Building2 className="h-6 w-6 text-teal" />
            <p className="mt-3 font-extrabold">Live prices, no markup</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Our buttons open live prices and open dates on Booking.com, Expedia or Vrbo. Looking is free, and we never add a fee.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section id="questions" className="mt-16 scroll-mt-24" aria-labelledby="questions-h">
          <h2 id="questions-h" className="text-2xl sm:text-3xl">
            Questions about where to stay in El Paso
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
              { href: '/guides/first-48-hours-in-el-paso', label: 'Your first 48 hours in El Paso', line: 'A full weekend, hour by hour.' },
              { href: '/guides/getting-around-el-paso', label: 'Getting around El Paso', line: 'The airport bus, Brio, the streetcar and the bridge.' },
              { href: '/guides/crossing-into-juarez', label: 'Crossing into Juárez on foot', line: 'What to bring, and what not to bring back.' },
              { href: '/guides/weather-and-when-to-visit', label: 'Weather and when to visit', line: 'What each season is like here.' },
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

        {/* Everything else */}
        <p className="mt-16 max-w-prose text-xs leading-relaxed text-ink-faint">
          Both buttons below are affiliate links to Booking.com, through Stay22. {AFFILIATE_NOTE}
        </p>
        <section className="mt-4 grid gap-6 md:grid-cols-2">
          {cityUrl && (
            <div className="rounded-xl2 border border-sand-line bg-white p-7">
              <p className="font-extrabold text-ink">Not seeing what you need?</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                See every hotel and rental in El Paso with live prices, and filter by area, price or reviews.
              </p>
              <a
                href={cityUrl}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="btn-base mt-4 rounded-xl bg-teal text-white hover:bg-teal-deep"
              >
                See every El Paso stay <ExternalLink className="h-4 w-4" />
              </a>
              <p className="mt-3 text-xs text-ink-faint">Opens Booking.com. We may earn a commission at no cost to you.</p>
            </div>
          )}
          <BookingBox kind="cars" campaign="stay_page" />
        </section>

        <p className="mt-10 max-w-prose text-sm leading-relaxed text-ink-faint">
          You can always book direct with the hotel instead. Prices and open dates are on the booking sites, not here, because they
          change by the day.
        </p>
      </div>
    </>
  );
}
