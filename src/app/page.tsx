import type { Metadata } from 'next';
import HomeClient, { type HomeCreatorItem, type HomeStats } from '@/components/HomeClient';
import { getPublicPlatformStats, listAllCreators } from '@/lib/contentStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    absolute: 'The Mirage World — Real People. Exclusive Content. Your World.',
  },
  description:
    'The Mirage World is a premium creator subscription platform connecting verified creators with subscribers. Real-time messaging, pay-per-view media, and exclusive content.',
  alternates: {
    canonical: 'https://themirage.world/',
  },
  openGraph: {
    type: 'website',
    url: 'https://themirage.world/',
    siteName: 'The Mirage World',
    title: 'The Mirage World — Real People. Exclusive Content. Your World.',
    description:
      'Join The Mirage World and connect with verified creators for exclusive content, real-time messaging, and pay-per-view media.',
    images: [
      {
        url: '/assets/og-mirage.png',
        width: 1200,
        height: 630,
        alt: 'The Mirage World Official Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Mirage World — Real People. Exclusive Content. Your World.',
    description:
      'Subscribe to verified creators for exclusive content, real-time chat, and pay-per-view media on The Mirage World.',
    images: ['/assets/og-mirage.png'],
  },
};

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

  return <HomeClient initialCreators={initialCreators} initialStats={initialStats} />;
}
