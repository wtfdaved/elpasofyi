'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LENGTHS, LIKES, WHO, nextSaturday, planHref, type LengthId, type LikeId, type PlanInput, type WhoId } from '../lib/planner';

export default function PlanForm({
  initial,
  submitLabel = 'Build my trip',
  className = '',
}: {
  initial?: PlanInput;
  submitLabel?: string;
  className?: string;
}) {
  const router = useRouter();
  const [length, setLength] = useState<LengthId>(initial?.length ?? 'weekend');
  const [who, setWho] = useState<WhoId>(initial?.who ?? 'couple');
  const [likes, setLikes] = useState<LikeId[]>(initial?.likes ?? []);
  // The default start date depends on today, so it is filled in on the visitor's device.
  const [start, setStart] = useState<string>(initial?.start ?? '');
  useEffect(() => {
    if (!start) setStart(nextSaturday());
  }, [start]);

  const toggle = (id: LikeId) => setLikes((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  return (
    <form
      className={`flex flex-col gap-5 rounded-xl2 border border-sand-line bg-white p-6 shadow-card sm:p-7 ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        router.push(planHref({ length, who, likes, start: start || nextSaturday() }));
      }}
    >
      <h2 className="text-2xl">Plan my visit</h2>

      <fieldset>
        <legend className="mb-2 text-sm font-bold text-ink">How long?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {LENGTHS.map((l) => (
            <label
              key={l.id}
              className={`flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border px-2 text-center text-sm font-semibold transition-colors ${
                length === l.id ? 'border-2 border-teal bg-teal-soft text-teal' : 'border-sand-line text-ink-soft hover:border-ink'
              }`}
            >
              <input
                type="radio"
                name="len"
                value={l.id}
                checked={length === l.id}
                onChange={() => setLength(l.id)}
                className="sr-only"
              />
              {l.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-2 text-sm font-bold text-ink">
        {length === 'afternoon' || length === 'day' ? 'Which day?' : 'First day'}
        <input
          type="date"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          className="min-h-[48px] rounded-xl border border-sand-line bg-white px-3 font-medium"
        />
        <span className="text-xs font-normal text-ink-faint">We match every stop to the days it is open.</span>
      </label>

      <label className="flex flex-col gap-2 text-sm font-bold text-ink">
        Who is coming?
        <select
          value={who}
          onChange={(e) => setWho(e.target.value as WhoId)}
          className="min-h-[48px] rounded-xl border border-sand-line bg-white px-3 font-medium"
        >
          {WHO.map((w) => (
            <option key={w.id} value={w.id}>
              {w.label}
            </option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-bold text-ink">What sounds good?</legend>
        <div className="flex flex-wrap gap-2">
          {LIKES.map((l) => {
            const on = likes.includes(l.id);
            return (
              <label key={l.id} className={`pill cursor-pointer ${on ? 'pill-on' : ''}`}>
                <input type="checkbox" checked={on} onChange={() => toggle(l.id)} className="sr-only" />
                {l.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <button type="submit" className="btn-primary min-h-[52px] text-base font-extrabold">
        {submitLabel}
      </button>
    </form>
  );
}
