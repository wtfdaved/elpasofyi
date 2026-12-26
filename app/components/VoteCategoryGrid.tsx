'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { deviceId } from './VoteBallot';

/** The category cards on /vote, with a check on the ones this browser already voted in today. */
export default function VoteCategoryGrid({
  categories,
}: {
  categories: { slug: string; title: string; dek: string; count: number }[];
}) {
  const [voted, setVoted] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch(`/api/vote?device=${deviceId()}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setVoted(d.voted ?? {}))
      .catch(() => {});
  }, []);

  const done = categories.filter((c) => voted[c.slug]).length;

  return (
    <div>
      {done > 0 && (
        <p className="mb-4 text-sm font-bold text-teal" aria-live="polite">
          You have voted in {done} of {categories.length} categories today.
        </p>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <li key={c.slug}>
            <Link href={`/vote/${c.slug}`} className="card-hover flex h-full flex-col p-5">
              <span className="flex items-start justify-between gap-3">
                <span className="font-heading text-lg text-ink">{c.title}</span>
                {voted[c.slug] && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-soft px-2 py-0.5 text-xs font-bold text-teal">
                    <Check className="h-3 w-3" aria-hidden /> Voted
                  </span>
                )}
              </span>
              <span className="mt-1 text-sm leading-relaxed text-ink-soft">{c.dek}</span>
              <span className="mt-auto pt-3 text-xs font-bold uppercase tracking-[0.12em] text-ink-faint">
                {c.count} places on the ballot
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
