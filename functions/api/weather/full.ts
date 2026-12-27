import { cached, type Ctx } from '../../../cloudflare/edge';
import { weatherApi } from '../../../app/lib/live-api';

/** GET /api/weather/full: the whole NWS report for /weather. */
export const onRequestGet = (ctx: Ctx) => cached(ctx, 600, () => weatherApi(true));
