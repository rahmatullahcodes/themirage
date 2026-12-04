import type { MetadataRoute } from 'next';
import { listAllCreators } from '@/lib/contentStore';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://themirage.world').replace(/\/+$/, '');
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/explore`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/creators`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/pricing`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/support`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/content-policy`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  let creatorRoutes: MetadataRoute.Sitemap = [];
  try {
    creatorRoutes = listAllCreators().map((creator) => ({
      url: `${baseUrl}/creator/${encodeURIComponent(creator.handle)}`,
      lastModified: creator.createdAt ? new Date(creator.createdAt) : now,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }));
  } catch {}

  return [...staticRoutes, ...creatorRoutes];
}
