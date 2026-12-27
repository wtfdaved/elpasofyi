import { cached, type Ctx } from '../../cloudflare/edge';
import { weatherApi } from '../../app/lib/live-api';

/** GET /api/weather: the header's weather spot. Same answer as app/api/weather/route.ts. */
export const onRequestGet = (ctx: Ctx) => cached(ctx, 600, () => weatherApi(false));
