import { newsletterStatus } from '../../../lib/live-api';

/**
 * A read-only health check for The Weekend Drop signup. It never returns the
 * key or the id, only whether they are set and whether beehiiv accepts them.
 */
export const revalidate = 600; // one beehiiv check at most every 10 minutes

export const GET = () => newsletterStatus();
