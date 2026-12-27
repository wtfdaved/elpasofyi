import { cached, type Ctx } from '../../cloudflare/edge';
import { borderApi } from '../../app/lib/live-api';

/** GET /api/border: the homepage's shortest car wait. Same answer as app/api/border/route.ts. */
export const onRequestGet = (ctx: Ctx) => cached(ctx, 300, () => borderApi(false));
