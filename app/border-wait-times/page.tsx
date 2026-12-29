import type { Metadata } from 'next';
import Link from 'next/link';
import { Info } from 'lucide-react';
import PageHero from '../components/PageHero';
import { CBP_SOURCE, getBorderWaits } from '../lib/border';
import BorderBoard from './BorderBoard';
import { SITE } from '../content/site';

export const metadata: Metadata = {
  title: 'El Paso Border Wait Times: Bridges into the U.S. Right Now',
  description:
    'Current wait times to cross from Juárez into El Paso at Paso del Norte, Bridge of the Americas, Ysleta-Zaragoza, Stanton and Tornillo, for cars and people on foot, from U.S. Customs and Border Protection.',
  alternates: { canonical: '/border-wait-times' },
};

// CBP updates about every hour; we check every 5 minutes.
export const revalidate = 300;

export default async function BorderWaitTimesPage() {
  const report = await getBorderWaits();

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'El Paso border wait times',
    url: `${SITE.url}/border-wait-times`,
    description: 'Current northbound wait times at the El Paso area crossings, from U.S. Customs and Border Protection.',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PageHero
        eyebrow="Crossing the border"
        title="El Paso border wait times"
        dek="How long the line is to come back into the United States at each El Paso area bridge, by car and on foot."
      >
        <p className="flex max-w-2xl gap-2 rounded-card border border-sand-line bg-white/70 p-4 text-sm text-ink-soft">
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
          <span>
            <strong className="font-semibold text-ink">Northbound only.</strong> U.S. Customs and Border Protection measures the
            wait to enter the United States from Juárez. It does not publish waits for going south into Mexico.
          </span>
        </p>
      </PageHero>

      <div className="container-custom py-12 sm:py-14">
        <BorderBoard initial={report} />

        <section className="mt-12 max-w-prose space-y-3 text-sm leading-relaxed text-ink-soft">
          <h2 className="text-2xl text-ink">Before you cross</h2>
          <p>
            <strong className="font-semibold text-ink">Lanes:</strong> General is the regular line. SENTRI is for trusted
            travelers with a SENTRI card. Ready Lanes are for travelers with a card that has a chip, such as a passport card or an
            enhanced driver license.
          </p>
          <p>
            Walking across? Paso del Norte, downtown, takes people on foot in both directions and is the bridge most walkers use.
            Ysleta-Zaragoza and Bridge of the Americas also have walking lanes back into the U.S., listed above; Stanton has none. Read{' '}
            <Link href="/guides/crossing-into-juarez" className="font-semibold text-sun hover:text-sun-deep">
              crossing into Juárez on foot
            </Link>{' '}
            for what to bring and what you cannot carry back, and{' '}
            <Link href="/guides/getting-around-el-paso" className="font-semibold text-sun hover:text-sun-deep">
              getting around El Paso
            </Link>{' '}
            for the streetcar and buses to the bridge.
          </p>
          <p>
            Numbers come straight from{' '}
            <a href={CBP_SOURCE.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-sun hover:text-sun-deep">
              CBP&rsquo;s border wait times
            </a>
            . Waits can change fast, so check again right before you get in line.
          </p>
        </section>
      </div>
    </>
  );
}
