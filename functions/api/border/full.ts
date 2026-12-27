import { cached, type Ctx } from '../../../cloudflare/edge';
import { borderApi } from '../../../app/lib/live-api';

/** GET /api/border/full: the whole CBP report for /border-wait-times. */
export const onRequestGet = (ctx: Ctx) => cached(ctx, 300, () => borderApi(true));
