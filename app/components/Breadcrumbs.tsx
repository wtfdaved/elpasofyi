import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { SITE } from '../content/site';

export type Crumb = { label: string; href?: string };

/**
 * "Home › News › This post", with the matching BreadcrumbList data so search
 * results can show the path instead of a bare URL. The last crumb is the page
 * itself and is not a link.
 */
export default function Breadcrumbs({
  items,
  className = '',
  homeLabel = 'Home',
}: {
  items: Crumb[];
  className?: string;
  homeLabel?: string;
}) {
  const all: Crumb[] = [{ label: homeLabel, href: '/' }, ...items];
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${SITE.url}${c.href === '/' ? '' : c.href}` } : {}),
    })),
  };
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-faint">
        {all.map((c, i) => (
          <li key={`${c.label}-${i}`} className="flex min-w-0 items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden />}
            {c.href && i < all.length - 1 ? (
              <Link href={c.href} className="font-medium hover:text-sun">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="truncate font-medium text-ink-soft max-sm:max-w-[14rem]">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
