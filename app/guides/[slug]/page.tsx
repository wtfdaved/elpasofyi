import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import Prose, { inline } from '../../components/Prose';
import { GUIDES, getGuide } from '../../content/guides';
import { SITE } from '../../content/site';
import PagePhoto from '../../components/PagePhoto';
import BookingBox from '../../components/BookingBox';
import TourPicks from '../../components/TourPicks';
import VisitorGuideCard, { VISITOR_GUIDE_SLUGS } from '../../components/VisitorGuideCard';
import { getPhoto } from '../../content/photos';
import { STAY_FOR_GUIDE } from '../../content/stay-guide';

/** Guides where "where do we eat?" is the next question, and the picker setting that answers it. */
const EAT_FOR_GUIDE: Record<string, { href: string; line: string }> = {
  'tex-mex-crawl': { href: '/eat?want=mexican#picker', line: 'Swap a stop, or let us pick another Tex-Mex kitchen at random.' },
  'first-48-hours-in-el-paso': { href: '/eat#picker', line: 'Tell us what you feel like and we will choose a place for the meal you have free.' },
  'downtown-on-foot': { href: '/eat?area=downtown#picker', line: 'Every place to eat downtown, and a picker that chooses one for you.' },
  'el-paso-with-kids': { href: '/eat?x=kids#picker', line: 'Places with a kids’ menu or high chairs, picked for you at random.' },
  'new-to-el-paso': { href: '/eat#must-try', line: 'The ten dishes to try first, and where to get each one.' },
};

/** Guides where a rental car is the next thing a reader needs. */
const CAR_GUIDES = ['first-48-hours-in-el-paso', 'getting-around-el-paso', 'mountain-day'];

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: 'Not found' };
  return {
    title: guide.title,
    description: guide.dek,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const kind = guide.kind ?? 'itinerary';
  const url = `${SITE.url}/guides/${guide.slug}`;
  const schema =
    kind === 'itinerary'
      ? {
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: guide.title,
          description: guide.dek,
          totalTime: guide.length,
          url,
          step: guide.stops.map((stop, i) => ({
            '@type': 'HowToStep',
            position: i + 1,
            name: stop.title,
            text: stop.detail,
          })),
        }
      : kind === 'list'
        ? {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: guide.title,
            description: guide.dek,
            url,
            itemListElement: guide.stops.map((stop, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: stop.title,
              ...(stop.href ? { url: `${SITE.url}${stop.href}` } : {}),
            })),
          }
        : {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: guide.title,
            description: guide.dek,
            url,
            ...(guide.checked ? { dateModified: guide.checked } : {}),
            publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
          };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <article className="container-custom py-12 sm:py-16">
        <Link href="/guides" className="inline-flex items-center gap-2 text-sm font-medium text-ink-faint hover:text-sun">
          <ArrowLeft className="h-4 w-4" /> All guides
        </Link>

        <header className="mt-8 max-w-3xl">
          <div className="flex flex-wrap gap-2">
            <span className="chip chip-active">{guide.length}</span>
            <span className="chip">{guide.season}</span>
          </div>
          <h1 className="mt-5 text-4xl sm:text-5xl">{guide.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">{guide.dek}</p>
        </header>

        <PagePhoto photo={getPhoto(`guides/${guide.slug}`)} />

        <div className="mt-10 max-w-prose space-y-5">
          {guide.intro.map((p, i) => (
            <p key={p} className="text-[1.0625rem] leading-relaxed text-ink-soft">
              {inline(p, `intro-${i}`)}
            </p>
          ))}
        </div>

        {guide.body && guide.body.length > 0 && (
          <div className="mt-10">
            <Prose body={guide.body} />
          </div>
        )}

        {guide.stops.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl">{kind === 'list' ? 'The list' : 'The route'}</h2>
          <ol className="mt-6 border-l-2 border-sand-line">
            {guide.stops.map((stop) => (
              <li key={`${stop.time}-${stop.title}`} className="relative pb-9 pl-8 last:pb-0">
                <span aria-hidden className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-sand bg-sun" />
                <p className="font-bold text-[0.7rem] uppercase tracking-[0.18em] text-sun">{stop.time}</p>
                <h3 className="mt-1.5 text-xl leading-snug">
                  {stop.href ? (
                    <Link href={stop.href} className="hover:text-sun">
                      {stop.title}
                    </Link>
                  ) : (
                    stop.title
                  )}
                </h3>
                <p className="mt-1.5 max-w-prose leading-relaxed text-ink-soft">{stop.detail}</p>
              </li>
            ))}
          </ol>
        </section>
        )}

        {guide.swaps && guide.swaps.length > 0 && (
          <section className="mt-12 max-w-prose rounded-card border-l-4 border-sage bg-white p-6">
            <h2 className="font-heading text-lg">Swaps and variations</h2>
            <ul className="mt-3 space-y-2.5">
              {guide.swaps.map((s) => (
                <li key={s} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                  <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                  {s}
                </li>
              ))}
            </ul>
          </section>
        )}
        {guide.tours && guide.tours.length > 0 && (
          <TourPicks
            picks={guide.tours}
            campaign={`guide_${guide.slug.replace(/-/g, '_')}`}
            title={guide.slug === 'el-paso-with-kids' ? 'Book ahead with kids' : 'Add a tour'}
            className="mt-12 max-w-prose"
          />
        )}
        {EAT_FOR_GUIDE[guide.slug] && (
          <Link href={EAT_FOR_GUIDE[guide.slug].href} className="card-hover mt-12 block max-w-prose p-6">
            <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Hungry?</p>
            <p className="mt-2 font-heading text-lg leading-snug text-ink">What should I eat in El Paso?</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">{EAT_FOR_GUIDE[guide.slug].line}</p>
            <p className="mt-2 text-sm font-semibold text-sun">Pick a place for me →</p>
          </Link>
        )}
        {STAY_FOR_GUIDE[guide.slug] && (
          <Link href={STAY_FOR_GUIDE[guide.slug].href} className="card-hover mt-12 block max-w-prose p-6">
            <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Staying over?</p>
            <p className="mt-2 font-heading text-lg leading-snug text-ink">Where to stay in El Paso for this trip</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">{STAY_FOR_GUIDE[guide.slug].line}</p>
            <p className="mt-2 text-sm font-semibold text-sun">See the hotels and houses →</p>
          </Link>
        )}
        {VISITOR_GUIDE_SLUGS.includes(guide.slug) && <VisitorGuideCard className="mt-12 max-w-prose" placement="guide-page" />}
        {CAR_GUIDES.includes(guide.slug) && (
          <BookingBox kind="cars" campaign={`guide_${guide.slug.replace(/-/g, '_')}`} className="mt-12 max-w-prose" />
        )}
        {(guide.checked || (guide.sources && guide.sources.length > 0)) && (
          <footer className="mt-14 max-w-prose border-t border-sand-line pt-6">
            {guide.checked && (
              <p className="font-bold text-xs uppercase tracking-widest text-ink-faint">
                Facts checked against their sources on{' '}
                {new Date(`${guide.checked}T12:00:00Z`).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                  timeZone: 'UTC',
                })}
              </p>
            )}
            {guide.sources && guide.sources.length > 0 && (
              <>
                <h2 className="mt-5 font-heading text-lg">Sources</h2>
                <ul className="mt-3 space-y-2">
                  {guide.sources.map((source) => (
                    <li key={source.url}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-sun hover:text-sun-deep"
                      >
                        {source.label} <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </footer>
        )}
      </article>
    </>
  );
}
