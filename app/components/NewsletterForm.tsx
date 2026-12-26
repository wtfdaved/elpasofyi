'use client';

import { useId, useState } from 'react';
import { Send } from 'lucide-react';
import { subscribeToNewsletter } from '@/app/actions/newsletter';

/** Text for the form. The server's own messages are English, so Spanish pages swap in their own. */
const TEXT = {
  en: {
    label: 'Email address',
    button: 'Subscribe',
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
    join: 'Únete a The Weekend Drop',
    fine: 'Es gratis y puedes darte de baja cuando quieras. Lee nuestra',
    privacy: 'Política de privacidad',
    success: 'Ya estás en la lista. Busca The Weekend Drop en tu correo.',
    fallback: 'Nuestro formulario tiene un problema. Puedes suscribirte en la página del boletín.',
    error: 'Algo salió mal. Inténtalo de nuevo.',
  },
} as const;

export default function NewsletterForm({ lang = 'en' }: { lang?: 'en' | 'es' }) {
  const t = TEXT[lang];
  const inputId = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [fallbackUrl, setFallbackUrl] = useState<string | undefined>();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('loading');
    setFallbackUrl(undefined);

    try {
      const formData = new FormData();
      formData.append('email', email);

      const result = await subscribeToNewsletter(formData);

      if (result.success) {
        setStatus('success');
        setMessage(t.success ?? result.message);
        setEmail('');

        // Reset after 5 seconds
        setTimeout(() => {
          setStatus('idle');
          setMessage('');
        }, 5000);
      } else {
        setStatus('error');
        setMessage(lang === 'es' ? (result.fallbackUrl ? t.fallback ?? result.message : t.error) : result.message);
        setFallbackUrl(result.fallbackUrl);

        // A plain error clears after 5 seconds. When there is a backup signup link,
        // keep it on screen so the visitor has time to use it.
        if (!result.fallbackUrl) {
          setTimeout(() => {
            setStatus('idle');
            setMessage('');
          }, 5000);
        }
      }
    } catch {
      setStatus('error');
      setMessage(t.error);

      // Reset after 5 seconds
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 5000);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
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
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={status === 'loading'}
          className="min-h-12 flex-1 rounded-full border border-sand-line bg-white px-5 py-3 font-sans text-sm text-ink placeholder-ink-faint transition-colors hover:border-ink/30 focus:border-sun disabled:cursor-not-allowed disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={status === 'loading' || !email}
          className="btn-primary whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send aria-hidden className="w-4 h-4" />
          <span className="sr-only sm:not-sr-only">{t.button}</span>
        </button>
      </div>

      {/* Status messages, announced by screen readers as they appear */}
      <div aria-live="polite">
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
      <p className="mt-2 text-xs text-ink-faint">
        {t.fine}{' '}
        <a href="/privacy" className="underline underline-offset-2 hover:text-ink">
          {t.privacy}
        </a>
        .
      </p>
    </form>
  );
}
