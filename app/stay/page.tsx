import type { Metadata } from 'next';
import { BadgeCheck, Building2, ExternalLink, Footprints, MapPin as MapPinIcon, Navigation } from 'lucide-react';
import PageHero from '../components/PageHero';
import MapView, { type MapPin } from '../components/MapView';
import BookStay, { AFFILIATE_NOTE } from '../components/BookStay';
import BookingBox from '../components/BookingBox';
import { PartnerStayCard, PARTNER_NOTE } from '../components/PartnerStays';
import { EXPEDIA_FOR_STAY, PARTNER_AREAS, PARTNER_STAYS, partnerStay } from '../content/partner-stays';
import { STAYS, type Stay } from '../content/stays';
import { SITE } from '../content/site';
import { PINS } from '../content/pins';
import { getPhoto } from '../content/photos';
import { THINGS } from '../content/things-to-do';
import { mapsUrl, stay22CityUrl } from '../lib/links';
import { walkLabel, walkMinutes } from '../lib/geo';

export const metadata: Metadata = {
  title: 'Where to Stay in El Paso: The Best Downtown Hotels',
  description:
    'The downtown El Paso hotels worth booking, compared, plus hotels by part of town and vacation rentals for groups, with walking times and live prices.',
  alternates: { canonical: '/stay' },
};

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

