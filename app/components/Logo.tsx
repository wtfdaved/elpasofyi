import { MARK } from '../lib/badge';

/**
 * The elpaso.fyi mark: the Franklins under the Star on the Mountain, in the
 * site's own colors. The same drawing is the favicon and the app icon.
 */
export function LogoMark({ className = 'h-8 w-8', ring = false }: { className?: string; ring?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={className}>
      <defs>
        <clipPath id="elpaso-mark">
          <rect width="64" height="64" rx="14" />
        </clipPath>
      </defs>
      <g clipPath="url(#elpaso-mark)">
        <rect width="64" height="64" fill={MARK.sky} />
        <path d={MARK.backRidgePath} fill={MARK.backRidge} />
        <path d={MARK.ridgePath} fill={MARK.ridge} />
        <path d={MARK.starPath} fill={MARK.star} />
      </g>
      {ring && <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="13.25" fill="none" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.5" />}
    </svg>
  );
}

/** The mark plus the wordmark, with the dot in terracotta as on the footer and share card. */
export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className={`font-extrabold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>
      elpaso<span className="text-sun">.</span>fyi
    </span>
  );
}
