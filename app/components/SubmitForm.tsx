'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { SITE } from '../content/site';

const KINDS = [
  { key: 'event', label: 'An event', subject: 'Event for elpaso.fyi' },
  { key: 'place', label: 'A place we are missing', subject: 'Place suggestion for elpaso.fyi' },
  { key: 'change', label: 'An opening, closing or move', subject: 'Opening or closing for elpaso.fyi' },
  { key: 'fix', label: 'A correction', subject: 'Correction for elpaso.fyi' },
] as const;

type Kind = (typeof KINDS)[number]['key'];

/**
 * Builds an email to the editors from a few fields and opens it in the
 * reader's own mail app. Nothing is sent from this page and nothing is
 * stored, so there is no account and no outside form service.
 */
export default function SubmitForm() {
  const [kind, setKind] = useState<Kind>('event');
  const [opened, setOpened] = useState(false);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    const picked = KINDS.find((k) => k.key === kind)!;
    const lines = [
      `What: ${picked.label}`,
      `Name: ${get('name')}`,
      kind === 'event' ? `Date and time: ${get('when')}` : '',
      `Where: ${get('where')}`,
      `Link: ${get('link')}`,
      '',
      get('details'),
      '',
      get('from') ? `From: ${get('from')}` : '',
    ].filter((l, i, a) => l !== '' || (a[i - 1] ?? '') !== '');
    const href = `mailto:${SITE.email}?subject=${encodeURIComponent(`${picked.subject}: ${get('name')}`)}&body=${encodeURIComponent(lines.join('\n'))}`;
    window.location.href = href;
    setOpened(true);
  };

  const field = 'mt-1.5 w-full rounded-xl border border-sand-line bg-white px-4 py-3 text-base text-ink placeholder:text-ink-faint focus:border-ink';
  const label = 'block text-sm font-bold text-ink';

  return (
    <form onSubmit={submit} className="space-y-5">
      <fieldset>
        <legend className={label}>What are you sending?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <label key={k.key} className={`pill cursor-pointer ${kind === k.key ? 'pill-on' : ''}`}>
              <input
                type="radio"
                name="kind"
                value={k.key}
                checked={kind === k.key}
                onChange={() => setKind(k.key)}
                className="sr-only"
              />
              {k.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className={label}>{kind === 'event' ? 'Event name' : 'Name of the place'}</span>
        <input name="name" required className={field} />
      </label>
      {kind === 'event' && (
        <label className="block">
          <span className={label}>Date and time</span>
          <input name="when" required placeholder="Saturday, January 9, 7 p.m." className={field} />
        </label>
      )}
      <label className="block">
        <span className={label}>Where</span>
        <input name="where" placeholder="Venue or address" className={field} />
      </label>
      <label className="block">
        <span className={label}>A link where we can check it</span>
        <input name="link" type="url" placeholder="https://" className={field} />
      </label>
      <label className="block">
        <span className={label}>Anything else we should know</span>
        <textarea name="details" rows={4} className={field} placeholder="Price, who it is for, what changed..." />
      </label>
      <label className="block">
        <span className={label}>Your name (optional)</span>
        <input name="from" className={field} />
      </label>
      <button type="submit" className="btn-primary">
        <Send className="h-4 w-4" aria-hidden /> Open it in my email
      </button>
      {opened && (
        <p className="text-sm text-ink-soft" role="status">
          Your email app should have opened with everything filled in. If it did not, send the details to{' '}
          <a href={`mailto:${SITE.email}`} className="font-semibold text-sun underline underline-offset-4">
            {SITE.email}
          </a>
          .
        </p>
      )}
    </form>
  );
}
