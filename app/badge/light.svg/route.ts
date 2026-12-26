import { webBadgeSvg } from '../../lib/badge';

export const dynamic = 'force-static';

export function GET() {
  return new Response(webBadgeSvg('light'), {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=604800',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
