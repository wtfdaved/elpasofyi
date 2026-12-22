import { ExternalLink, Ticket } from 'lucide-react';
import { viatorUrl } from '../lib/links';

export interface TourPick {
  title: string;
  /** Length as the operator lists it, e.g. "1 hour". */
  length: string;
  /** One line, in our words, from the listing. */
  detail: string;
  /** viator.com product path, e.g. "/tours/El-Paso/Museum-Pass/d50135-5566903P1". */
  path: string;
}

/** A short list of bookable tours that fit a page, through our Viator partner links. No prices: they change. */
export default function TourPicks({
  picks,
  campaign,
  title = 'Tours that fit this plan',
  className = '',
}: {
  picks: TourPick[];
  campaign: string;
  title?: string;
  className?: string;
}) {
  const rows = picks
    .map((p) => ({ ...p, href: viatorUrl(p.path, campaign) }))
    .filter((p): p is TourPick & { href: string } => Boolean(p.href));
  if (rows.length === 0) return null;
  return (
    <section className={`rounded-xl2 border border-sand-line bg-teal-soft p-6 ${className}`}>
      <h2 className="flex items-center gap-2 font-heading text-lg text-ink">
        <Ticket className="h-5 w-5 text-teal" /> {title}
      </h2>
      <ul className="mt-4 space-y-4">
        {rows.map((p) => (
          <li key={p.path}>
            <a
              href={p.href}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-teal-deep underline-offset-4 hover:underline"
            >
              {p.title} <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              <span className="font-semibold text-ink">{p.length}.</span> {p.detail}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-ink-faint">
        Opens Viator, where you see prices and dates. We may earn a commission at no cost to you.
      </p>
    </section>
  );
}
