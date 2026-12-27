'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import TodayLive from './TodayLive';

export interface OpenThing {
  slug: string;
  name: string;
  kind: string;
  area: string;
  cost?: string;
  note?: string;
}

const FIRST = 6;

function ThingList({ title, things }: { title: string; things: OpenThing[] }) {
  const [all, setAll] = useState(false);
  if (!things.length) return null;
  const shown = all ? things : things.slice(0, FIRST);
  return (
    <section className="mt-8">
      <h3 className="text-xl">{title}</h3>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <li key={t.slug}>
            <Link href={`/do/${t.slug}`} className="card-hover flex h-full flex-col p-4">
              <span className="flex items-start justify-between gap-2 text-xs font-bold">
                <span className="text-sun">{t.kind}</span>
                {t.cost && <span className="uppercase tracking-wider text-sage">{t.cost}</span>}
              </span>
              <span className="mt-1 font-bold leading-snug text-ink">{t.name}</span>
              <span className="text-xs text-ink-faint">{t.area}</span>
              {t.note && <span className="mt-2 text-xs text-ink-soft">{t.note}</span>}
            </Link>
          </li>
        ))}
      </ul>
      {things.length > FIRST && (
        <button type="button" onClick={() => setAll((a) => !a)} className="btn-secondary mt-4">
          {all ? 'Show fewer' : `Show all ${things.length}`}
        </button>
      )}
    </section>
  );
}

/** The live strip, then today's open places, indoor first when it is too hot or wet. */
export default function TodayPicks({ today, indoor, outdoor }: { today: string; indoor: OpenThing[]; outdoor: OpenThing[] }) {
  const [inFirst, setInFirst] = useState(false);
  const onIndoor = useCallback((v: boolean) => setInFirst(v), []);
  const lists = [
    <ThingList key="in" title="Indoors" things={indoor} />,
    <ThingList key="out" title="Outdoors" things={outdoor} />,
  ];
  return (
    <>
      <TodayLive today={today} onIndoor={onIndoor} />
      <section className="mt-12" aria-labelledby="open-h">
        <h2 id="open-h" className="text-2xl sm:text-3xl">
          Open today
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          Places to go whose own pages list today as an open day, with the holiday closures we know about taken out. Hours still
          change, so check the place&rsquo;s own page before a long drive.
        </p>
        {inFirst ? lists : lists.reverse()}
      </section>
    </>
  );
}
