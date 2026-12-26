import { notFound } from 'next/navigation';
import { BADGE_TARGETS, getBadgeTarget, type BadgeGroup } from '../../../../lib/badge';
import { socialPng } from '../../../../lib/badge-image';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return BADGE_TARGETS.map((t) => ({ group: t.group, slug: t.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ group: string; slug: string }> }) {
  const { group, slug } = await params;
  const target = getBadgeTarget(group as BadgeGroup, slug);
  if (!target) notFound();
  return socialPng(target, 'square');
}
