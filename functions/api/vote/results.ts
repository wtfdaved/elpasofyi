import type { Ctx } from '../../../cloudflare/edge';
import { voteResults } from '../../../app/lib/vote-api';

/** GET /api/vote/results: a closed Readers' Choice round's results. Same answers as app/api/vote/results/route.ts. */
export const onRequestGet = (ctx: Ctx) => voteResults(ctx.request);
