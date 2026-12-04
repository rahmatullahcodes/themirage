import type { Metadata } from 'next';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Help Center & Support',
  description:
    'Get help with subscriptions, private vault unlocks, PayRam crypto checkout, creator payouts, and safety reporting on The Mirage World.',
  path: '/support',
});

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return children;
}
