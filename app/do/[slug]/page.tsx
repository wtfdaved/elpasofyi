import type { Metadata } from 'next';
import SaveButton from '../../components/SaveButton';
import BookingBox from '../../components/BookingBox';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, Map, MapPin } from 'lucide-react';
import Breadcrumbs from '../../components/Breadcrumbs';
import ShareBar from '../../components/ShareBar';
import { DO_LABELS, THINGS, THINGS_VERIFIED, getThing } from '../../content/things-to-do';
import { SITE } from '../../content/site';
import PagePhoto from '../../components/PagePhoto';
import { getPhoto } from '../../content/photos';
import { longDate, prettyHost, thingMapsUrl } from '../../lib/links';
import { listsForThing } from '../../content/best-lists';
import PrintButton from '../../components/PrintButton';

export function generateStaticParams() {
  return THINGS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const thing = getThing(slug);
  if (!thing) return { title: 'Not found' };
  return {
    // A day trip outside the city names its own town, framed as a trip from El Paso.
    title: thing.mapsCity
      ? `${thing.name}, ${thing.mapsCity}, ${thing.mapsState ?? 'TX'} — day trip from El Paso`
      : `${thing.name} — ${thing.kind} in El Paso`,
    description: thing.blurb,
    alternates: { canonical: `/do/${thing.slug}` },
  };
}

export default async function ThingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const thing = getThing(slug);
  if (!thing) notFound();

  const related = THINGS.filter((t) => t.category === thing.category && t.slug !== thing.slug).slice(0, 3);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name: thing.name,
    description: thing.blurb,
    url: `${SITE.url}/do/${thing.slug}`,
    ...(thing.website ? { sameAs: thing.website } : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: thing.mapsCity ?? 'El Paso',
      addressRegion: thing.mapsState ?? 'TX',
      addressCountry: 'US',
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <article className="container-custom py-12 sm:py-16">
        <Breadcrumbs items={[{ label: 'Things to Do', href: '/do' }, { label: thing.name }]} />

        <header className="mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip chip-active">{DO_LABELS[thing.category]}</span>
            <span className="chip">{thing.kind}</span>
            {thing.cost && <span className="chip">{thing.cost}</span>}
          </div>
          <h1 className="mt-5 text-4xl sm:text-5xl">{thing.name}</h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-ink-faint">
            <MapPin className="h-4 w-4" /> {thing.area}
          </p>
          <p className="mt-6 text-lg leading-relaxed text-ink-soft">{thing.blurb}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <SaveButton id={`do/${thing.slug}`} name={thing.name} />
            <ShareBar path={`/do/${thing.slug}`} title={thing.name} />
            <PrintButton label="Print" />
          </div>
        </header>

        <PagePhoto photo={getPhoto(`do/${thing.slug}`)} />

        <div className="mt-12 grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="text-2xl">Why go</h2>
            <ul className="mt-4 space-y-3">
              {thing.why.map((reason) => (
                <li key={reason} className="flex gap-3 text-[1.0625rem] leading-relaxed text-ink-soft">
                  <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sun" />
                  {reason}
                </li>
              ))}
            </ul>

            {thing.planning && thing.planning.length > 0 && (
              <>
                <h2 className="mt-10 text-2xl">Planning notes</h2>
                <ul className="mt-4 space-y-3">
                  {thing.planning.map((p) => (
                    <li key={p} className="flex gap-3 text-[1.0625rem] leading-relaxed text-ink-soft">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                      {p}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <aside className="space-y-6">
            <div className="card p-6">
              <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Find it</p>
              <p className="mt-2 text-sm leading-relaxed text-ink">{thing.area}</p>
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={thingMapsUrl(thing)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-sun hover:text-sun-deep"
                >
                  <Map className="h-4 w-4" /> Open in Maps
                </a>
                {thing.website && (
                  <a
                    href={thing.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-sun hover:text-sun-deep"
                  >
                    <ExternalLink className="h-4 w-4" /> {prettyHost(thing.website)}
                  </a>
                )}
              </div>
            </div>

            <BookingBox kind="tours" campaign="do_page" />

            {thing.note && (
              <div className="rounded-card border-l-4 border-chile bg-white p-6">
                <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-chile">Heads up</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{thing.note}</p>
              </div>
            )}
            <div className="card p-6">
              <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Tags</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {thing.tags.map((tag) => (
                  <span key={tag} className="chip">{tag}</span>
                ))}
              </div>
            </div>
            <div className="card p-6">
              <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Before you go</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Checked {longDate(thing.verified ?? THINGS_VERIFIED)}. Seasons, fees and hours change — confirm with the
                park, museum or venue.{' '}
                <a href={`mailto:${SITE.email}`} className="text-sun underline underline-offset-4">
                  Send a correction
                </a>
                .
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Run {thing.name}?{' '}
                <Link href={`/badge/do/${thing.slug}`} className="font-semibold text-sun underline underline-offset-4">
                  Get your free Featured badge
                </Link>
                .
              </p>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-sand-line pt-10">
            <h2 className="text-2xl">More {DO_LABELS[thing.category].toLowerCase()}</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/do/${r.slug}`} className="card-hover p-6">
                  <h3 className="text-lg leading-snug">{r.name}</h3>
                  <p className="mt-2 text-sm text-ink-soft">{r.blurb}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
        {listsForThing(thing).length > 0 && (
          <section className="mt-12 border-t border-sand-line pt-8" aria-labelledby="lists-h">
            <h2 id="lists-h" className="text-xl">On these lists</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {listsForThing(thing).map((l) => (
                <li key={l.slug}>
                  <Link href={`/best/${l.slug}`} className="chip hover:border-sun hover:text-sun">
                    {l.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </>
  );
}
