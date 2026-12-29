'use client';

import { useEffect, useState } from 'react';
import PrintButton from '../components/PrintButton';
import Link from 'next/link';
import { Check, Link2, MapPin } from 'lucide-react';
import SaveButton from '../components/SaveButton';
import { SHARE_MAX, parseShared, shareUrl, useTrip } from '../lib/trip';
import { CATALOG } from '../lib/catalog';
import { SITE } from '../content/site';

type Item = (typeof CATALOG)[number];

/** A trip someone sent as a link (/trip?list=...). Shown above the visitor's own trip. */
function SharedTrip({ items, onSaveAll, saved }: { items: Item[]; onSaveAll: () => void; saved: boolean }) {
  return (
    <section className="mb-12 rounded-xl2 border-2 border-sun bg-white p-5 sm:p-6">
      <p className="eyebrow">Shared with you</p>
      <h2 className="mt-1 text-2xl">
        A trip someone planned <span className="text-ink-faint">· {items.length}</span>
      </h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {items.map((i) => (
          <li key={i.id}>
            <Link href={i.href} className="flex items-center gap-2 rounded-xl border border-sand-line px-3 py-2 hover:border-sun">
              <MapPin aria-hidden className="h-4 w-4 shrink-0 text-teal" />
              <span className="min-w-0">
                <span className="block truncate font-bold text-ink">{i.name}</span>
                <span className="block truncate text-xs text-ink-faint">
                  {i.kind} · {i.area}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onSaveAll} disabled={saved} className="btn-primary mt-5 inline-flex items-center gap-2">
        {saved ? (
          <>
            <Check className="h-4 w-4" /> Saved to your trip
          </>
        ) : (
          'Save all to my trip'
        )}
      </button>
    </section>
  );
}

/** Copies (or opens the share sheet with) a link that holds this trip's places. */
function ShareTripButton({ ids }: { ids: string[] }) {
  const [copied, setCopied] = useState(false);
  const over = ids.length > SHARE_MAX;
  const share = async () => {
    const url = shareUrl(SITE.url, ids);
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My El Paso trip', text: 'Here is my El Paso trip on elpaso.fyi', url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Share sheet closed, or the clipboard is blocked.
    }
  };
  return (
    <button type="button" onClick={share} className="btn-secondary inline-flex items-center gap-2">
      <Link2 className="h-4 w-4" /> {copied ? 'Link copied' : 'Share my trip'}
      {over && <span className="sr-only">, first {SHARE_MAX} of {ids.length} places</span>}
    </button>
  );
}

export default function TripView() {
  const { ids, ready, clear, addAll } = useTrip();
  const byId = new Map(CATALOG.map((c) => [c.id, c]));
  const items = ids.map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const [sharedIds, setSharedIds] = useState<string[]>([]);

  useEffect(() => {
    setSharedIds(parseShared(window.location.search, (id) => byId.has(id), window.location.hash));
    // byId is rebuilt each render from the same catalog; read the link once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shared = sharedIds.map((id) => byId.get(id)).filter((x): x is Item => Boolean(x));
  const sharedSaved = shared.length > 0 && shared.every((i) => ids.includes(i.id));
  const sharedBlock = shared.length > 0 && (
    <SharedTrip items={shared} saved={sharedSaved} onSaveAll={() => addAll(shared.map((i) => i.id))} />
  );

  if (!ready) return <p className="text-ink-faint">Loading your trip…</p>;

  if (!items.length) {
    return (
      <>
      {sharedBlock}
      <div className="rounded-xl2 border border-dashed border-sand-line bg-white p-8 text-center">
        <p className="text-lg font-bold">Nothing saved yet.</p>
        <p className="mt-2 text-ink-soft">Tap the heart on any place or plan stop and it shows up here.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/plan" className="btn-primary">Plan a trip</Link>
          <Link href="/do" className="btn-secondary">Browse things to do</Link>
        </div>
      </div>
      </>
    );
  }

  const groups = [
    { id: 'do', label: 'Things to do' },
    { id: 'eat', label: 'Places to eat and drink' },
  ] as const;

  return (
    <div>
      {sharedBlock}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <ShareTripButton ids={items.map((i) => i.id)} />
        <PrintButton label="Print my trip" />
        {items.length > SHARE_MAX && (
          <p className="w-full text-sm text-ink-soft">
            A share link holds up to {SHARE_MAX} places, so it will carry the first {SHARE_MAX} of your {items.length}.
          </p>
        )}
      </div>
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
