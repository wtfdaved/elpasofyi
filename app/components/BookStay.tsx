import { ExternalLink } from 'lucide-react';
import type { Stay } from '../content/stays';
import { stay22Url } from '../lib/links';

/** "Check prices and dates" for one hotel, through our Stay22 affiliate link. */
export default function BookStay({ stay, campaign, className = '' }: { stay: Stay; campaign: string; className?: string }) {
  if (stay.bookable === false || !stay.address) return null;
  const href = stay22Url({ hotelname: stay.name, address: stay.address, campaign });
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className={`btn-base rounded-xl bg-teal text-white hover:bg-teal-deep ${className}`}
    >
      Check prices and dates <ExternalLink className="h-4 w-4" />
    </a>
  );
}

export const AFFILIATE_NOTE =
  'When you book a hotel, tour or rental car through our links we may earn a commission, at no cost to you. It never changes which places we recommend.';
