import Link from 'next/link';
import { ExternalLink, Megaphone } from 'lucide-react';
import { liveSponsor, type SponsorPage } from '../content/sponsors';

/**
 * The paid spot on /eat and /do. A live sponsor gets a card labeled "Sponsored",
 * kept apart from the editorial lists. With no live sponsor, a small house card
 * points businesses to /featured instead.
 */
export default function SponsorSlot({ page, className = '' }: { page: SponsorPage; className?: string }) {
  const sponsor = liveSponsor(page);

  if (sponsor) {
    return (
      <aside aria-label="Sponsored" className={`rounded-xl2 border-2 border-dashed border-gold bg-white p-5 sm:p-6 ${className}`}>
        <p className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-ink-faint">
          <Megaphone aria-hidden className="h-4 w-4 text-gold" /> Sponsored
        </p>
        <p className="mt-2 font-heading text-lg font-extrabold leading-snug text-ink">{sponsor.name}</p>
        <p className="mt-1 max-w-prose text-sm leading-relaxed text-ink-soft">{sponsor.blurb}</p>
        <a
          href={sponsor.href}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-sun hover:text-sun-deep"
        >
          {sponsor.linkLabel ?? `Visit ${sponsor.name}`} <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <p className="mt-3 text-xs text-ink-faint">
          A paid spot, separate from our list. Paying never changes who is on the list or where.{' '}
          <Link href="/featured" className="underline underline-offset-4 hover:text-sun">
            About sponsor spots
          </Link>
        </p>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Advertise on elpaso.fyi"
      className={`flex flex-col gap-2 rounded-xl2 border border-dashed border-sand-line bg-sand-deep/60 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <p className="text-ink-soft">
        <span className="font-bold text-ink">Your business here.</span> Featured spot, $49/month, clearly labeled and kept apart
        from our list.
      </p>
      <Link href="/featured" className="shrink-0 font-semibold text-sun hover:text-sun-deep">
        How it works →
      </Link>
    </aside>
  );
}
