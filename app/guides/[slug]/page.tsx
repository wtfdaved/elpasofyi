import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import GuideArticle, { guideSchema } from '../../components/GuideArticle';
import { GUIDES, getGuide } from '../../content/guides';
import { esSlugFor } from '../../content/guides-es';
import { SITE } from '../../content/site';

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: 'Not found' };
  const es = esSlugFor(guide.slug);
  return {
    title: guide.title,
    description: guide.dek,
    alternates: {
      canonical: `/guides/${guide.slug}`,
      ...(es
        ? {
            languages: {
              en: `/guides/${guide.slug}`,
              es: `/es/guides/${es}`,
              'x-default': `/guides/${guide.slug}`,
            },
          }
        : {}),
    },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const es = esSlugFor(guide.slug);
  const schema = guideSchema(guide, `${SITE.url}/guides/${guide.slug}`, 'en');

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <GuideArticle guide={guide} baseSlug={guide.slug} lang="en" otherHref={es ? `/es/guides/${es}` : undefined} />
    </>
  );
}
