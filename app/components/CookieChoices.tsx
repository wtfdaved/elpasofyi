'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CONSENT_KEY, EUROPE_TZ } from '../lib/consent';

/**
 * Cookie choices.
 *
 * Google Analytics and ad cookies start off for visitors in the EEA, the UK and
 * Switzerland (Consent Mode defaults in app/layout.tsx), and the Stay22 booking
 * script waits for a yes there too. Ad consent in Europe comes from Google's own
 * certified message, not this banner; "Decline" here turns ad cookies off anywhere. This banner asks those visitors once, and the
 * footer's "Cookie choices" button reopens it for anyone. The answer is kept in
 * localStorage under CONSENT_KEY and sent to Google as a consent update.
 *
 * Timezone is only a hint for whom to ask: Google decides by region who starts
 * with cookies off, so a wrong guess here never turns cookies on without a yes.
 */

const OPEN_EVENT = 'epfyi:cookie-choices';

type Choice = 'granted' | 'denied';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    epfyiLoadStay22?: () => void;
  }
}

function looksEuropean(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return new RegExp(EUROPE_TZ).test(tz);
  } catch {
    return false;
  }
}

export function CookieChoicesButton({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={(e) => window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: e.currentTarget }))}
    >
      Cookie choices
    </button>
  );
}

export default function CookieChoices() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const acceptRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(CONSENT_KEY);
    } catch {}
    if (saved !== 'granted' && saved !== 'denied' && looksEuropean()) setOpen(true);

    const onOpen = (e: Event) => {
      opener.current = ((e as CustomEvent).detail as HTMLElement) || null;
      setOpen(true);
      setTimeout(() => acceptRef.current?.focus(), 0);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  const choose = useCallback((choice: Choice) => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {}
    // A yes here turns on Analytics. Ad cookies follow the defaults in
    // app/layout.tsx: outside Europe a yes puts back the same ad settings a
    // reload would give (on, but never personalised when the browser sends
    // Global Privacy Control), so the page and the next visit agree; in Europe
    // ads stay with Google's own consent message. A no turns everything off.
    let gpc = false;
    try {
      gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    } catch {}
    window.gtag?.(
      'consent',
      'update',
      choice === 'denied'
        ? { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }
        : looksEuropean()
          ? { analytics_storage: 'granted' }
          : {
              analytics_storage: 'granted',
              ad_storage: 'granted',
              ad_user_data: gpc ? 'denied' : 'granted',
              ad_personalization: gpc ? 'denied' : 'granted',
            },
    );
    if (choice === 'granted') window.epfyiLoadStay22?.();
    setOpen(false);
    const back = opener.current;
    opener.current = null;
    if (back && document.contains(back)) back.focus();
  }, []);

  if (!open) return null;

  return (
    <section
      aria-label="Cookie choices"
      data-cookie-banner
      onKeyDown={(e) => {
        if (e.key === 'Escape' && opener.current) {
          setOpen(false);
          opener.current.focus();
          opener.current = null;
        }
      }}
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-2xl border border-sand-line bg-white p-5 text-ink shadow-card sm:bottom-5"
    >
      <h2 className="text-base font-bold">Cookie choices</h2>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
        We use Google Analytics to count visits, and Stay22 to credit hotel bookings made through our
        links. In the EU, UK and Switzerland they only set cookies if you say yes; elsewhere they are on
        unless you decline. Google, which shows the ads here, asks about ad cookies separately in Europe,
        and Decline turns those off too.{' '}
        <Link href="/privacy#cookies" className="font-semibold text-teal underline underline-offset-2">
          Privacy Policy
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button ref={acceptRef} type="button" className="btn-primary min-h-[44px]" onClick={() => choose('granted')}>
          Accept cookies
        </button>
        <button type="button" className="btn-secondary min-h-[44px]" onClick={() => choose('denied')}>
          Decline
        </button>
      </div>
    </section>
  );
}
