'use client';

import { Car, ExternalLink, Footprints } from 'lucide-react';
import { CBP_SOURCE, type BorderReport, type Crossing, type LaneWait } from '../lib/border';
import { useLiveReport } from '../lib/use-live';
import { MAX_AGE } from '../lib/freshness';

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
      {c.notice && (
        <p className="mt-4 rounded-card bg-sand-deep p-3 text-xs leading-relaxed text-ink-soft">CBP note: {c.notice}</p>
      )}
    </article>
  );
}

export default function BorderBoard({ initial }: { initial: BorderReport | null }) {
  const { report, status } = useLiveReport<BorderReport>('/api/border/full', initial, MAX_AGE.border);
  return (
    <>
      {report ? (
        <>
          <p className="text-sm text-ink-soft">
            <span className="font-semibold text-ink">From {CBP_SOURCE.name}.</span>
            {report.updated && <> CBP&rsquo;s feed was last updated {report.updated}.</>} Each crossing shows the time CBP gives
            for its own reading. We fetch fresh numbers when you open this page (our server asks CBP again every 5 minutes or so), and a lane with no number shows what CBP says about it instead.
          </p>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {report.crossings.map((c) => (
              <CrossingCard key={c.portNumber} c={c} />
            ))}
          </div>
        </>
      ) : status === 'checking' ? (
        <div className="max-w-prose rounded-xl2 border border-sand-line bg-white p-6" role="status">
          <p className="font-extrabold text-ink">Getting the latest wait times from CBP…</p>
        </div>
      ) : (
        <div className="max-w-prose rounded-xl2 border border-sand-line bg-white p-6" role="status">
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
    </>
  );
}
