import type { Ctx } from '../../cloudflare/edge';
import { voteGet, votePost } from '../../app/lib/vote-api';

/** Readers' Choice. Same answers as app/api/vote/route.ts; never cached. */
export const onRequestGet = (ctx: Ctx) => voteGet(ctx.request);
export const onRequestPost = (ctx: Ctx) => votePost(ctx.request);
