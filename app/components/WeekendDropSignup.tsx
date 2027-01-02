import { Mail } from 'lucide-react';
import NewsletterForm from './NewsletterForm';

const COPY = {
  en: {
    pitch: 'El Paso weekend picks in one free email, coming soon. Join the list and get the first one.',
  },
  es: {
    pitch: 'Ideas para el fin de semana en El Paso en un correo gratis (en inglés), muy pronto. Únete a la lista y recibe el primero.',
  },
} as const;

/** The Weekend Drop signup at the end of guides and news posts. Same form as the homepage. */
export default function WeekendDropSignup({ lang = 'en', className = '' }: { lang?: 'en' | 'es'; className?: string }) {
  return (
    <section aria-labelledby="weekend-drop-h" className={`rounded-xl2 bg-teal-soft p-6 sm:p-8 ${className}`}>
      <p id="weekend-drop-h" className="flex items-center gap-2 text-teal">
        <Mail aria-hidden className="h-4 w-4" />
        <span className="text-xs font-bold uppercase tracking-[0.16em]">The Weekend Drop</span>
      </p>
      <p className="mt-2 leading-relaxed text-ink-soft">{COPY[lang].pitch}</p>
      <div className="mt-4">
        <NewsletterForm lang={lang} />
      </div>
    </section>
  );
}
