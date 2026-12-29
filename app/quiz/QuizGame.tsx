'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, RotateCcw, Share2, X } from 'lucide-react';
import { QUIZ, ROUND, verdict, type QuizQuestion } from '../content/quiz';
import { SITE } from '../content/site';

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * The same question with its four choices in a random order, the right answer
 * still pointing at the right choice. Dealt once per round, so the choices stay
 * put while the reader sees the feedback.
 */
export function shuffleChoices(q: QuizQuestion): QuizQuestion {
  const order = shuffle(q.choices.map((_, n) => n));
  return { ...q, choices: order.map((n) => q.choices[n]), answer: order.indexOf(q.answer) };
}

/**
 * Ten questions from the pool, a new mix each round. The first render uses the
 * first ten in order so the server HTML matches; the browser then deals a
 * shuffled round. Nothing is saved or sent anywhere.
 */
export default function QuizGame() {
  const [round, setRound] = useState<QuizQuestion[]>(() => QUIZ.slice(0, ROUND));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  const deal = useCallback(() => {
    setRound(shuffle(QUIZ).slice(0, ROUND).map(shuffleChoices));
    setI(0);
    setPicked(null);
    setScore(0);
    setDone(false);
    setCopied(false);
  }, []);

  useEffect(() => {
    deal();
  }, [deal]);

  const q = round[i];

  const choose = (n: number) => {
    if (picked !== null) return;
    setPicked(n);
    if (n === q.answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (i + 1 >= round.length) {
      setDone(true);
      return;
    }
    setI(i + 1);
    setPicked(null);
  };

  const share = async () => {
    const text = `I got ${score}/${round.length} on the El Paso quiz. How El Paso are you?`;
    const url = `${SITE.url}/quiz`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'How El Paso are you?', text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
    } catch {
      // The visitor closed the share sheet, or the clipboard is blocked.
    }
  };

  if (done) {
    return (
      <div className="card p-6 text-center sm:p-10" aria-live="polite">
        <p className="eyebrow">Your score</p>
        <p className="mt-2 font-heading text-6xl text-ink">
          {score}
          <span className="text-2xl text-ink-faint">/{round.length}</span>
        </p>
        <p className="mt-3 text-lg text-ink-soft">{verdict(score)}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={share} className="btn-primary inline-flex items-center gap-2">
            <Share2 className="h-4 w-4" /> {copied ? 'Copied, paste it anywhere' : 'Share my score'}
          </button>
          <button type="button" onClick={deal} className="btn-secondary inline-flex items-center gap-2">
            <RotateCcw className="h-4 w-4" /> New questions
          </button>
        </div>
        <p className="mt-6 text-sm text-ink-soft">
          Brush up with <Link href="/guides/hidden-gems-el-paso" className="font-semibold text-sun hover:text-sun-deep">the hidden gems</Link>{' '}
          or <Link href="/faq" className="font-semibold text-sun hover:text-sun-deep">the El Paso FAQ</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-5 sm:p-8">
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.18em] text-ink-faint">
        <span>
          Question {i + 1} of {round.length}
        </span>
        <span>Score {score}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand-line" aria-hidden>
        <div className="h-full bg-sun transition-all" style={{ width: `${((i + (picked !== null ? 1 : 0)) / round.length) * 100}%` }} />
      </div>
      <h2 className="mt-6 font-heading text-xl leading-snug text-ink sm:text-2xl">{q.q}</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {q.choices.map((c, n) => {
          const isAnswer = n === q.answer;
          const isPicked = n === picked;
          const state =
            picked === null
              ? 'border-sand-line bg-white hover:border-sun'
              : isAnswer
                ? 'border-sage bg-sage/10'
                : isPicked
                  ? 'border-red-400 bg-red-50'
                  : 'border-sand-line bg-white opacity-60';
          return (
            <li key={c}>
              <button
                type="button"
                onClick={() => choose(n)}
                disabled={picked !== null}
                className={`flex w-full items-center justify-between gap-3 rounded-xl2 border-2 px-4 py-3 text-left font-semibold text-ink transition ${state}`}
              >
                <span>{c}</span>
                {picked !== null && isAnswer && <Check aria-label="Right answer" className="h-5 w-5 shrink-0 text-sage" />}
                {picked !== null && isPicked && !isAnswer && <X aria-label="Your answer" className="h-5 w-5 shrink-0 text-red-500" />}
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <div className="mt-5" aria-live="polite">
          <p className="font-bold text-ink">{picked === q.answer ? 'Right!' : 'Not quite.'}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            {q.why}{' '}
            <Link href={q.href} className="font-semibold text-sun hover:text-sun-deep">
              Read more
            </Link>
          </p>
          <button type="button" onClick={next} className="btn-primary mt-5">
            {i + 1 >= round.length ? 'See my score' : 'Next question'}
          </button>
        </div>
      )}
    </div>
  );
}
