import { voteGet, votePost } from '../../lib/vote-api';

/** GET what this browser voted for and a category's standings; POST a vote. See app/lib/vote-api.ts. */
export const dynamic = 'force-dynamic';

export const GET = (req: Request) => voteGet(req);
export const POST = (req: Request) => votePost(req);
