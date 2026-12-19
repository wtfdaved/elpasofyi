'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import SaveButton from './SaveButton';

export interface BrowseItem {
  id: string;
  name: string;
  href: string;
  line: string;
  group: 'eat' | 'do';
  free: boolean;
  downtown: boolean;
  photo?: string;
}

const FILTERS = [
  { id: 'all', label: 'Everything' },
  { id: 'do', label: 'Things to do' },
  { id: 'eat', label: 'Eat & drink' },
  { id: 'free', label: 'Free' },
  { id: 'downtown', label: 'Downtown' },
] as const;

type FilterId = (typeof FILTERS)[number]['id'];

export default function BrowseGrid({ items, limit = 8 }: { items: BrowseItem[]; limit?: number }) {
  const [filter, setFilter] = useState<FilterId>('all');
  const shown = items
    .filter((i) =>
      filter === 'all' ? true : filter === 'free' ? i.free : filter === 'downtown' ? i.downtown : i.group === filter,
    )
    .slice(0, limit);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={`pill ${filter === f.id ? 'pill-on' : ''}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {shown.map((i) => (
          <li key={i.id} className="group relative overflow-hidden rounded-xl2 border border-sand-line bg-white">
            <Link href={i.href} className="block">
              {i.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={i.photo} alt="" className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
              ) : (
                <span aria-hidden className="flex h-40 items-center justify-center bg-teal-soft text-teal">
                  <MapPin className="h-7 w-7" />
                </span>
              )}
              <span className="block p-4 pr-16">
                <span className="block font-bold text-ink group-hover:text-teal">{i.name}</span>
                <span className="block text-sm text-ink-faint">{i.line}</span>
              </span>
            </Link>
            <span className="absolute bottom-3 right-3">
              <SaveButton id={i.id} name={i.name} compact />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
