import { borderApi } from '../../lib/live-api';

/**
 * The homepage's "right now" strip reads this: the shortest wait CBP is
 * reporting for a standard car lane into the U.S. Cached for 5 minutes.
 */
export const revalidate = 300;

export const GET = () => borderApi(false);
