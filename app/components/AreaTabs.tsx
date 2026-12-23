'use client';

import { createContext, useCallback, useContext, useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';

export type TabArea = { id: string; name: string; count: number; bestFor: string; around: string };

type Ctx = { selected: string; select: (id: string) => void; areas: TabArea[] };
const AreaCtx = createContext<Ctx>({ selected: '', select: () => {}, areas: [] });

const placeWord = (n: number) => `${n} ${n === 1 ? 'place' : 'places'}`;

/**
 * The parts of town on /stay, one at a time. Every area's section is in the
 * page; only the one picked here shows. A link to a stay in another area
 * (from the finder, our picks or the house list) opens that area first.
 */
export default function AreaTabs({ areas, children }: { areas: TabArea[]; children: ReactNode }) {
  const [selected, setSelected] = useState(areas[0]?.id ?? '');

  /** Open the area that holds the link's target, then scroll to the target. */
  const reveal = useCallback((hash: string, smooth: boolean) => {
    const id = decodeURIComponent(hash.replace(/^#/, ''));
    const el = id ? document.getElementById(id) : null;
    const panel = el?.closest<HTMLElement>('[data-area-panel]');
    const key = panel?.dataset.areaPanel;
    if (!el || !key) return;
    setSelected(key);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })),
    );
  }, []);

  useEffect(() => {
    if (window.location.hash) reveal(window.location.hash, false);
    const onHash = () => reveal(window.location.hash, true);
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]');
      const hash = a?.getAttribute('href');
      if (!hash || hash.length < 2) return;
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      const panel = el?.closest<HTMLElement>('[data-area-panel]');
      if (!panel || !panel.hidden) return; // already showing: the browser scrolls as usual
      e.preventDefault();
      history.pushState(null, '', hash);
      reveal(hash, true);
    };
    window.addEventListener('hashchange', onHash);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('click', onClick);
    };
  }, [reveal]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = areas[(i + step + areas.length) % areas.length];
    setSelected(next.id);
    document.getElementById(`${next.id}-tab`)?.focus();
  };

  return (
    <AreaCtx.Provider value={{ selected, select: setSelected, areas }}>
      <div
        role="tablist"
        aria-label="Parts of town"
        className="-mx-5 mt-5 flex snap-x scroll-px-5 gap-2.5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3"
      >
        {areas.map((a, i) => {
          const on = a.id === selected;
          return (
            <button
              key={a.id}
              id={`${a.id}-tab`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={a.id}
              tabIndex={on ? 0 : -1}
              onClick={() => setSelected(a.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={`flex w-[74%] shrink-0 snap-start flex-col rounded-xl2 border p-4 text-left transition-colors sm:w-auto ${
                on ? 'border-ink bg-ink text-white' : 'border-sand-line bg-white text-ink hover:border-teal'
              }`}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-extrabold">{a.name}</span>
                <span className={`shrink-0 text-xs font-bold ${on ? 'text-white/80' : 'text-ink-faint'}`}>{placeWord(a.count)}</span>
              </span>
              <span className={`mt-1 text-sm leading-snug ${on ? 'text-white/90' : 'text-ink-soft'}`}>
                <span className="font-bold">Best for:</span> {a.bestFor}
              </span>
              <span className={`mt-0.5 hidden text-sm leading-snug sm:block ${on ? 'text-white/90' : 'text-ink-soft'}`}>
                <span className="font-bold">Getting around:</span> {a.around}
              </span>
            </button>
          );
        })}
      </div>
      {children}
    </AreaCtx.Provider>
  );
}

/** One part of town's section. Hidden unless its tab is picked. */
export function AreaPanel({ id, className = '', children }: { id: string; className?: string; children: ReactNode }) {
  const { selected, select, areas } = useContext(AreaCtx);
  const i = areas.findIndex((a) => a.id === id);
  const next = areas[(i + 1) % areas.length];
  return (
    <section
      id={id}
      data-area-panel={id}
      role="tabpanel"
      aria-labelledby={`${id}-tab`}
      hidden={selected !== id}
      className={`scroll-mt-32 ${className}`}
    >
      {children}
      {next && next.id !== id && (
        <button
          type="button"
          onClick={() => {
            select(next.id);
            requestAnimationFrame(() => document.getElementById('areas')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
          }}
          className="mt-6 inline-flex items-center gap-1.5 rounded-xl border border-sand-line bg-white px-4 py-2.5 text-sm font-bold text-ink hover:border-teal hover:text-teal"
        >
          Next part of town: {next.name} <ArrowRight aria-hidden className="h-4 w-4" />
        </button>
      )}
    </section>
  );
}
