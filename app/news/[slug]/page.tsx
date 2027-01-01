import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import Breadcrumbs from '../../components/Breadcrumbs';
import ShareBar from '../../components/ShareBar';
import AdSlot from '../../components/AdSlot';
import { CATEGORY_SLUGS, postPhoto } from '../../lib/newsphoto';
import PagePhoto from '../../components/PagePhoto';
import { shareImage } from '../../content/photos';
import Prose from '../../components/Prose';
import EventList from '../../components/EventList';
import BookingBox from '../../components/BookingBox';
import { PartnerStayPicks } from '../../components/PartnerStays';
import WeekendDropSignup from '../../components/WeekendDropSignup';
import ReadAlongSignup from '../../components/ReadAlongSignup';
import PrintButton from '../../components/PrintButton';
import { NEWS, cardDate, formatDate, getPost, type NewsPost } from '../../content/news';
import { GUIDES, type Guide } from '../../content/guides';
import { SITE } from '../../content/site';
import { EVENT_POST_STAY_BOX } from '../../lib/event-stays';

export function generateStaticParams() {
  return NEWS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: 'Not found' };
  const image = shareImage(postPhoto(post), SITE.url);
  return {
    title: post.title,
    description: post.dek,
    alternates: { canonical: `/news/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.dek,
      url: `${SITE.url}/news/${post.slug}`,
      siteName: SITE.name,
      locale: 'en_US',
      type: 'article',
      publishedTime: post.date,
      ...(post.updated ? { modifiedTime: post.updated } : {}),
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.dek,
      images: [image.url],
    },
  };
}

/** Words in a post's tags or category that point to a guide's tags. */
const TAG_HINTS: Record<string, string[]> = {
  hiking: ['hiking', 'outdoors'],
  'franklin mountains': ['hiking', 'outdoors'],
  outdoors: ['outdoors', 'hiking'],
  parks: ['parks', 'outdoors'],
  free: ['free', 'budget'],
  family: ['family', 'kids'],
  kids: ['kids', 'family'],
  museum: ['museums'],
  history: ['museums'],
  downtown: ['downtown', 'walking'],
  food: ['food', 'tacos'],
  restaurant: ['food'],
  tacos: ['tacos', 'food'],
  border: ['border'],
  juarez: ['juarez', 'border'],
  weather: ['weather'],
  holidays: ['free', 'family'],
  events: ['free'],
};

/** Up to three guides that share the most tags with the post, filled from evergreen picks. */
function relatedGuides(post: NewsPost): Guide[] {
  if (post.related?.length) {
    const picked = post.related
      .map((slug) => GUIDES.find((g) => g.slug === slug))
      .filter((g): g is Guide => Boolean(g));
    if (picked.length) return picked.slice(0, 3);
  }
  const wanted = new Set<string>();
  for (const t of [...post.tags, post.category.toLowerCase()]) {
    for (const w of TAG_HINTS[t.toLowerCase()] ?? []) wanted.add(w);
  }
  const scored = GUIDES.map((g, i) => ({ g, i, score: g.tags.filter((t) => wanted.has(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((x) => x.g);
  const fallback = ['first-48-hours-in-el-paso', 'free-things-to-do-in-el-paso', 'weather-and-when-to-visit'];
  for (const slug of fallback) {
    const g = GUIDES.find((x) => x.slug === slug);
    if (g && !scored.includes(g)) scored.push(g);
  }
  return scored.slice(0, 3);
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const more = NEWS.filter((p) => p.slug !== post.slug).slice(0, 3);
  const photo = postPhoto(post);
  // Every Events post gets a hotel box; posts with their own keep theirs.
  const stayBox = post.stayBox ?? (post.category === 'Events' ? EVENT_POST_STAY_BOX : undefined);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.dek,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    url: `${SITE.url}/news/${post.slug}`,
    author: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    keywords: post.tags.join(', '),
    ...(photo ? { image: shareImage(photo, SITE.url).url } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <article className="container-custom py-12 sm:py-16">
        <Breadcrumbs
          items={[
            { label: 'News', href: '/news' },
            { label: post.category, href: `/news/category/${CATEGORY_SLUGS[post.category]}` },
            { label: post.title },
          ]}
        />

        <header className="mt-8 max-w-prose">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link href={`/news/category/${CATEGORY_SLUGS[post.category]}`} className="chip chip-active hover:bg-sun hover:border-sun">
              {post.category}
            </Link>
            <span className="font-bold uppercase tracking-wider text-ink-faint">
              {formatDate(post.date)}
              {post.updated && post.updated !== post.date ? ` · Updated ${formatDate(post.updated)}` : ''} · {post.readMinutes} min read
            </span>
          </div>
          <h1 className="mt-5 text-4xl leading-tight sm:text-5xl">{post.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">{post.dek}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <ShareBar path={`/news/${post.slug}`} title={post.title} />
            <PrintButton label="Print" />
          </div>
        </header>

        <PagePhoto photo={photo} priority />

        <div className="mt-10">
          <Prose body={post.body} />
        </div>

        {post.events && post.events.length > 0 && (
          <div className="mt-8">
            <EventList events={post.events} slug={post.slug} />
          </div>
        )}

        <AdSlot place="news" className="mt-10" />

        {stayBox && (
          <div className="mt-10 max-w-prose">
            <BookingBox
              kind="hotels"
              campaign={`news_${post.slug.replace(/-/g, '_')}`}
              title={stayBox.title}
              body={stayBox.body}
            />
            {stayBox.picks && <PartnerStayPicks ids={stayBox.picks} />}
            <p className="mt-3 text-sm text-ink-soft">
              Want our picks first?{' '}
              <Link href="/stay" className="font-semibold text-sun underline underline-offset-4">
                See where to stay in El Paso
              </Link>
              , or{' '}
              <Link href="/stay#live-map" className="font-semibold text-sun underline underline-offset-4">
                compare live prices on our map
              </Link>
              .
            </p>
          </div>
        )}

        {post.sources && post.sources.length > 0 && (
          <section className="mt-10 max-w-prose rounded-card border-l-4 border-sage bg-white p-6">
            <h2 className="font-bold text-[0.7rem] uppercase tracking-[0.22em] text-ink-faint">Sources</h2>
            <ul className="mt-3 space-y-2">
              {post.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-sun hover:text-sun-deep"
                  >
                    {source.label} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-10 max-w-prose rounded-card border border-sand-line bg-white p-6 text-sm leading-relaxed text-ink-soft">
          Written by the {SITE.name} editors in El Paso. Spot something wrong?{' '}
          <a href={`mailto:${SITE.email}`} className="text-sun underline underline-offset-4">
            {SITE.email}
          </a>
          . Corrections get published, labeled as corrections.
        </div>

        <WeekendDropSignup className="mt-10 max-w-prose" />
        <ReadAlongSignup />

        <section className="mt-16 border-t border-sand-line pt-10">
          <h2 className="text-2xl">Related guides</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {relatedGuides(post).map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="card-hover p-6">
                <span className="font-bold text-[0.65rem] uppercase tracking-widest text-sun">Guide</span>
                <h3 className="mt-2 text-lg leading-snug">{g.title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{g.dek}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-16 border-t border-sand-line pt-10">
          <h2 className="text-2xl">More from The Dispatch</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {more.map((p) => (
              <Link key={p.slug} href={`/news/${p.slug}`} className="card-hover p-6">
                <span className="font-bold text-[0.65rem] uppercase tracking-widest text-sun">
                  {cardDate(p)}
                </span>
                <h3 className="mt-2 text-lg leading-snug">{p.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </>
  );
}
