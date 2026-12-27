'use client';

import { useEffect, useState } from 'react';
import { Mail, X } from 'lucide-react';
import NewsletterForm from './NewsletterForm';

/** Kept in the browser's own storage: "closed" with a date, or "joined". Never sent anywhere. */
export const DROP_BOX_KEY = 'epfyi-drop-box';
const QUIET_DAYS = 30;

const TEXT = {
  en: {
    eyebrow: 'The Weekend Drop',
    title: 'What is worth doing in El Paso this weekend',
    line: 'One free email each week. Unsubscribe any time.',
    close: 'Close',
  },
  es: {
    eyebrow: 'The Weekend Drop',
    title: 'Qué vale la pena hacer en El Paso este fin de semana',
    line: 'Un correo gratis cada semana (en inglés). Date de baja cuando quieras.',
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

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DROP_BOX_KEY);
      if (saved === 'joined') return;
      if (saved?.startsWith('closed:')) {
        const when = Date.parse(saved.slice(7));
        if (Number.isFinite(when) && Date.now() - when < QUIET_DAYS * 86_400_000) return;
      }
      if (sessionStorage.getItem(DROP_BOX_KEY)) return;
    } catch {
      return;
    }
    const onScroll = () => {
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

  // A signup anywhere on the page counts, so the box does not come back.
  useEffect(() => {
    const onJoined = () => {
      try {
        localStorage.setItem(DROP_BOX_KEY, 'joined');
      } catch {
        /* nothing to keep */
      }
    };
    window.addEventListener('epfyi:newsletter-joined', onJoined);
    return () => window.removeEventListener('epfyi:newsletter-joined', onJoined);
  }, []);

  const close = () => {
    setGone(true);
    try {
      localStorage.setItem(DROP_BOX_KEY, `closed:${new Date().toISOString()}`);
    } catch {
      /* nothing to keep */
    }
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
        <NewsletterForm lang={lang} />
      </div>
    </aside>
  );
}
