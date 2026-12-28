import Link from 'next/link';
import { ExternalLink, Languages } from 'lucide-react';
import Prose, { inline } from './Prose';
import PagePhoto from './PagePhoto';
import BookingBox from './BookingBox';
import TourPicks from './TourPicks';
import VisitorGuideCard, { VISITOR_GUIDE_SLUGS } from './VisitorGuideCard';
import WeekendDropSignup from './WeekendDropSignup';
import ReadAlongSignup from './ReadAlongSignup';
import Breadcrumbs from './Breadcrumbs';
import ShareBar from './ShareBar';
import AdSlot from './AdSlot';
import SponsorSlot from './SponsorSlot';
import PrintButton from './PrintButton';
import type { Guide } from '../content/guides';
import { SITE } from '../content/site';
import { getPhoto } from '../content/photos';
import { STAY_FOR_GUIDE } from '../content/stay-guide';

/** Guides where "where do we eat?" is the next question, and the picker setting that answers it. */
const EAT_FOR_GUIDE: Record<string, { href: string; line: string }> = {
  'tex-mex-crawl': { href: '/eat?want=mexican#picker', line: 'Swap a stop, or let us pick another Tex-Mex kitchen at random.' },
  'first-48-hours-in-el-paso': { href: '/eat#picker', line: 'Tell us what you feel like and we will choose a place for the meal you have free.' },
  'downtown-on-foot': { href: '/eat?area=downtown#picker', line: 'Every place to eat downtown, and a picker that chooses one for you.' },
  'el-paso-with-kids': { href: '/eat?x=kids#picker', line: 'Places with a kids’ menu or high chairs, picked for you at random.' },
  'new-to-el-paso': { href: '/eat#must-try', line: 'The ten dishes to try first, and where to get each one.' },
};

/** Guides where a rental car is the next thing a reader needs. Keyed by the English slug. */
const CAR_GUIDES = ['first-48-hours-in-el-paso', 'getting-around-el-paso', 'el-paso-airport-guide', 'mountain-day', 'day-trips-from-el-paso'];

/** Guides that get the general Viator tours card, for readers who would rather not drive. */
const TOUR_BOX_GUIDES: Record<string, { title: string; body: string }> = {
  'day-trips-from-el-paso': {
    title: 'Rather not drive?',
    body: 'See the tours and experiences you can book ahead in El Paso, with dates and prices on Viator.',
  },
};

const LABELS = {
  en: {
    all: 'All guides',
    allHref: '/guides',
    route: 'The route',
    list: 'The list',
    swaps: 'Swaps and variations',
    checked: 'Facts checked against their sources on',
    sources: 'Sources',
    other: 'Leer en español',
    locale: 'en-US',
  },
  es: {
    all: 'Todas las guías en español',
    allHref: '/guides#guias-en-espanol',
    route: 'La ruta',
    list: 'La lista',
    swaps: 'Cambios y variantes',
    checked: 'Datos revisados con sus fuentes el',
    sources: 'Fuentes',
    other: 'Read in English',
    locale: 'es-MX',
  },
} as const;

export type GuideLang = keyof typeof LABELS;

/** The JSON-LD for a guide page. */
export function guideSchema(guide: Guide, url: string, lang: GuideLang) {
  const kind = guide.kind ?? 'itinerary';
  const inLanguage = lang === 'es' ? 'es' : 'en';
  if (kind === 'itinerary') {
    return {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: guide.title,
      description: guide.dek,
      ...(guide.duration ? { totalTime: guide.duration } : {}),
      url,
      inLanguage,
      step: guide.stops.map((stop, i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        name: stop.title,
        text: stop.detail,
      })),
    };
  }
  if (kind === 'list') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: guide.title,
      description: guide.dek,
      url,
      inLanguage,
      itemListElement: guide.stops.map((stop, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: stop.title,
        ...(stop.href ? { url: `${SITE.url}${stop.href}` } : {}),
      })),
    };
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.dek,
    url,
    inLanguage,
    ...(guide.checked ? { dateModified: guide.checked } : {}),
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
  };
}

/**
 * One guide, rendered the same way in English (/guides/<slug>) and Spanish (/es/guides/<slug>).
 * `baseSlug` is the English slug, which keys the photo and the cards below the guide.
 * `otherHref` links to the same guide in the other language, when there is one.
 */
