import type { Metadata } from 'next';
import HomeClient, { type HomeCreatorItem, type HomeStats } from '@/components/HomeClient';
import JsonLd from '@/components/JsonLd';
import { getPublicPlatformStats, listAllCreators } from '@/lib/contentStore';
import { buildItemListJsonLd, buildPublicMetadata, buildWebPageJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPublicMetadata({
  title: 'The Mirage World — Exclusive Creator Subscriptions, PPV Media & 1-on-1 Chat',
  description:
    'Join 150K+ active members on The Mirage World. Subscribe to verified creators for exclusive photos, 4K videos, custom requests, PayRam crypto checkout, and 1-on-1 chat.',
  path: '/',
  useAbsoluteTitle: true,
  keywords: [
    'subscribe to verified creators',
    'exclusive creator platform',
    'best creator monetization platform',
    'keep 85% creator revenue',
    'VIP fan memberships',
    'private creator messaging',
  ],
});

export default function HomePage() {
  let initialCreators: HomeCreatorItem[] | undefined;
  let initialStats: HomeStats | undefined;

  try {
    const creators = listAllCreators();
    initialCreators = creators.slice(0, 5).map((c) => ({
      id: c.id,
      name: c.name,
      handle: c.handle,
      followers: c.followers || '0',
      price: Number(c.monthlyPrice) || 9.99,
      image: c.avatar,
      category: c.category || 'Popular',
      isVerified: Boolean(c.isVerified),
    }));

    const stats = getPublicPlatformStats();
    initialStats = {
      totalCreators: stats.totalCreators,
      totalMembers: stats.totalMembers,
      totalMembersFormatted: stats.totalMembersFormatted,
      creatorCommissionPercent: stats.creatorCommissionPercent,
    };
  } catch {}

  const featuredJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebPageJsonLd({
        name: 'The Mirage World — Exclusive Creator Subscriptions & PPV Platform',
        description:
          'Discover verified creators, unlock pay-per-view photos and 4K videos, order bespoke requests, and message creators 1-on-1 on The Mirage World.',
        path: '/',
      }),
      ...(initialCreators && initialCreators.length > 0
        ? [
            buildItemListJsonLd({
              name: 'Featured Verified Creators on The Mirage World',
              path: '/',
              items: initialCreators.map((c) => ({
                name: `${c.name} (@${c.handle})`,
                path: `/creator/${encodeURIComponent(c.handle)}`,
                image: c.image || undefined,
              })),
            }),
          ]
        : []),
    ],
  };

  return (
    <>
      <JsonLd data={featuredJsonLd} />
      <HomeClient initialCreators={initialCreators} initialStats={initialStats} />
    </>
  );
}
