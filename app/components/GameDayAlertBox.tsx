'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import type { GameDayAlert } from '../content/venues';

const elPasoToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Denver' });

/**
 * A notice for one big event whose rules differ from a venue's usual ones.
 * Pages only render it while `alert.until` hasn't passed at build time; this
 * also hides it in the browser once that El Paso day is over, in case the
 * daily rebuild runs late.
 */
export default function GameDayAlertBox({ alert, className = '' }: { alert: GameDayAlert; className?: string }) {
  const [over, setOver] = useState(false);
  useEffect(() => {
    if (elPasoToday() > alert.until) setOver(true);
  }, [alert.until]);
  if (over) return null;
  return (
    <section role="note" aria-label={alert.title} data-until={alert.until} className={`rounded-xl2 border-l-4 border-sun bg-sun/10 p-5 ${className}`}>
      <h2 className="flex items-start gap-2 font-heading text-lg text-ink">
        <AlertTriangle aria-hidden className="mt-1 h-5 w-5 shrink-0 text-sun" /> {alert.title}
      </h2>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-soft">
        {alert.items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      <p className="mt-3 text-sm">
        <Link href={alert.href} className="font-semibold text-sun underline underline-offset-4 hover:text-sun-deep">
          {alert.linkLabel}
        </Link>{' '}
        <span className="text-ink-soft">has gates, tickets and the rest. {alert.usualLabel}</span>
      </p>
    </section>
  );
}
