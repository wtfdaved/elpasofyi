import { borderApi } from '../../../lib/live-api';

/** The whole CBP report, for the border wait times page to refresh itself. */
export const revalidate = 300;

export const GET = () => borderApi(true);
