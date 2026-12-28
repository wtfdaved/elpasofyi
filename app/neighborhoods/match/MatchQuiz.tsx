'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';

export interface MatchHood {
  slug: string;
  name: string;
  oneLiner: string;
  goIf: string;
  stayHref?: string;
}

type Weights = Record<string, number>;

interface Question {
  q: string;
  options: { label: string; w: Weights }[];
}

/**
 * Three quick questions, each answer adding points to the parts of town our
 * neighborhood profiles say fit it (their "go if" lines). Ties go to the
 * earlier neighborhood in the list. Runs only in the browser; nothing is saved.
 */
const QUESTIONS: Question[] = [
  {
    q: 'What would make the trip?',
    options: [
      { label: 'Dinner, a show and a bar, all on foot', w: { downtown: 3, 'kern-place': 2 } },
      { label: 'Murals, old houses and border history', w: { 'segundo-barrio': 3, 'sunset-heights': 2, 'lower-valley-mission-valley': 1 } },
      { label: 'Mountains and trailheads', w: { 'west-side-upper-valley': 3, northeast: 3 } },
      { label: 'Missions and the oldest history in the region', w: { 'lower-valley-mission-valley': 3, 'across-the-line': 1 } },
      { label: 'Patios and a night out near UTEP', w: { 'kern-place': 3, downtown: 1 } },
      { label: 'Seeing both sides of the border', w: { 'across-the-line': 3, 'segundo-barrio': 2 } },
    ],
  },
  {
    q: 'How do you want to get around?',
    options: [
      { label: 'Walk as much as I can', w: { downtown: 2, 'kern-place': 2, 'sunset-heights': 1, 'segundo-barrio': 1 } },
      { label: 'I have a car and like to explore', w: { 'west-side-upper-valley': 1, 'east-side': 2, 'lower-valley-mission-valley': 1, northeast: 1 } },
      { label: 'A little of both', w: { 'five-points-manhattan-heights': 2, 'sunset-heights': 1, 'west-side-upper-valley': 1 } },
    ],
  },
  {
    q: 'And what else?',
    options: [
      { label: 'The widest choice of restaurants', w: { 'west-side-upper-valley': 2, 'east-side': 2 } },
      { label: 'Somewhere that is changing right now', w: { 'five-points-manhattan-heights': 3, downtown: 1 } },
      { label: 'Visiting someone at Fort Bliss', w: { northeast: 3, 'east-side': 1 } },
      { label: 'Heading out to the desert past town', w: { 'east-side': 3, northeast: 1 } },
      { label: 'Just get me close to the action', w: { downtown: 2, 'kern-place': 1 } },
    ],
  },
];

export default function MatchQuiz({ hoods }: { hoods: MatchHood[] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(QUESTIONS.map(() => null));
  const complete = answers.every((a) => a !== null);

  let best: MatchHood | undefined;
  let runner: MatchHood | undefined;
  if (complete) {
    const score = new Map(hoods.map((h) => [h.slug, 0]));
    answers.forEach((a, qi) => {
      const w = QUESTIONS[qi].options[a as number].w;
      for (const [slug, pts] of Object.entries(w)) score.set(slug, (score.get(slug) ?? 0) + pts);
    });
    const ranked = [...hoods].sort((x, y) => (score.get(y.slug) ?? 0) - (score.get(x.slug) ?? 0));
    [best, runner] = ranked;
  }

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
            <p className="eyebrow">Your part of town</p>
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
                  Where to stay there
                </Link>
              )}
            </div>
            {runner && (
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
