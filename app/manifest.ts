import type { MetadataRoute } from 'next';
import { SITE } from './content/site';

// Lets phones and computers add elpaso.fyi to the home screen like an app.
export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'elpaso.fyi: the guide to El Paso',
    short_name: 'elpaso.fyi',
    description: SITE.description,
    start_url: '/?source=app',
    scope: '/',
    display: 'standalone',
    background_color: '#FBFAF7',
    theme_color: '#FBFAF7',
    lang: 'en-US',
    categories: ['travel', 'food', 'lifestyle'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Today in El Paso', short_name: 'Today', url: '/today', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'This weekend', short_name: 'Weekend', url: '/this-weekend', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Border wait times', short_name: 'Border', url: '/border-wait-times', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'My trip', short_name: 'My trip', url: '/trip', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
