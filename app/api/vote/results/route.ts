import { voteResults } from '../../../lib/vote-api';

/** GET a closed Readers' Choice round's results. See app/lib/vote-api.ts. */
export const dynamic = 'force-dynamic';

export const GET = (req: Request) => voteResults(req);
