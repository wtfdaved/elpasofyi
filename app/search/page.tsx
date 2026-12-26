import type { Metadata } from 'next';
import SiteSearch from '../components/SiteSearch';
import { buildSearchIndex } from '../lib/searchindex';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search every place, guide, event and story on elpaso.fyi.',
  alternates: { canonical: '/search' },
  robots: { index: false, follow: true },
};

const POPULAR = ['Tacos', 'Hiking', 'Sun Bowl', 'Free', 'Brunch', 'Juárez', 'Museums', 'Kids'];

export default function SearchPage() {
  const items = buildSearchIndex();
  return (
    <div className="container-custom max-w-3xl py-12 sm:py-16">
      <p className="eyebrow">Search</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">Find anything in El Paso</h1>
      <p className="mt-3 text-ink-soft">{items.length} places, guides, events and stories, all checked by us.</p>
      <div className="mt-8">
        <SiteSearch items={items} popular={POPULAR} />
      </div>
    </div>
  );
}
