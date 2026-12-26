import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Breadcrumbs from '../../../components/Breadcrumbs';
import NewsCard from '../../../components/NewsCard';
import NewsTabs from '../../../components/NewsTabs';
import PhotoCredits from '../../../components/PhotoCredits';
import { NEWS, type NewsCategory } from '../../../content/news';
import { SITE } from '../../../content/site';
import { CATEGORY_SLUGS, categoryFromSlug, postPhotoKey } from '../../../lib/newsphoto';

const BLURB: Record<NewsCategory, { title: string; dek: string }> = {
  Events: {
    title: 'El Paso events and things to do this week',
    dek: 'Our weekly picks, holiday plans and game-day guides, newest first. Every date is checked with the organizer.',
  },
  Food: {
    title: 'El Paso food news',
    dek: 'New openings, seasonal eating and where to get it, newest first.',
  },
  Outdoors: {
    title: 'El Paso outdoors',
    dek: 'Trails, parks, the tramway and how to handle the heat and the monsoon.',
  },
  Dispatch: {
    title: 'Dispatches from El Paso',
    dek: 'Explainers and seasonal reads on how the city actually works.',
  },
  'Site Update': {
    title: 'Site updates',
    dek: 'What we added to elpaso.fyi and what is coming next.',
  },
};

const posts = (c: NewsCategory) => NEWS.filter((p) => p.category === c);

export function generateStaticParams() {
  return (Object.keys(CATEGORY_SLUGS) as NewsCategory[])
    .filter((c) => posts(c).length > 0)
    .map((c) => ({ slug: CATEGORY_SLUGS[c] }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = categoryFromSlug(slug);
  if (!c) return { title: 'Not found' };
  return {
    title: BLURB[c].title,
    description: BLURB[c].dek,
    alternates: { canonical: `/news/category/${slug}` },
  };
}

export default async function NewsCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = categoryFromSlug(slug);
  if (!c || posts(c).length === 0) notFound();
  const list = posts(c);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: BLURB[c].title,
    url: `${SITE.url}/news/category/${slug}`,
    hasPart: list.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      datePublished: p.date,
      url: `${SITE.url}/news/${p.slug}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="container-custom py-12 sm:py-16">
        <Breadcrumbs items={[{ label: 'News', href: '/news' }, { label: c }]} />
        <header className="mt-8 max-w-3xl">
          <p className="eyebrow">The Dispatch · {c}</p>
          <h1 className="mt-3 text-4xl sm:text-5xl">{BLURB[c].title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">{BLURB[c].dek}</p>
        </header>
        <NewsTabs active={c} className="mt-8" />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <li key={p.slug}>
              <NewsCard post={p} />
            </li>
          ))}
        </ul>
        <PhotoCredits keys={list.map(postPhotoKey)} className="mt-10" />
      </div>
    </>
  );
}
