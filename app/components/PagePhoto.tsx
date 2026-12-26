import type { Photo } from '../content/photos';

/** A page's lead photo with its required credit line. Renders nothing without a photo. */
export default function PagePhoto({ photo, priority = false }: { photo?: Photo; priority?: boolean }) {
  if (!photo) return null;
  return (
    <figure className="mt-10 max-w-4xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        decoding="async"
        {...(priority ? { fetchPriority: 'high' as const } : {})}
        className="max-h-[32rem] w-full rounded-2xl object-cover"
      />
      <figcaption className="mt-2 text-xs text-ink-faint">
        Photo:{' '}
        <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-sun">
          {photo.author}
        </a>
        ,{' '}
        {photo.licenseUrl ? (
          <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline hover:text-sun">
            {photo.license}
          </a>
        ) : (
          photo.license
        )}
        {photo.sourceUrl.startsWith('https://commons.wikimedia.org/') && ', via Wikimedia Commons'}
        {photo.sourceUrl.startsWith('https://unsplash.com/') && ', on Unsplash'}
      </figcaption>
    </figure>
  );
}
