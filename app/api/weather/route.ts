import { weatherApi } from '../../lib/live-api';

/**
 * The header's weather spot reads this. The NWS is called at most every
 * 10 minutes, and browsers and the host's cache keep the answer.
 */
export const revalidate = 600;

export const GET = () => weatherApi(false);
