import type { Metadata } from 'next';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Terms of Service',
  description:
    'Read the Terms of Service, creator agreements, and acceptable use rules for The Mirage World.',
  path: '/terms',
});

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
