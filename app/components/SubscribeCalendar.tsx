'use client';

import { useState } from 'react';
import { CalendarPlus, Check, Link2 } from 'lucide-react';
import { SITE } from '../content/site';

// Same address as FEED_PATH in lib/calendar.ts (kept here so the events data stays out of the browser bundle).
const FEED = '/events/calendar.ics';

/**
 * "Put El Paso's events in your own calendar." Subscribing (not downloading)
 * means the calendar app checks our feed again by itself, so new dates show up
 * without the reader coming back.
 */
export default function SubscribeCalendar({ className = '' }: { className?: string }) {
  const https = `${SITE.url}${FEED}`;
  const webcal = https.replace(/^https:/, 'webcal:');
  const google = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(https);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this calendar address', https);
    }
  };
  const btn =
    'inline-flex min-h-10 items-center gap-2 rounded-full border border-sand-line bg-white px-4 py-2 text-sm font-bold text-ink transition hover:border-sun hover:text-sun';
  return (
    <section aria-labelledby="subscribe-cal-h" className={`rounded-xl2 border border-sand-line bg-white/70 p-5 sm:p-6 ${className}`} data-no-print>
      <h2 id="subscribe-cal-h" className="flex items-center gap-2 text-lg font-bold">
        <CalendarPlus aria-hidden className="h-5 w-5 text-teal" /> Put El Paso&rsquo;s events in your calendar
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-ink-soft">
        Subscribe once and every confirmed date on our calendar shows up in your own, with new ones added as we confirm them.
        Free, and you can remove it any time from your calendar app.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={google} target="_blank" rel="noopener noreferrer" className={btn}>
          Google Calendar
        </a>
        <a href={webcal} className={btn}>
          Apple or Outlook
        </a>
        <button type="button" onClick={copy} className={btn}>
          {copied ? <Check aria-hidden className="h-4 w-4 text-teal" /> : <Link2 aria-hidden className="h-4 w-4" />}
          {copied ? 'Address copied' : 'Copy the address'}
        </button>
      </div>
    </section>
  );
}
