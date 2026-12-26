'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';

export interface BadgeFinderItem {
  name: string;
  kind: string;
  area: string;
  kit: string;
  group: 'eat' | 'do';
}

function fold(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Type a name, tap the place, get its badge. */
export default function BadgeFinder({ items }: { items: BadgeFinderItem[] }) {
  const [q, setQ] = useState('');
  const shown = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    if (!words.length) return items;
    return items.filter((i) => {
      const hay = fold(`${i.name} ${i.kind} ${i.area}`);
      return words.every((w) => hay.includes(w));
    });
  }, [q, items]);

  return (
    <div>
      <label htmlFor="badge-search" className="text-sm font-semibold text-ink">
        Find your place
      </label>
      <div className="relative mt-2 max-w-xl">
        <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
        <input
          id="badge-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Restaurant, bar, museum or park"
          autoComplete="off"
          className="h-12 w-full rounded-xl border border-sand-line bg-white pl-11 pr-4 text-base text-ink placeholder:text-ink-faint focus:border-sun focus:outline-none"
        />
      </div>
      <p className="mt-2 text-xs text-ink-faint" aria-live="polite">
        {shown.length === items.length ? `${items.length} places` : `${shown.length} of ${items.length} places`}
      </p>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((i) => (
          <li key={i.kit}>
            <Link href={i.kit} className="card-hover flex h-full flex-col px-4 py-3">
              <span className="font-semibold leading-snug text-ink">{i.name}</span>
              <span className="mt-0.5 text-xs text-ink-faint">
                {i.group === 'eat' ? 'Eat & Drink' : 'Things to do'} · {i.kind}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && (
        <p className="mt-4 text-sm text-ink-soft">
          No place by that name is on our lists yet. Try a shorter part of the name.
        </p>
      )}
    </div>
  );
}
