import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Download } from 'lucide-react';
import Breadcrumbs from '../../../components/Breadcrumbs';
import CopyBox from '../../../components/CopyBox';
import {
  BADGE_TARGETS,
  WEB_BADGE,
  badgeHref,
  captionFor,
  embedCode,
  getBadgeTarget,
  shortListing,
  type BadgeGroup,
} from '../../../lib/badge';

export const dynamicParams = false;

export function generateStaticParams() {
  return BADGE_TARGETS.map((t) => ({ group: t.group, slug: t.slug }));
}

type Params = { params: Promise<{ group: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { group, slug } = await params;
  const target = getBadgeTarget(group as BadgeGroup, slug);
  if (!target) return { title: 'Not found' };
  return {
    title: `Badge for ${target.name}`,
    description: `The free "Featured on elpaso.fyi" badge for ${target.name}: website code, a square post and a story.`,
    alternates: { canonical: target.kit },
    // One page per place with the same tools on it. The hub at /badge is the one for search.
    robots: { index: false, follow: true },
  };
}

function DownloadLink({ href, file, children }: { href: string; file: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      download={file}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-sand-line bg-white px-4 py-2.5 text-sm font-bold text-ink transition hover:border-sun hover:text-sun"
    >
      <Download aria-hidden className="h-4 w-4 shrink-0" />
      {children}
    </a>
  );
}

export default async function BadgeKitPage({ params }: Params) {
  const { group, slug } = await params;
  const target = getBadgeTarget(group as BadgeGroup, slug);
  if (!target) notFound();

  const { width, height } = WEB_BADGE;
  const base = `/badge/${target.group}/${target.slug}`;

  return (
    <article className="container-custom py-10 sm:py-16">
      <Breadcrumbs items={[{ label: 'Featured badge', href: '/badge' }, { label: target.name }]} />

      <header className="mt-6 max-w-3xl sm:mt-8">
        <p className="eyebrow">Free badge</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">{target.name} is on elpaso.fyi</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          Here is everything you need to show it off. Every badge and post links to{' '}
          <Link href={target.listing} className="font-semibold text-sun underline underline-offset-4">
            your page on our {target.group === 'eat' ? 'Eat & Drink' : 'Things to do'} list
          </Link>
          , so your fans can read why we picked you.
        </p>
      </header>

      <section className="mt-12" aria-labelledby="web-h">
        <h2 id="web-h" className="text-2xl">
          For your website
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
          Copy the code into your site where you want the badge, often the footer or the about page. On Wix, Squarespace
          or WordPress, paste it into an HTML or embed block. If your site only takes pictures, download the PNG and link
          it to <span className="font-semibold text-ink">{shortListing(target)}</span>.
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {(['light', 'dark'] as const).map((theme) => (
            <div key={theme} className="card p-6">
              <p className="text-sm font-bold text-ink">{theme === 'light' ? 'Light, for white or pale pages' : 'Dark, for dark pages'}</p>
              <div className={`mt-4 flex items-center justify-center rounded-xl p-6 ${theme === 'light' ? 'bg-sand' : 'bg-dusk'}`}>
                <a href={badgeHref(target)} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/badge/${theme}.svg`} alt="Featured on elpaso.fyi" width={width} height={height} />
                </a>
              </div>
              <div className="mt-5">
                <CopyBox label="Website code" text={embedCode(target, theme)} rows={4} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <DownloadLink href={`/badge/${theme}.png`} file={`elpaso-fyi-badge-${theme}.png`}>
                  PNG
                </DownloadLink>
                <DownloadLink href={`/badge/${theme}.svg`} file={`elpaso-fyi-badge-${theme}.svg`}>
                  SVG
                </DownloadLink>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="social-h">
        <h2 id="social-h" className="text-2xl">
          For social media
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
          A square post for Instagram and Facebook, and a tall one for stories and TikTok. On a story, add a link sticker
          to your page so people can tap through.
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="card p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${base}/square.png`}
              alt={`Square post: ${target.name}, featured on elpaso.fyi`}
              width={1080}
              height={1080}
              loading="lazy"
              className="h-auto w-full rounded-xl"
            />
            <div className="mt-4">
              <DownloadLink href={`${base}/square.png`} file={`${target.slug}-elpaso-fyi-post.png`}>
                Square post
              </DownloadLink>
            </div>
          </div>
          <div className="card p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${base}/story.png`}
              alt={`Story: ${target.name}, featured on elpaso.fyi`}
              width={1080}
              height={1920}
              loading="lazy"
              className="mx-auto h-auto w-2/3 rounded-xl sm:w-full"
            />
            <div className="mt-4">
              <DownloadLink href={`${base}/story.png`} file={`${target.slug}-elpaso-fyi-story.png`}>
                Story
              </DownloadLink>
            </div>
          </div>
          <div className="card space-y-5 p-5 sm:col-span-2 lg:col-span-1">
            <CopyBox label="Caption to go with it" text={captionFor(target)} rows={4} />
            <CopyBox label="Link for a bio or link sticker" text={badgeHref(target, 'social')} rows={3} />
            <p className="text-xs leading-relaxed text-ink-faint">
              Tag @elpaso.fyi on Instagram so we can see it. The link above opens your page on our site.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-14 border-t border-sand-line pt-8 text-sm leading-relaxed text-ink-soft">
        <p className="max-w-3xl">
          The badge is free and is not an ad. It does not change where {target.name} sits on our lists. Please use it as
          it is.{' '}
          <Link href="/badge" className="text-sun underline underline-offset-4">
            Read the fine print
          </Link>
          , or{' '}
          <Link href={target.listing} className="text-sun underline underline-offset-4">
            see your listing
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
