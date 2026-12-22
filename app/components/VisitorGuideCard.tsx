import { BookOpen, ExternalLink } from 'lucide-react';
import { SITE } from '../content/site';

/** The guides in the printable El Paso Visitor Guide. */
export const VISITOR_GUIDE_SLUGS = [
  'first-48-hours-in-el-paso',
  'downtown-on-foot',
  'tex-mex-crawl',
  'mountain-day',
  'free-things-to-do-in-el-paso',
  'el-paso-with-kids',
  'parks-and-trails',
  'getting-around-el-paso',
  'weather-and-when-to-visit',
  'crossing-into-juarez',
];

/** Where the card sits, sent to Gumroad as utm_campaign so each sale shows its page. */
export type GuideCardPlacement = 'guides-index' | 'guide-page' | 'plan-sidebar';

/** The Gumroad link with tracking tags. The product link itself is unchanged. */
export function visitorGuideHref(placement: GuideCardPlacement): string {
  const u = new URL(SITE.visitorGuideUrl);
  u.searchParams.set('utm_source', 'elpasofyi');
  u.searchParams.set('utm_medium', 'site');
  u.searchParams.set('utm_campaign', placement);
  return u.toString();
}

/** A small card for our own $5 printable guide on Gumroad. */
export default function VisitorGuideCard({ className = '', placement }: { className?: string; placement: GuideCardPlacement }) {
  if (!SITE.visitorGuideUrl) return null;
  return (
    <div className={`rounded-xl2 border border-sand-line bg-white p-6 ${className}`}>
      <p className="flex items-center gap-2 font-extrabold text-ink">
        <BookOpen className="h-5 w-5 text-sun" /> Take it with you: the El Paso Visitor Guide
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        Ten of our guides in one printable PDF, with a trip planner and a packing list. Print it or keep it on your phone. $5.
      </p>
      <a
        href={visitorGuideHref(placement)}
        target="_blank"
        rel="noopener"
        className="btn-base mt-4 rounded-xl bg-sun text-white hover:bg-sun-deep"
      >
        Get the guide on Gumroad <ExternalLink className="h-4 w-4" />
      </a>
      <p className="mt-3 text-xs text-ink-faint">Sold by elpaso.fyi through Gumroad, which handles payment and the download.</p>
    </div>
  );
}
