import type { Ctx } from '../../cloudflare/edge';
import { newsletterPost } from '../../app/lib/live-api';

/** POST /api/newsletter: The Weekend Drop signup. Same answer as app/api/newsletter/route.ts. */
export const onRequestPost = (ctx: Ctx) => newsletterPost(ctx.request);
