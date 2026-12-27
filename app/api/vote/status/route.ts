import { voteStatus } from '../../../lib/live-api';

/**
 * A read-only health check for Readers' Choice storage. It never returns the
 * address or the token, only whether they are set and whether the database answers.
 */
export const dynamic = 'force-dynamic';

export const GET = () => voteStatus();
