import type { Metadata } from 'next';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Privacy Policy',
  description:
    'How The Mirage World protects subscriber and creator privacy, billing discretion, and account security.',
  path: '/privacy',
});

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
