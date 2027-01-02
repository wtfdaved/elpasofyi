'use client';

import { useEffect, useRef, useState } from 'react';
import { Mail, X } from 'lucide-react';
import NewsletterForm from './NewsletterForm';
import { DROP_BOX_KEY, JOINED_EVENT, boxAllowed, browserStore, rememberClosed, rememberJoined } from '@/app/lib/drop-box';

export { DROP_BOX_KEY };

const TEXT = {
  en: {
    eyebrow: 'The Weekend Drop',
    title: 'El Paso weekend picks, coming soon',
    line: 'One free email. Join the list and get the first one. Unsubscribe any time.',
    close: 'Close',
  },
  es: {
    eyebrow: 'The Weekend Drop',
    title: 'Ideas para el fin de semana en El Paso, muy pronto',
    line: 'Un correo gratis (en inglés). Únete a la lista y recibe el primero. Date de baja cuando quieras.',
    close: 'Cerrar',
  },
} as const;

/**
 * A small Weekend Drop box that slides up once a reader is most of the way
 * through a story or guide. It shows once per visit at most, never again for
 * 30 days after it is closed, and never after a signup. It waits for the
 * cookie banner to be answered so the two never stack.
 */
export default function ReadAlongSignup({ lang = 'en' }: { lang?: 'en' | 'es' }) {
  const t = TEXT[lang];
  const [show, setShow] = useState(false);
  const [gone, setGone] = useState(false);
  // Set by a signup on this page, so a later scroll can't open the box.
  const joined = useRef(false);

  useEffect(() => {
    try {
      if (!boxAllowed(localStorage.getItem(DROP_BOX_KEY), Date.now())) return;
      if (sessionStorage.getItem(DROP_BOX_KEY)) return;
    } catch {
      return;
    }
    const onScroll = () => {
      if (joined.current) {
        window.removeEventListener('scroll', onScroll);
        return;
      }
      const doc = document.documentElement;
      const read = (window.scrollY + window.innerHeight) / doc.scrollHeight;
      const cookieOpen = document.querySelector('[data-cookie-banner]');
      if (read > 0.6 && !cookieOpen) {
        setShow(true);
        try {
          sessionStorage.setItem(DROP_BOX_KEY, '1');
        } catch {
          /* storage off: the box can show again next visit */
        }
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // A signup anywhere on the page counts, so the box does not come back. A signup in
  // another form hides the box; its own signup keeps the thank-you on screen until closed.
  useEffect(() => {
    const onJoined = (e: Event) => {
      joined.current = true;
      rememberJoined(browserStore());
      const placement = (e as CustomEvent<{ placement?: string }>).detail?.placement;
      if (placement !== 'read-along') setGone(true);
    };
    window.addEventListener(JOINED_EVENT, onJoined);
    return () => window.removeEventListener(JOINED_EVENT, onJoined);
  }, []);

  const close = () => {
    setGone(true);
    rememberClosed(browserStore(), new Date());
  };

  if (!show || gone) return null;

  return (
    <aside
      aria-label={t.eyebrow}
      data-no-print
      className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-lg animate-rise rounded-2xl border border-sand-line bg-white p-5 shadow-lift sm:bottom-5 sm:left-auto sm:right-5 sm:mx-0"
    >
      <button
        type="button"
        onClick={close}
        aria-label={t.close}
        className="absolute right-2 top-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-faint hover:bg-sand-deep hover:text-ink"
      >
        <X aria-hidden className="h-5 w-5" />
      </button>
      <p className="flex items-center gap-2 text-teal">
        <Mail aria-hidden className="h-4 w-4" />
        <span className="text-xs font-bold uppercase tracking-[0.16em]">{t.eyebrow}</span>
      </p>
      <p className="mt-2 pr-8 text-lg font-bold leading-snug text-ink">{t.title}</p>
      <p className="mt-1 text-sm text-ink-soft">{t.line}</p>
      <div className="mt-4">
        <NewsletterForm lang={lang} placement="read-along" />
      </div>
    </aside>
  );
}
