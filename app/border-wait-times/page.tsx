import type { Metadata } from 'next';
import Link from 'next/link';
import { Car, ExternalLink, Footprints, Info } from 'lucide-react';
import PageHero from '../components/PageHero';
import { CBP_SOURCE, getBorderWaits, type Crossing, type LaneWait } from '../lib/border';
import { SITE } from '../content/site';

export const metadata: Metadata = {
  title: 'El Paso Border Wait Times: Bridges into the U.S. Right Now',
  description:
    'Current wait times to cross from Juárez into El Paso at Paso del Norte, Bridge of the Americas, Ysleta-Zaragoza, Stanton and Tornillo, for cars and people on foot, from U.S. Customs and Border Protection.',
  alternates: { canonical: '/border-wait-times' },
};

// CBP updates about every hour; we check every 5 minutes.
export const revalidate = 300;

const LANE_LABEL: Record<LaneWait['kind'], string> = {
  standard: 'General',
  sentri: 'SENTRI',
  ready: 'Ready Lane',
};

/** "Lanes Closed" → "Lanes closed"; CBP's own words, softened only in case. */
function statusText(status: string): string {
  if (!status) return 'No report';
  const s = status.toLowerCase();
  if (s === 'delay' || s === 'no delay') return 'No minutes given';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function LaneRow({ lane }: { lane: LaneWait }) {
  return (
    <li className="flex items-baseline justify-between gap-3 py-2">
      <span className="text-sm font-semibold text-ink">{LANE_LABEL[lane.kind]}</span>
      <span className="text-right">
        {lane.minutes !== null ? (
          <span className="font-heading text-lg font-extrabold text-ink">
            {lane.minutes} <span className="text-sm font-semibold text-ink-soft">min</span>
          </span>
        ) : (
          <span className="text-sm text-ink-faint">{statusText(lane.status)}</span>
        )}
        {lane.lanesOpen !== null && (
          <span className="block text-xs text-ink-faint">
            {lane.lanesOpen} {lane.lanesOpen === 1 ? 'lane' : 'lanes'} open
          </span>
        )}
      </span>
    </li>
  );
}

function LaneGroup({ title, Icon, lanes }: { title: string; Icon: typeof Car; lanes: LaneWait[] }) {
  if (lanes.length === 0) return null;
  const updated = lanes.find((l) => l.updated)?.updated;
  return (
    <div>
      <p className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-ink-faint">
        <Icon aria-hidden className="h-4 w-4 text-teal" /> {title}
      </p>
      <ul className="mt-1 divide-y divide-sand-line">
        {lanes.map((l) => (
          <LaneRow key={l.kind} lane={l} />
        ))}
      </ul>
      {updated && <p className="mt-1 text-xs text-ink-faint">CBP: {updated}</p>}
    </div>
  );
}

function CrossingCard({ c }: { c: Crossing }) {
  return (
    <article className="flex flex-col rounded-xl2 border border-sand-line bg-white p-5 sm:p-6">
      <h2 className="text-xl font-extrabold leading-snug">{c.name}</h2>
      <p className="mt-1 text-xs text-ink-faint">
        {[c.portName && c.portName !== c.name ? `${c.portName} port` : '', c.hours, c.portStatus].filter(Boolean).join(' · ')}
      </p>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <LaneGroup title="By car" Icon={Car} lanes={c.cars} />
        <LaneGroup title="On foot" Icon={Footprints} lanes={c.walk} />
      </div>
      {c.notice && <p className="mt-4 rounded-card bg-sand-deep p-3 text-xs leading-relaxed text-ink-soft">CBP note: {c.notice}</p>}
    </article>
  );
}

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
        {report ? (
          <>
            <p className="text-sm text-ink-soft">
              <span className="font-semibold text-ink">From {CBP_SOURCE.name}.</span>
              {report.updated && <> CBP&rsquo;s feed was last updated {report.updated}.</>} Each crossing shows the time CBP gives for
              its own reading. We check every 5 minutes, and a lane with no number shows what CBP says about it instead.
            </p>
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              {report.crossings.map((c) => (
                <CrossingCard key={c.portNumber} c={c} />
              ))}
            </div>
          </>
        ) : (
          <div className="max-w-prose rounded-xl2 border border-sand-line bg-white p-6">
            <p className="font-extrabold text-ink">We could not get the wait times from CBP just now.</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Rather than guess, we show nothing. CBP&rsquo;s own page has the current numbers for every crossing.
            </p>
            <a
              href={CBP_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sun hover:text-sun-deep"
            >
              See wait times on bwt.cbp.gov <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        <section className="mt-12 max-w-prose space-y-3 text-sm leading-relaxed text-ink-soft">
          <h2 className="text-2xl text-ink">Before you cross</h2>
          <p>
            <strong className="font-semibold text-ink">Lanes:</strong> General is the regular line. SENTRI is for trusted
            travelers with a SENTRI card. Ready Lanes are for travelers with a card that has a chip, such as a passport card or an
            enhanced driver license.
          </p>
          <p>
            Walking across? Of the three bridges the City of El Paso runs, only Paso del Norte, downtown, is open to people on foot
            in both directions. Read{' '}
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
