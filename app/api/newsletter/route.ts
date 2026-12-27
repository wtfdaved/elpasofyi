import { newsletterPost } from '../../lib/live-api';

/** POST { email } → { success, message, fallbackUrl? }. The Weekend Drop signup box posts here. */
export const dynamic = 'force-dynamic';

export const POST = (req: Request) => newsletterPost(req);
