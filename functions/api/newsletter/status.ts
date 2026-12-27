import { cached, type Ctx } from '../../../cloudflare/edge';
import { newsletterStatus } from '../../../app/lib/live-api';

/** GET /api/newsletter/status: whether the beehiiv keys are set and accepted. */
export const onRequestGet = (ctx: Ctx) => cached(ctx, 600, () => newsletterStatus());
