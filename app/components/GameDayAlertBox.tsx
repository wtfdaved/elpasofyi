'use client';

import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import type { GameDayAlert } from '../content/venues';
import { alertOver } from '../lib/alert-day';
import { useElPasoDay } from '../lib/useElPasoDay';

/**
 * A notice for one big event whose rules differ from a venue's usual ones.
 * Pages only render it while `alert.until` hasn't passed at build time. In the
 * browser it checks the El Paso day when the page is read, and again at
 * midnight and when the reader comes back to a tab left open, so it drops
 * the moment that day is over, whenever the site was last rebuilt.
 */
export default function GameDayAlertBox({ alert, className = '' }: { alert: GameDayAlert; className?: string }) {
  const today = useElPasoDay();
  if (alertOver(alert.until, today)) return null;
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
