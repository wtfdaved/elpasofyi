'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import type { SearchItem } from '../lib/searchindex';

const TYPES: SearchItem['type'][] = ['Eat & Drink', 'Things to Do', 'Guide', 'News', 'Event', 'Neighborhood', 'Stay', 'Page'];

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Scores an item: a hit in the title counts most, a word start next, anywhere else least. */
function score(item: SearchItem, terms: string[]): number {
  const title = fold(item.title);
  let total = 0;
  for (const t of terms) {
    if (title.startsWith(t)) total += 12;
    else if (new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(title)) total += 8;
    else if (title.includes(t)) total += 5;
    else if (item.text.includes(` ${t}`) || item.text.startsWith(t)) total += 3;
    else if (item.text.includes(t)) total += 1;
    else return 0;
  }
  return total;
}

/** The search page: type and the results update as you go. The query lives in the URL so results can be shared. */
export default function SiteSearch({ items, popular = [] }: { items: SearchItem[]; popular?: string[] }) {
  const [q, setQ] = useState('');
  const [type, setType] = useState<SearchItem['type'] | 'all'>('all');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setQ(p.get('q') ?? '');
    input.current?.focus();
  }, []);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (q) p.set('q', q);
    else p.delete('q');
    const s = p.toString();
    window.history.replaceState(null, '', s ? `?${s}` : window.location.pathname);
  }, [q]);

  const terms = useMemo(() => fold(q).split(/\s+/).filter((t) => t.length > 1 || /\d/.test(t)), [q]);
  const hits = useMemo(() => {
    if (!terms.length) return [];
    return items
      .map((it) => ({ it, s: score(it, terms) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.it);
  }, [items, terms]);
  const shown = type === 'all' ? hits : hits.filter((h) => h.type === type);
  const counts = TYPES.map((t) => ({ t, n: hits.filter((h) => h.type === t).length })).filter((c) => c.n > 0);

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden />
        <label htmlFor="site-q" className="sr-only">
          Search elpaso.fyi
        </label>
        <input
          id="site-q"
          ref={input}
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setType('all');
          }}
          placeholder="Tacos, hiking, Sun Bowl, Juárez..."
          className="h-16 w-full rounded-2xl border border-sand-line bg-white pl-14 pr-14 text-lg text-ink shadow-card placeholder:text-ink-faint focus:border-ink"
          autoComplete="off"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ('')}
            className="absolute right-4 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-faint hover:bg-sand-deep hover:text-ink"
            aria-label="Clear search"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </form>

      {terms.length === 0 && popular.length > 0 && (
        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">People look for</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {popular.map((p) => (
              <button key={p} type="button" onClick={() => setQ(p)} className="pill">
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {terms.length > 0 && (
        <div className="mt-6">
          <p className="text-sm text-ink-faint" aria-live="polite">
            {hits.length ? `${hits.length} result${hits.length === 1 ? '' : 's'} for “${q.trim()}”` : `Nothing yet for “${q.trim()}”. Try a shorter word.`}
          </p>
          {counts.length > 1 && (
            <div className="no-scrollbar -mx-5 mt-4 overflow-x-auto px-5 sm:mx-0 sm:px-0">
              <div className="flex gap-2 pb-1">
                <button type="button" onClick={() => setType('all')} className={`pill shrink-0 ${type === 'all' ? 'pill-on' : ''}`}>
                  All {hits.length}
                </button>
                {counts.map(({ t, n }) => (
                  <button key={t} type="button" onClick={() => setType(t)} className={`pill shrink-0 ${type === t ? 'pill-on' : ''}`}>
                    {t} {n}
                  </button>
                ))}
              </div>
            </div>
          )}
          <ul className="mt-6 divide-y divide-sand-line rounded-2xl border border-sand-line bg-white">
            {shown.slice(0, 60).map((h) => (
              <li key={`${h.type}-${h.href}-${h.title}`}>
                <Link href={h.href} className="group block px-5 py-4 hover:bg-sand">
                  <span className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-sun">{h.type}</span>
                  <span className="mt-0.5 block font-extrabold text-ink group-hover:text-teal">{h.title}</span>
                  <span className="mt-0.5 block line-clamp-1 text-sm text-ink-faint">{h.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
