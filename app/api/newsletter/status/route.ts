import { NextResponse } from 'next/server';
import { BEEHIIV_API, beehiivConfig } from '@/app/lib/beehiiv';

/**
 * A read-only health check for The Weekend Drop signup, so the setup can be
 * confirmed without signing anyone up. It never returns the key or the id, only
 * whether they are set and whether beehiiv accepts them.
 *
 * GET /api/newsletter/status
 *   { keysSet: boolean, beehiivAccepts: boolean | null, checkedAt: string }
 */
export const revalidate = 600; // one beehiiv check at most every 10 minutes

export async function GET() {
  const { apiKey, publicationId } = beehiivConfig();
  const keysSet = Boolean(apiKey && publicationId);
  let beehiivAccepts: boolean | null = null;

  if (keysSet) {
    try {
      const res = await fetch(`${BEEHIIV_API}/publications/${publicationId}`, {
        headers: { Authorization: `Bearer ${apiKey}` },
        next: { revalidate },
      });
      beehiivAccepts = res.ok;
    } catch {
      beehiivAccepts = null;
    }
  }

  return NextResponse.json({ keysSet, beehiivAccepts, checkedAt: new Date().toISOString() });
}
