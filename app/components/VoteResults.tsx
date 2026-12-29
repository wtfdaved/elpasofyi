'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trophy } from 'lucide-react';

type Round = { id: string; label: string; year: number; opens: string; closes: string; winnersWhen: string };
type Row = { slug: string; name: string; votes: number; share: number };
type CatResult = { slug: string; title: string; total: number; named: boolean; tie: boolean; winners: Row[]; runnersUp: Row[] };
type RoundResults = { round: string; label?: string; closed: boolean; ready?: boolean; ballotMissing?: boolean; min?: number; results: CatResult[] | null };

/**
 * Winners of each month that has closed, newest first. Asks the site's own
 * /api/vote/results, which only ever answers for a closed month, so a month
 * still being voted on never shows here.
 */
export default function VoteResults({ firstLabel, firstNext }: { firstLabel: string; firstNext: string }) {
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [data, setData] = useState<Record<string, RoundResults>>({});

  useEffect(() => {
    fetch('/api/vote/results', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { rounds?: Round[] }) => {
        const list = d.rounds ?? [];
        setRounds(list);
        for (const r of list) {
          fetch(`/api/vote/results?round=${r.id}`)
            .then((x) => x.json())
            .then((rr: RoundResults) => setData((m) => ({ ...m, [r.id]: rr })))
            .catch(() => setData((m) => ({ ...m, [r.id]: { round: r.id, closed: true, ready: false, results: null } })));
        }
      })
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p className="text-ink-soft">The results could not load just now. Try again in a minute.</p>;
  if (!rounds) return <p className="text-ink-soft">Loading the results…</p>;
  if (rounds.length === 0)
    return (
      <p className="leading-relaxed text-ink-soft">
        No month has closed yet. The {firstLabel} winners show here from {firstNext}, once its voting ends.{' '}
        <Link href="/vote" className="font-bold text-sun hover:text-sun-deep">
          Vote now
        </Link>
        .
      </p>
    );

  return (
    <div className="space-y-14">
      {rounds.map((r) => {
        const d = data[r.id];
        return (
          <section key={r.id} aria-labelledby={`round-${r.id}`}>
            <h2 id={`round-${r.id}`} className="flex items-center gap-2 text-2xl">
              <Trophy className="h-5 w-5 text-gold" aria-hidden /> {r.label} {r.year} winners
            </h2>
            {!d ? (
              <p className="mt-3 text-ink-soft">Loading…</p>
            ) : !d.results ? (
              <p className="mt-3 text-ink-soft">
                {d.ballotMissing ? 'These results are not ready yet. Try again later.' : 'These results could not load just now. Try again in a minute.'}
              </p>
            ) : (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {d.results.map((c) => (
                  <li key={c.slug} className="card p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">{c.title}</p>
                    {!c.named ? (
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                        Not enough votes to name a winner this month ({c.total.toLocaleString()} cast; a winner needs {d.min ?? 25}).
                      </p>
                    ) : (
                      <>
                        <p className="mt-2 text-lg font-bold">
                          {c.winners.map((w, i) => (
                            <span key={w.slug}>
                              {i > 0 && (i === c.winners.length - 1 ? ' and ' : ', ')}
                              <Link href={`/eat/${w.slug}`} className="hover:text-sun-deep">
                                {w.name}
                              </Link>
                            </span>
                          ))}
                        </p>
                        <p className="text-sm text-ink-soft">
                          {c.tie
                            ? `${c.winners.length === 2 ? 'Tied' : `${c.winners.length}-way tie`} for first, ${c.winners[0].share}% each`
                            : `${c.winners[0].share}% of the vote`}
                        </p>
                        {c.runnersUp.length > 0 && (
                          <p className="mt-3 text-sm text-ink-soft">
                            Runners-up: {c.runnersUp.map((x) => `${x.name} (${x.share}%)`).join(', ')}
                          </p>
                        )}
                        <p className="mt-3 text-xs text-ink-faint">{c.total.toLocaleString()} votes</p>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
