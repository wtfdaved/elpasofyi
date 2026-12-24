import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '../components/PageHero';
import { GUIDES } from '../content/guides';
import { GUIDES_ES } from '../content/guides-es';
import { SITE } from '../content/site';
import VisitorGuideCard from '../components/VisitorGuideCard';

export const metadata: Metadata = {
  title: 'El Paso Guides, Itineraries & Basics',
  description:
    'Step-by-step El Paso itineraries, a new resident checklist, how to get around without a car, and free things to do.',
  alternates: { canonical: '/guides' },
};

export default function GuidesPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'El Paso Guides and Itineraries',
    url: `${SITE.url}/guides`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero
        eyebrow="Guides"
        title="Itineraries and basics you can actually use"
        dek="El Paso is 25 miles long. The wrong plan is mostly windshield time. These group by geography so you spend the day in the city instead of on the freeway, and the basics cover what new arrivals need first."
      />

      <div className="container-custom py-14">
        <div className="grid gap-6 md:grid-cols-2">
          {GUIDES.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`} className="card-hover group flex flex-col p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip chip-active">{guide.length}</span>
                {(guide.kind ?? 'itinerary') === 'itinerary' && <span className="chip">{guide.stops.length} stops</span>}
              </div>
              <h2 className="mt-5 text-2xl leading-snug group-hover:text-sun">{guide.title}</h2>
              <p className="mt-3 flex-1 leading-relaxed text-ink-soft">{guide.dek}</p>
              <dl className="mt-6 space-y-1 text-xs text-ink-faint">
                <div className="flex gap-2">
                  <dt className="font-bold uppercase tracking-wider">Best for</dt>
                  <dd>{guide.bestFor}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-bold uppercase tracking-wider">Season</dt>
                  <dd>{guide.season}</dd>
                </div>
              </dl>
            </Link>
          ))}
        </div>
        <section
          id="guias-en-espanol"
          lang="es"
          aria-labelledby="guias-en-espanol-h"
          className="mt-12 scroll-mt-24 border-t border-sand-line pt-10"
        >
          <h2 id="guias-en-espanol-h" className="text-2xl">
            Guías en español
          </h2>
          <p className="mt-2 max-w-prose text-ink-soft">
            {GUIDES_ES.length} guías escritas en español.
          </p>
          <ul className="mt-4 space-y-2">
            {GUIDES_ES.map((guide) => (
              <li key={guide.slug}>
                <Link href={`/es/guides/${guide.slug}`} hrefLang="es" className="font-semibold text-teal hover:text-teal-deep">
                  {guide.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <VisitorGuideCard className="mt-10 max-w-2xl" placement="guides-index" />
      </div>
    </>
  );
}
