import type { Metadata } from 'next';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Content & Safety Policy',
  description:
    'Content moderation standards, 18+ age verification, consent requirements, and creator safety rules on The Mirage World.',
  path: '/content-policy',
});

export default function ContentPolicyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
