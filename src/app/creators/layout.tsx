import type { Metadata } from 'next';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Creators Directory',
  description:
    'Browse verified creators on The Mirage World. Subscribe for exclusive photos, videos, private requests, and 1-on-1 chat.',
  path: '/creators',
});

export default function CreatorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
