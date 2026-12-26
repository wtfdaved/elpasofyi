import Link from 'next/link';
import { NEWS, NEWS_CATEGORIES } from '../content/news';
import { CATEGORY_SLUGS } from '../lib/newsphoto';

/** "All · Events · Food · Outdoors ..." with a count each. Categories with no posts are left out. */
export default function NewsTabs({ active, className = '' }: { active?: string; className?: string }) {
  const tabs = NEWS_CATEGORIES.map((c) => ({ c, n: NEWS.filter((p) => p.category === c).length })).filter((t) => t.n > 0);
  const pill = (on: boolean) =>
    `inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors ${
      on ? 'border-ink bg-ink text-white' : 'border-sand-line bg-white text-ink hover:border-ink'
    }`;
  return (
    <nav aria-label="News sections" className={`no-scrollbar -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0 ${className}`}>
      <ul className="flex gap-2 pb-1">
        <li>
          <Link href="/news" className={pill(!active)} aria-current={!active ? 'page' : undefined}>
            All <span className="opacity-60">{NEWS.length}</span>
          </Link>
        </li>
        {tabs.map(({ c, n }) => (
          <li key={c}>
            <Link
              href={`/news/category/${CATEGORY_SLUGS[c]}`}
              className={pill(active === c)}
              aria-current={active === c ? 'page' : undefined}
            >
              {c} <span className="opacity-60">{n}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
