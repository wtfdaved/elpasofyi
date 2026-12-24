import { elPasoToday, type SponsorPage } from '../content/sponsors';
import SponsorSlotClient from './SponsorSlotClient';

/**
 * The paid spot on /eat and /do. A live sponsor gets a card labeled "Sponsored",
 * kept apart from the editorial lists. With no live sponsor, or when the entry
 * fails a safety check in content/sponsors.ts, a small house card points
 * businesses to /featured instead.
 *
 * The server passes the day it rendered the page; the browser then checks the
 * date again, so a cached page never shows a card outside its paid dates.
 */
export default function SponsorSlot({ page, className = '' }: { page: SponsorPage; className?: string }) {
  return <SponsorSlotClient page={page} renderedDay={elPasoToday()} className={className} />;
}
