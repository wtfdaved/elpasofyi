import type { Metadata } from 'next';
import { ChevronDown, ExternalLink } from 'lucide-react';
import PageHero from '../components/PageHero';
import Breadcrumbs from '../components/Breadcrumbs';
import ShareBar from '../components/ShareBar';
import { inline } from '../components/Prose';
import { FAQ, FAQ_CHECKED } from '../content/faq';
import { SITE } from '../content/site';
import { longDate } from '../lib/links';

export const metadata: Metadata = {
  title: 'El Paso FAQ: Time Zone, Area Code, Airport, Passports and More',
  description:
    'Quick answers about El Paso, Texas: the time zone, the 915 area code, ELP airport, sales tax, elevation, crossing into Juárez, the best time to visit and where to stay.',
  alternates: { canonical: '/faq' },
};

const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const idFor = (q: string) =>
  q
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export default function FaqPage() {
  const all = FAQ.flatMap((g) => g.items);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: `${SITE.url}/faq`,
    mainEntity: all.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero
        eyebrow="El Paso FAQ"
        title="El Paso, quickly answered"
        dek="The questions people type before a trip or a move: the time zone, the area code, the airport, the border and when to come. Each answer names where it comes from."
      >
        <p className="text-sm text-ink-soft">Checked {longDate(FAQ_CHECKED)}.</p>
      </PageHero>
      <div className="container-custom py-10 sm:py-12">
        <Breadcrumbs items={[{ label: 'El Paso FAQ' }]} className="mb-6" />
        <nav aria-label="Questions on this page" className="mb-10 hidden max-w-3xl sm:block">
          <ul className="flex flex-wrap gap-2">
            {all.map((f) => (
              <li key={f.q}>
                <a href={`#${idFor(f.q)}`} className="chip hover:border-sun hover:text-sun">
                  {f.q}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {FAQ.map((g, gi) => (
          <section key={g.title} className="mb-12 max-w-3xl" aria-labelledby={`faq-g-${gi}`}>
            <h2 id={`faq-g-${gi}`} className="text-2xl sm:text-3xl">
              {g.title}
            </h2>
            <div className="mt-5 divide-y divide-sand-line rounded-xl2 border border-sand-line bg-white">
              {g.items.map((f, i) => (
                <details key={f.q} id={idFor(f.q)} className="group scroll-mt-24 px-5 py-4 sm:px-6" open>
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4">
                    <h3 className="text-base font-extrabold leading-snug text-ink">{f.q}</h3>
                    <ChevronDown aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ink-faint transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-soft">{inline(f.a, `faq-${gi}-${i}`)}</p>
                  {f.source && (
                    <p className="mt-2 text-xs text-ink-faint">
                      Source:{' '}
                      <a href={f.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-sun">
                        {f.source.label} <ExternalLink aria-hidden className="h-3 w-3" />
                      </a>
                    </p>
                  )}
                </details>
              ))}
            </div>
          </section>
        ))}
        <p className="max-w-3xl text-sm text-ink-soft">
          See something out of date? <a href={`mailto:${SITE.email}?subject=FAQ%20correction`} className="font-semibold text-sun hover:text-sun-deep">Tell us</a> and we will check it.
        </p>
        <ShareBar title="El Paso FAQ" path="/faq" className="mt-8" />
      </div>
    </>
  );
}
