import { getPhoto } from '../content/photos';

/** Credit lines for every photo shown on a page that has more than one. The license requires them. */
export default function PhotoCredits({ keys, className = '' }: { keys: string[]; className?: string }) {
  const photos = Array.from(new Set(keys))
    .map((k) => ({ k, p: getPhoto(k) }))
    .filter((x): x is { k: string; p: NonNullable<ReturnType<typeof getPhoto>> } => Boolean(x.p));
  if (!photos.length) return null;
  return (
    <details className={`text-xs text-ink-faint ${className}`}>
      <summary className="cursor-pointer font-semibold">Photo credits</summary>
      <ul className="mt-2 space-y-1">
        {photos.map(({ k, p }) => (
          <li key={k}>
            {p.alt}:{' '}
            <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-sun">
              {p.author}
            </a>
            ,{' '}
            {p.licenseUrl ? (
              <a href={p.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline hover:text-sun">
                {p.license}
              </a>
            ) : (
              p.license
            )}
            {p.sourceUrl.startsWith('https://commons.wikimedia.org/') && ', via Wikimedia Commons'}
            {p.sourceUrl.startsWith('https://unsplash.com/') && ', on Unsplash'}
          </li>
        ))}
      </ul>
    </details>
  );
}