export default function GuideArticle({
  guide,
  baseSlug,
  lang = 'en',
  otherHref,
}: {
  guide: Guide;
  baseSlug: string;
  lang?: GuideLang;
  otherHref?: string;
}) {
  const t = LABELS[lang];
  const kind = guide.kind ?? 'itinerary';
  const campaign = `guide_${baseSlug.replace(/-/g, '_')}${lang === 'es' ? '_es' : ''}`;
  const english = lang === 'en';

  const otherLink = otherHref ? (
    <Link
      href={otherHref}
      hrefLang={english ? 'es' : 'en'}
      lang={english ? 'es' : 'en'}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:text-teal-deep"
    >
      <Languages aria-hidden className="h-4 w-4" /> {t.other}
    </Link>
  ) : null;

  return (
    <article lang={english ? undefined : lang} className="container-custom py-12 sm:py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          homeLabel={english ? 'Home' : 'Inicio'}
          items={[{ label: english ? 'Guides' : 'Guías', href: t.allHref }, { label: guide.title }]}
        />
        {otherLink}
      </div>

      <header className="mt-8 max-w-3xl">
        <div className="flex flex-wrap gap-2">
          <span className="chip chip-active">{guide.length}</span>
          <span className="chip">{guide.season}</span>
        </div>
        <h1 className="mt-5 text-4xl sm:text-5xl">{guide.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">{guide.dek}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <ShareBar path={english ? `/guides/${baseSlug}` : `/es/guides/${guide.slug}`} title={guide.title} />
          <PrintButton label={english ? 'Print or save as PDF' : 'Imprimir o guardar como PDF'} />
        </div>
      </header>

      <PagePhoto photo={getPhoto(`guides/${baseSlug}`)} />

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

      <AdSlot place="guide" className="mt-10" />

      {guide.stops.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl">{kind === 'list' ? t.list : t.route}</h2>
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

      {guide.stops.length > 0 && <AdSlot place="guide" className="mt-12" />}
      {english && <SponsorSlot page="guides" className="mt-12 max-w-prose" />}

      {guide.swaps && guide.swaps.length > 0 && (
        <section className="mt-12 max-w-prose rounded-card border-l-4 border-sage bg-white p-6">
          <h2 className="font-heading text-lg">{t.swaps}</h2>
          <ul className="mt-3 space-y-2.5">
            {guide.swaps.map((s) => (
              <li key={s} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                {inline(s, `swap-${s.slice(0, 12)}`)}
              </li>
            ))}
          </ul>
        </section>
      )}
      {english && guide.tours && guide.tours.length > 0 && (
        <TourPicks
          picks={guide.tours}
          campaign={campaign}
          title={baseSlug === 'el-paso-with-kids' ? 'Book ahead with kids' : 'Add a tour'}
          className="mt-12 max-w-prose"
        />
      )}
      {english && TOUR_BOX_GUIDES[baseSlug] && (
        <BookingBox
          kind="tours"
          campaign={campaign}
          title={TOUR_BOX_GUIDES[baseSlug].title}
          body={TOUR_BOX_GUIDES[baseSlug].body}
          className="mt-12 max-w-prose"
        />
      )}
      {english && EAT_FOR_GUIDE[baseSlug] && (
        <Link href={EAT_FOR_GUIDE[baseSlug].href} className="card-hover mt-12 block max-w-prose p-6">
          <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Hungry?</p>
          <p className="mt-2 font-heading text-lg leading-snug text-ink">What should I eat in El Paso?</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{EAT_FOR_GUIDE[baseSlug].line}</p>
          <p className="mt-2 text-sm font-semibold text-sun">Pick a place for me →</p>
        </Link>
      )}
      {english && STAY_FOR_GUIDE[baseSlug] && (
        <Link href={STAY_FOR_GUIDE[baseSlug].href} className="card-hover mt-12 block max-w-prose p-6">
          <p className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Staying over?</p>
          <p className="mt-2 font-heading text-lg leading-snug text-ink">Where to stay in El Paso for this trip</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{STAY_FOR_GUIDE[baseSlug].line}</p>
          <p className="mt-2 text-sm font-semibold text-sun">See the hotels and houses →</p>
        </Link>
      )}
      {english && VISITOR_GUIDE_SLUGS.includes(baseSlug) && <VisitorGuideCard className="mt-12 max-w-prose" placement="guide-page" />}
      {CAR_GUIDES.includes(baseSlug) && (
        <BookingBox kind="cars" campaign={campaign} lang={lang} className="mt-12 max-w-prose" />
      )}
      {(guide.checked || (guide.sources && guide.sources.length > 0)) && (
        <footer className="mt-14 max-w-prose border-t border-sand-line pt-6">
          {guide.checked && (
            <p className="font-bold text-xs uppercase tracking-widest text-ink-faint">
              {t.checked}{' '}
              {new Date(`${guide.checked}T12:00:00Z`).toLocaleDateString(t.locale, {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </p>
          )}
          {guide.sources && guide.sources.length > 0 && (
            <>
              <h2 className="mt-5 font-heading text-lg">{t.sources}</h2>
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
      {otherLink && <div className="mt-10 max-w-prose">{otherLink}</div>}
      <WeekendDropSignup lang={lang} className="mt-14 max-w-prose" />
      <ReadAlongSignup lang={lang} />
    </article>
  );
}
