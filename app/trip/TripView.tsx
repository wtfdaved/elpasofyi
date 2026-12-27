'use client';

import PrintButton from '../components/PrintButton';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import SaveButton from '../components/SaveButton';
import { useTrip } from '../lib/trip';
import { CATALOG } from '../lib/catalog';

export default function TripView() {
  const { ids, ready, clear } = useTrip();
  const byId = new Map(CATALOG.map((c) => [c.id, c]));
  const items = ids.map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));

  if (!ready) return <p className="text-ink-faint">Loading your trip…</p>;

  if (!items.length) {
    return (
      <div className="rounded-xl2 border border-dashed border-sand-line bg-white p-8 text-center">
        <p className="text-lg font-bold">Nothing saved yet.</p>
        <p className="mt-2 text-ink-soft">Tap the heart on any place or plan stop and it shows up here.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/plan" className="btn-primary">Plan a trip</Link>
          <Link href="/do" className="btn-secondary">Browse things to do</Link>
        </div>
      </div>
    );
  }

  const groups = [
    { id: 'do', label: 'Things to do' },
    { id: 'eat', label: 'Places to eat and drink' },
  ] as const;

  return (
    <div>
      <PrintButton label="Print my trip" className="mb-6" />
      {groups.map((g) => {
        const list = items.filter((i) => i.group === g.id);
        if (!list.length) return null;
        return (
          <section key={g.id} className="mb-10">
            <h2 className="text-2xl">
              {g.label} <span className="text-ink-faint">· {list.length}</span>
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {list.map((i) => (
                <li key={i.id} className="flex items-center gap-4 rounded-xl2 border border-sand-line bg-white p-3">
                  {i.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.photo} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span aria-hidden className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal">
                      <MapPin className="h-5 w-5" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <Link href={i.href} className="font-bold hover:text-teal">
                      {i.name}
                    </Link>
                    <span className="block truncate text-sm text-ink-faint">
                      {i.kind} · {i.area}
                    </span>
                  </span>
                  <SaveButton id={i.id} name={i.name} compact />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <div className="flex flex-wrap gap-3">
        <Link href="/map" className="btn-primary">See them on the map</Link>
        <button type="button" onClick={clear} className="btn-secondary">
          Clear my trip
        </button>
      </div>
    </div>
  );
}
