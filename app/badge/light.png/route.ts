import { webBadgePng } from '../../lib/badge-image';

export const dynamic = 'force-static';

export function GET() {
  return webBadgePng('light');
}
