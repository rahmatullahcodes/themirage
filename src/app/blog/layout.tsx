import type { Metadata } from 'next';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Blog & Creator Insights',
  description:
    'Read guides on creator monetization, 85/15 revenue splits, private custom requests, PayRam crypto privacy, and growth strategies on The Mirage World.',
  path: '/blog',
});

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
