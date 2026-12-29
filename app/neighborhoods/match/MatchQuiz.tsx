'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';
import { QUESTIONS, rankMatches } from '../../lib/hood-match';

export interface MatchHood {
  slug: string;
  name: string;
  oneLiner: string;
  goIf: string;
  stayHref?: string;
}

export default function MatchQuiz({ hoods }: { hoods: MatchHood[] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(QUESTIONS.map(() => null));
  const complete = answers.every((a) => a !== null);

  let top: MatchHood[] = [];
  let runner: MatchHood | undefined;
  if (complete) {
    const r = rankMatches(hoods, answers as number[]);
    top = r.top;
    runner = r.next;
  }
  const best = top[0];
  const joint = top.slice(1);

  return (
    <div>
      <ol className="space-y-6">
        {QUESTIONS.map((question, qi) => (
          <li key={question.q} className="card p-5 sm:p-6">
            <fieldset>
              <legend className="font-heading text-lg text-ink">
                {qi + 1}. {question.q}
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {question.options.map((o, oi) => {
                  const on = answers[qi] === oi;
                  return (
                    <button
                      key={o.label}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setAnswers((cur) => cur.map((v, i) => (i === qi ? oi : v)))}
                      className={`pill text-left ${on ? 'border-ink bg-ink text-white hover:border-ink' : ''}`}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>

      <div className="mt-8" aria-live="polite">
        {best ? (
          <div className="rounded-xl2 border-2 border-sun bg-white p-6">
            <p className="eyebrow">{joint.length ? 'Your parts of town, tied' : 'Your part of town'}</p>
            <h2 className="mt-2 text-3xl">{best.name}</h2>
            <p className="mt-3 leading-relaxed text-ink-soft">{best.oneLiner}</p>
            <p className="mt-2 text-sm text-ink-soft">
              <strong className="text-ink">Go if:</strong> {best.goIf}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={`/neighborhoods/${best.slug}`} className="btn-primary">
                See {best.name}
              </Link>
              {best.stayHref && (
                <Link href={best.stayHref} className="btn-secondary">
                  {best.slug === 'across-the-line' ? 'Nearby places to stay, in Sunland Park, NM' : 'Nearby places to stay'}
                </Link>
              )}
            </div>
            {joint.length > 0 && (
              <p className="mt-5 text-sm text-ink-soft">
                Tied with it:{' '}
                {joint.map((h, n) => (
                  <span key={h.slug}>
                    {n > 0 && ', '}
                    <Link href={`/neighborhoods/${h.slug}`} className="font-semibold text-sun hover:text-sun-deep">
                      {h.name}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            {runner && joint.length === 0 && (
              <p className="mt-5 text-sm text-ink-soft">
                Close second:{' '}
                <Link href={`/neighborhoods/${runner.slug}`} className="font-semibold text-sun hover:text-sun-deep">
                  {runner.name}
                </Link>
              </p>
            )}
            <button
              type="button"
              onClick={() => setAnswers(QUESTIONS.map(() => null))}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-sun"
            >
              <RotateCcw className="h-4 w-4" /> Start over
            </button>
          </div>
        ) : (
          <p className="text-sm text-ink-faint">Answer all three to see your match.</p>
        )}
      </div>
    </div>
  );
}
