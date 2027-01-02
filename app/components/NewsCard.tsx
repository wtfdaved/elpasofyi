import Link from 'next/link';
import { cardDate, type NewsPost } from '../content/news';
import { isFresh, postPhoto } from '../lib/newsphoto';
import { photoAt } from '../content/photos';

/**
 * "New" for a post from the last few days, so returning readers spot what changed.
 * An updated post shows no badge: its date line already reads "Updated <date>".
 */
export function FreshBadge({ post }: { post: NewsPost }) {
  if (!isFresh(post)) return null;
  if (post.updated && post.updated !== post.date) return null;
  return (
    <span className="rounded-full bg-gold px-2 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink">
      New
    </span>
  );
}

/** A story card with a photo on top. `size="lead"` is the big one. */
export default function NewsCard({ post, size = 'card' }: { post: NewsPost; size?: 'lead' | 'card' | 'row' }) {
  const photo = postPhoto(post);

  if (size === 'row') {
    return (
      <Link href={`/news/${post.slug}`} className="group flex items-start gap-4">
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoAt(photo, 330)} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-xl object-cover sm:h-24 sm:w-32" />
        )}
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
            <span className="text-sun">{post.category}</span> {cardDate(post)} <FreshBadge post={post} />
          </span>
          <span className="mt-1 block font-extrabold leading-snug text-ink group-hover:text-teal">{post.title}</span>
        </span>
      </Link>
    );
  }

  const lead = size === 'lead';
  return (
    <Link
      href={`/news/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl2 border border-sand-line bg-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      {photo && (
        <span className={`relative block overflow-hidden ${lead ? 'aspect-[16/10]' : 'aspect-[16/9]'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoAt(photo, lead ? 1280 : 640)}
            alt=""
            loading={lead ? 'eager' : 'lazy'}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute left-4 top-4 flex gap-2">
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink">
              {post.category}
            </span>
            <FreshBadge post={post} />
          </span>
        </span>
      )}
      <span className={`flex flex-1 flex-col ${lead ? 'p-6 sm:p-7' : 'p-5'}`}>
        <span className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
          {cardDate(post)} · {post.readMinutes} min read
        </span>
        <span
          className={`mt-2 block font-extrabold leading-snug text-ink group-hover:text-teal ${
            lead ? 'text-2xl sm:text-3xl' : 'text-lg'
          }`}
        >
          {post.title}
        </span>
        <span className={`mt-2 block text-ink-soft ${lead ? 'text-base' : 'line-clamp-2 text-sm'}`}>{post.dek}</span>
      </span>
    </Link>
  );
}
