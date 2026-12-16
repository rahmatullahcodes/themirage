import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'The Mirage World',
    short_name: 'The Mirage',
    description:
      'Premium creator subscription platform connecting verified creators with fans for exclusive photos, 4K videos, PPV unlocks, and 1-on-1 chat.',
    start_url: '/',
    display: 'standalone',
    background_color: '#08080a',
    theme_color: '#d4af37',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
