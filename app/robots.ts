import { MetadataRoute } from 'next';

// Built once per deploy (the Cloudflare build needs this said out loud).
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [],
      },
    ],
    sitemap: 'https://elpaso.fyi/sitemap.xml',
  };
}
