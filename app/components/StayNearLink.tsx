import { BedDouble } from 'lucide-react';

/** A small "Hotels near this event" link through our Stay22 ID. */
export default function StayNearLink({
  href,
  label = 'Hotels near this event',
  dark = false,
  className = '',
}: {
  href: string;
  label?: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${dark ? 'text-white/80 hover:text-white' : 'text-teal hover:text-teal-deep'} ${className}`}
    >
      <BedDouble aria-hidden className="h-3.5 w-3.5" /> {label}
    </a>
  );
}
