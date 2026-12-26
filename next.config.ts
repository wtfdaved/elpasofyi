import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // The 2026 rebuild renamed several sections. Keep the old URLs working.
  async redirects() {
    return [
      { source: '/food', destination: '/eat', permanent: true },
      { source: '/food/:slug', destination: '/eat', permanent: true },
      { source: '/attractions', destination: '/do', permanent: true },
      // Old attraction pages that are the same place as a current listing go straight to it.
      { source: '/attractions/el-paso-museum-of-art', destination: '/do/el-paso-museum-of-art', permanent: true },
      { source: '/attractions/franklin-mountains-state-park', destination: '/do/franklin-mountains-state-park', permanent: true },
      { source: '/attractions/el-paso-zoo', destination: '/do/el-paso-zoo', permanent: true },
      { source: '/attractions/downtown-murals-arts-district', destination: '/do/downtown-art-district', permanent: true },
      { source: '/attractions/transmountain-scenic-drive', destination: '/do/transmountain-road', permanent: true },
      { source: '/attractions/:slug', destination: '/do', permanent: true },
      { source: '/shopping', destination: '/neighborhoods', permanent: true },
      { source: '/accommodations', destination: '/stay', permanent: true },
      { source: '/accommodations/:slug', destination: '/stay', permanent: true },
      { source: '/cameras', destination: '/news', permanent: false },
      // Closed places come out of places.ts and land in the changes tracker on /news.
      { source: '/eat/taqueria-el-tiger', destination: '/news', permanent: true },
      { source: '/eat/tacoholics', destination: '/news', permanent: true },
    ];
  },
};

export default nextConfig;
