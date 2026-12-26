import { NextResponse } from 'next/server';
import { storeConfig, storePing } from '@/app/lib/votestore';

/**
 * A read-only health check for Readers' Choice storage. It never returns the
 * address or the token, only whether they are set and whether the database answers.
 *
 * GET /api/vote/status  →  { keysSet, storeAnswers, writesTo, checkedAt }
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const { ready, prefix } = storeConfig();
  const storeAnswers = ready ? await storePing() : null;
  return NextResponse.json({ keysSet: ready, storeAnswers, writesTo: prefix, checkedAt: new Date().toISOString() });
}
