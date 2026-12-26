import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import GuideArticle, { guideSchema } from '../../../components/GuideArticle';
import { GUIDES_ES, getGuideEs } from '../../../content/guides-es';
import { SITE } from '../../../content/site';

export function generateStaticParams() {
  return GUIDES_ES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideEs(slug);
  if (!guide) return { title: 'No encontrada' };
  const path = `/es/guides/${guide.slug}`;
  return {
    title: guide.title,
    description: guide.dek,
    alternates: {
      canonical: path,
      languages: {
        en: `/guides/${guide.enSlug}`,
        es: path,
        'x-default': `/guides/${guide.enSlug}`,
      },
    },
    openGraph: {
      title: guide.title,
      description: guide.dek,
      url: `${SITE.url}${path}`,
      siteName: SITE.name,
      locale: 'es_MX',
      alternateLocale: ['en_US'],
      type: 'article',
      images: [{ url: '/og-image.svg', width: 1200, height: 630, alt: 'elpaso.fyi' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.title,
      description: guide.dek,
      images: ['/og-image.svg'],
    },
  };
}

export default async function GuideEsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuideEs(slug);
  if (!guide) notFound();

  const schema = guideSchema(guide, `${SITE.url}/es/guides/${guide.slug}`, 'es');

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <GuideArticle guide={guide} baseSlug={guide.enSlug} lang="es" otherHref={`/guides/${guide.enSlug}`} />
    </>
  );
}
