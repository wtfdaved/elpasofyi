import { weatherApi } from '../../../lib/live-api';

/** The whole NWS report, for the /weather page to refresh itself. */
export const revalidate = 600;

export const GET = () => weatherApi(true);
