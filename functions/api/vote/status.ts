import { voteStatus } from '../../../app/lib/live-api';

/** GET /api/vote/status: whether Readers' Choice storage is set and answering. */
export const onRequestGet = () => voteStatus();
