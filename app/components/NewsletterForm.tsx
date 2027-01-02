'use client';

import { useId, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import type { SignupResult } from '@/app/lib/newsletter';
import { JOINED_EVENT, browserStore, rememberJoined, type SignupPlacement } from '@/app/lib/drop-box';

/** Text for the form. The server's own messages are English, so Spanish pages swap in their own. */
const TEXT = {
  en: {
    label: 'Email address',
    button: 'Subscribe',
    sending: 'Sending…',
    join: 'Join The Weekend Drop',
    fine: 'Free, and you can unsubscribe any time. See our',
    privacy: 'Privacy Policy',
    success: undefined,
    fallback: undefined,
    error: 'Something went wrong. Try again.',
  },
  es: {
    label: 'Correo electrónico',
    button: 'Suscribirme',
    sending: 'Enviando…',
    join: 'Únete a The Weekend Drop',
    fine: 'Es gratis y puedes darte de baja cuando quieras. Lee nuestra',
    privacy: 'Política de privacidad',
    success: 'Ya estás en la lista. The Weekend Drop empieza pronto y te llegará el primero.',
    fallback: 'Nuestro formulario tiene un problema. Puedes suscribirte en la página del boletín.',
    error: 'Algo salió mal. Inténtalo de nuevo.',
  },
} as const;

export default function NewsletterForm({
  lang = 'en',
  placement = 'inline',
}: {
  lang?: 'en' | 'es';
  placement?: SignupPlacement;
}) {
  const t = TEXT[lang];
  const inputId = useId();
  const messageId = useId();
  const fineId = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [fallbackUrl, setFallbackUrl] = useState<string | undefined>();
  // Blocks a second submit while the first is still on its way, even from a fast double tap.
  const sending = useRef(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setStatus('loading');
    setMessage('');
    setFallbackUrl(undefined);

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error(`signup answered ${res.status}`);
      const result = (await res.json()) as SignupResult;

      if (result.success) {
        // The signup worked, so show that first. Nothing after this line may turn it into an error.
        setStatus('success');
        setMessage(t.success ?? result.message);
        setEmail('');
        // Remembered in this browser only, so the read-along box never comes back after a signup
        // on any page. Only the form's placement goes with the event, never the address.
        // Storage can be blocked, so this is best effort.
        try {
          rememberJoined(browserStore());
          window.dispatchEvent(new CustomEvent(JOINED_EVENT, { detail: { placement } }));
        } catch {
          /* the signup still counts */
        }
      } else {
        setStatus('error');
        setMessage(lang === 'es' ? (result.fallbackUrl ? t.fallback ?? result.message : t.error) : result.message);
        setFallbackUrl(result.fallbackUrl);
      }
    } catch {
      setStatus('error');
      setMessage(t.error);
    } finally {
      sending.current = false;
    }
  };

  // The thank-you or error message stays on screen until the visitor changes the address or tries again.
  const onEmailChange = (value: string) => {
    setEmail(value);
    if (status === 'success' || status === 'error') {
      setStatus('idle');
      setMessage('');
      setFallbackUrl(undefined);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative" aria-busy={status === 'loading'}>
      <div className="flex flex-col sm:flex-row gap-3">
        <label htmlFor={inputId} className="sr-only">
          {t.label}
        </label>
        <input
          id={inputId}
          type="email"
          autoComplete="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          required
          aria-invalid={status === 'error' || undefined}
          aria-describedby={`${messageId} ${fineId}`}
          disabled={status === 'loading'}
          className="min-h-12 flex-1 rounded-full border border-sand-line bg-white px-5 py-3 font-sans text-sm text-ink placeholder-ink-faint transition-colors hover:border-ink/30 focus:border-sun disabled:cursor-not-allowed disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={status === 'loading' || !email}
          className="btn-primary whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send aria-hidden className="w-4 h-4" />
          <span className="sr-only sm:not-sr-only">{status === 'loading' ? t.sending : t.button}</span>
        </button>
      </div>

      {/* Status messages, announced by screen readers as they appear */}
      <div id={messageId} role="status" aria-live="polite">
      {status === 'success' && (
        <div className="mt-3 animate-fadeIn text-sm font-medium text-sage">
          ✓ {message}
        </div>
      )}
      {status === 'error' && (
        <div className="mt-3 animate-fadeIn text-sm font-medium text-chile">
          ✗ {message}
          {fallbackUrl && (
            <>
              {' '}
              <a
                href={fallbackUrl}
                target="_blank"
                rel="noopener"
                className="text-teal underline underline-offset-4"
              >
                {t.join}
              </a>
            </>
          )}
        </div>
      )}
      </div>
      <p id={fineId} className="mt-2 text-xs text-ink-faint">
        {t.fine}{' '}
        <a href="/privacy" className="underline underline-offset-2 hover:text-ink">
          {t.privacy}
        </a>
        .
      </p>
    </form>
  );
}
