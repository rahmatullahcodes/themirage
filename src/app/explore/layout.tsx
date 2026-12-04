import type { Metadata } from 'next';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Explore Creators & Categories',
  description:
    'Discover verified creators across Popular, Lifestyle, Fitness, Cosplay, and exclusive categories on The Mirage World.',
  path: '/explore',
});

export default function ExploreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
