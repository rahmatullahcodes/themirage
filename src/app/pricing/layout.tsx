import type { Metadata } from 'next';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Pricing & Creator Revenue',
  description:
    'Transparent creator and subscriber pricing on The Mirage World. Creators keep 85% revenue with direct subscriptions, PPV media, and custom orders.',
  path: '/pricing',
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