export default function StayPage() {
  const downtown = STAYS.filter((s) => s.area === 'Downtown');
  const plazaPin = PINS['do/san-jacinto-plaza'];
  const farthest = Math.max(...downtown.map((s) => (pinFor(s) && plazaPin ? walkMinutes(pinFor(s)!, plazaPin) : 0)));
  const historic = STAYS.filter((s) => /\b(19[0-3]\d)\b/.test(s.blurb));
  const cityUrl = stay22CityUrl('stay_page_all');

  const mapPins: MapPin[] = [
    ...STAYS.flatMap((s) => {
      const p = pinFor(s);
      return p && s.area === 'Downtown'
        ? [{ key: `stay/${s.slug}`, group: 'stay' as const, name: s.name, kind: s.bestFor, href: `#${s.slug}`, address: p.matched, lat: p.lat, lng: p.lng }]
        : [];
    }),
    ...LANDMARKS.flatMap((slug) => {
      const p = PINS[`do/${slug}`];
      const t = THINGS.find((x) => x.slug === slug);
      return p && t ? [{ key: `do/${slug}`, group: 'do' as const, name: t.name, kind: t.kind, href: `/do/${slug}`, address: p.matched, lat: p.lat, lng: p.lng }] : [];
    }),
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Where to Stay in El Paso',
    url: `${SITE.url}/stay`,
    itemListElement: STAYS.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'Hotel', name: s.name, address: s.address, url: `${SITE.url}/stay#${s.slug}` },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero
        eyebrow="Where to Stay"
        title="Stay downtown. Walk to everything."
        dek="El Paso is a driving city, with one exception: downtown. Sleep in those few blocks and you can walk to the museums, a 1930 movie palace, the ballpark and most of the best restaurants in town. Here are the places worth booking, and who each one suits."
      >
        <p className="text-sm font-bold text-ink-soft">Jump to the one that fits:</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {STAYS.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="pill bg-white/80 hover:border-teal hover:text-teal">
              {s.bestFor}
            </a>
          ))}
        </div>
      </PageHero>

      <div className="container-custom py-14">
        {/* Why downtown */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl2 border border-sand-line bg-white p-6">
            <Footprints className="h-6 w-6 text-teal" />
            <p className="mt-3 font-extrabold">Everything is close</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Every downtown pick here is within about a {farthest}-minute walk of San Jacinto Plaza, the middle of downtown.
            </p>
          </div>
          <div className="rounded-xl2 border border-sand-line bg-white p-6">
            <Building2 className="h-6 w-6 text-teal" />
            <p className="mt-3 font-extrabold">Sleep in a landmark</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              {['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][historic.length] ?? historic.length} of these are in buildings from 1912 to 1930, restored rather than torn down.
            </p>
          </div>
          <div className="rounded-xl2 border border-sand-line bg-white p-6">
            <BadgeCheck className="h-6 w-6 text-teal" />
            <p className="mt-3 font-extrabold">Live prices, no markup</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Our buttons open live prices and open dates on a booking site. Looking is free, and we never add a fee.
            </p>
          </div>
        </div>

        {/* At a glance */}
        <section className="mt-14" aria-labelledby="glance">
          <h2 id="glance" className="text-2xl sm:text-3xl">
            At a glance
          </h2>
          <div className="mt-5 overflow-x-auto rounded-xl2 border border-sand-line bg-white">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="border-b border-sand-line bg-sand-deep text-xs uppercase tracking-wide text-ink-faint">
                <tr>
                  <th className="px-5 py-3 font-bold">Where</th>
                  <th className="px-5 py-3 font-bold">Best for</th>
                  <th className="px-5 py-3 font-bold">Price</th>
                  <th className="px-5 py-3 font-bold">To San Jacinto Plaza</th>
                </tr>
              </thead>
              <tbody>
                {STAYS.map((s) => {
                  const p = pinFor(s);
                  return (
                    <tr key={s.slug} className="border-b border-sand-line last:border-0">
                      <td className="px-5 py-3">
                        <a href={`#${s.slug}`} className="font-bold text-ink hover:text-teal">
                          {s.name}
                        </a>
                      </td>
                      <td className="px-5 py-3 text-ink-soft">{s.bestFor}</td>
                      <td className="px-5 py-3 font-bold text-ink-soft">{s.price}</td>
                      <td className="px-5 py-3 text-ink-soft">{s.area !== 'Downtown' ? 'A short drive' : p && plazaPin ? walkLabel(p, plazaPin) : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-ink-faint">
            Walking times are estimates from each address, a little longer than a straight line. Price marks are relative: $ is the
            cheapest here, $$$ the most.
          </p>
        </section>

        {/* The hotels */}
        <p className="mt-14 max-w-prose text-xs leading-relaxed text-ink-faint">
          The &ldquo;Check prices and dates&rdquo; buttons below are affiliate links. {AFFILIATE_NOTE}
        </p>
        <div className="mt-4 space-y-8">
          {STAYS.map((stay) => {
            const photo = getPhoto(`stay/${stay.slug}`);
            const w = walks(stay);
            return (
              <article
                key={stay.slug}
                id={stay.slug}
                className={`card scroll-mt-24 overflow-hidden ${photo ? 'grid md:grid-cols-[2fr_3fr]' : ''}`}
              >
                {photo && (
                  <figure className="relative min-h-[14rem] bg-sand-deep">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.src} alt={photo.alt} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                    <figcaption className="absolute bottom-0 left-0 right-0 bg-ink/60 px-3 py-1.5 text-[0.7rem] text-white">
                      Photo:{' '}
                      <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                        {photo.author}
                      </a>
                      , {photo.licenseUrl ? (
                        <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline">
                          {photo.license}
                        </a>
                      ) : (
                        photo.license
                      )}
                    </figcaption>
                  </figure>
                )}
                <div className="flex flex-col p-7 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-sun px-3 py-1 text-xs font-bold text-white">{stay.bestFor}</span>
                    <span className="chip">{stay.kind}</span>
                    <span className="ml-auto font-bold text-sm text-ink-faint" aria-label={`Price ${stay.price.length} of 3`}>
                      {stay.price}
                    </span>
                  </div>
                  <h2 className="mt-4 text-2xl leading-snug sm:text-3xl">{stay.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-faint">
                    <MapPinIcon className="h-3.5 w-3.5" /> {stay.address ?? stay.area}
                  </p>
                  <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">{stay.blurb}</p>
                  <ul className="mt-5 space-y-2">
                    {stay.why.map((x) => (
                      <li key={x} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                        <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sun" />
                        {x}
                      </li>
                    ))}
                  </ul>

                  {w.length > 0 && (
                    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Walking times">
                      {w.map((x) => (
                        <li key={x.slug} className="flex items-center gap-1.5 rounded-full bg-teal-soft px-3 py-1 text-xs font-bold text-teal-deep">
                          <Footprints className="h-3.5 w-3.5" /> {x.text} to {x.label}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                    {stay.bookable === false && stay.website ? (
                      <a
                        href={stay.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-base rounded-xl bg-teal text-white hover:bg-teal-deep"
                      >
                        See the trailers on Ardovino’s site <ExternalLink className="h-4 w-4" />
                      </a>
                    ) : (
                      <BookStay stay={stay} campaign="stay_page" className="px-6 py-3.5 text-base" />
                    )}
                    {expediaFor(stay) && (
                      <a
                        href={expediaFor(stay)}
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
                  {stay.bookable !== false && (
                    <p className="mt-2 text-xs text-ink-faint">Opens live prices and open dates. Looking is free.</p>
                  )}
                  {stay.note && (
                    <p className="mt-5 border-t border-sand-line pt-4 text-xs leading-relaxed text-ink-faint">{stay.note}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Map */}
        <section className="mt-16" aria-labelledby="stay-map">
          <h2 id="stay-map" className="text-2xl sm:text-3xl">
            How close it all is
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            The five downtown picks in black, with the plaza and two museums in teal. Tap a pin to jump to that hotel.
          </p>
          <div className="mt-5">
            <MapView pins={mapPins} heightClass="h-[24rem] sm:h-[30rem]" showLegend />
          </div>
        </section>

        {/* Beyond downtown: Expedia hotels and Vrbo rentals by area */}
        <section className="mt-16" aria-labelledby="by-area">
          <h2 id="by-area" className="text-2xl sm:text-3xl">
            More hotels, by part of town
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Not staying downtown? These are well-placed hotels in the rest of El Paso, grouped by where you will spend your time.
            Each one opens its own page on Expedia with live prices.
          </p>
          <p className="mt-3 max-w-prose text-xs leading-relaxed text-ink-faint">{PARTNER_NOTE}</p>
          <div className="mt-6 space-y-10">
            {PARTNER_AREAS.map((area) => {
              const hotels = PARTNER_STAYS.filter((s) => s.kind === 'hotel' && s.area === area.key && !EXPEDIA_FOR_STAY[s.id]);
              if (!hotels.length) return null;
              return (
                <div key={area.key} id={`area-${area.key}`} className="scroll-mt-24">
                  <h3 className="text-xl font-extrabold">{area.label}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{area.note}</p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {hotels.map((s) => (
                      <PartnerStayCard key={s.id} stay={s} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-16" aria-labelledby="rentals">
          <h2 id="rentals" className="text-2xl sm:text-3xl">
            Houses for groups and longer stays
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Coming with family, a team or a crowd for the Sun Bowl? A whole house can cost less per person than several hotel
            rooms, and you get a kitchen. Biggest first. Check the listing for fees, pet rules and house rules before you book.
          </p>
          <p className="mt-3 max-w-prose text-xs leading-relaxed text-ink-faint">{PARTNER_NOTE}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PARTNER_STAYS.filter((s) => s.kind === 'rental')
              .sort((a, b) => (b.sleeps ?? 0) - (a.sleeps ?? 0))
              .map((s) => (
                <PartnerStayCard key={s.id} stay={s} />
              ))}
          </div>
        </section>

        {/* Everything else */}
        <section className="mt-16 grid gap-6 md:grid-cols-2">
          {cityUrl && (
            <div className="rounded-xl2 border border-sand-line bg-white p-7">
              <p className="font-extrabold text-ink">Need something else?</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Near the airport, out by Fort Bliss or on the West Side by UTEP: see every hotel and rental in El Paso with live
                prices, and filter by area, price or reviews.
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
          {AFFILIATE_NOTE} You can always book direct with the hotel instead.
        </p>
      </div>
    </>
  );
}
