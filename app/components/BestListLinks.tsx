import Link from 'next/link';
import { Trophy } from 'lucide-react';
import { BEST_LISTS, listSize, type ListGroup } from '../content/best-lists';

/** A row of links to the Best of El Paso lists, for the top of /eat and /do. */
export default function BestListLinks({ groups, className = '' }: { groups: ListGroup[]; className?: string }) {
  const lists = BEST_LISTS.filter((l) => groups.includes(l.group) && listSize(l) >= 3);
  return (
    <nav aria-label="Best of El Paso lists" className={className}>
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-ink-faint">
        <Trophy aria-hidden className="h-4 w-4 text-sun" /> Best of El Paso lists
      </p>
      <ul className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        {lists.map((l) => (
          <li key={l.slug} className="shrink-0">
            <Link href={`/best/${l.slug}`} className="chip whitespace-nowrap hover:border-sun hover:text-sun">
              {l.title.replace(/^The best /, '').replace(/ in (downtown )?El Paso$/, (_m: string, d?: string) => (d ? ' downtown' : ''))}
            </Link>
          </li>
        ))}
        <li className="shrink-0">
          <Link href="/best" className="chip whitespace-nowrap font-bold text-sun hover:border-sun">
            All lists →
          </Link>
        </li>
      </ul>
    </nav>
  );
}
