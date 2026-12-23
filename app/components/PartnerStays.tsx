import { BedDouble, ExternalLink, Home, Users } from 'lucide-react';
import { partnerStay, type PartnerStay } from '../content/partner-stays';

export const PARTNER_NOTE =
  'These buttons are affiliate links to Expedia and Vrbo. If you book, we may earn a commission at no cost to you. It never changes which places we list.';

/** One hotel (Expedia) or rental (Vrbo), with its booking button. */
export function PartnerStayCard({ stay, anchor = false }: { stay: PartnerStay; anchor?: boolean }) {
  const rental = stay.kind === 'rental';
  const Icon = rental ? Home : BedDouble;
  return (
    <article id={anchor ? stay.id : undefined} className="flex scroll-mt-24 flex-col rounded-xl2 border border-sand-line bg-white p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">{rental ? 'Vacation rental' : 'Hotel'}</span>
        <span className="text-xs font-bold text-teal-deep">{stay.bestFor}</span>
      </div>
      <h3 className="mt-3 flex items-start gap-2 text-lg font-extrabold leading-snug text-ink">
        <Icon className="mt-1 h-4 w-4 shrink-0 text-teal" /> {stay.name}
      </h3>
      {stay.blurb && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{stay.blurb}</p>}
      {stay.sleeps && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-ink-faint">
          <Users className="h-3.5 w-3.5" /> Sleeps {stay.sleeps}
        </p>
      )}
      <a
        href={stay.url}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="btn-base mt-4 self-start rounded-xl bg-teal text-white hover:bg-teal-deep"
      >
        {rental ? 'See it on Vrbo' : 'See it on Expedia'} <ExternalLink className="h-4 w-4" />
      </a>
    </article>
  );
}

/** A few hand-picked stays for a guide or post, with the commission note above them. */
export function PartnerStayPicks({ ids, title = 'A few places we would book' }: { ids: string[]; title?: string }) {
  const stays = ids.map(partnerStay).filter((s): s is PartnerStay => Boolean(s));
  if (!stays.length) return null;
  return (
    <div className="mt-6">
      <p className="font-extrabold text-ink">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-ink-faint">{PARTNER_NOTE}</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {stays.map((s) => (
          <PartnerStayCard key={s.id} stay={s} />
        ))}
      </div>
    </div>
  );
}
