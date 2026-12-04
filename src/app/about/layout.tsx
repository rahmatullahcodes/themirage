import type { Metadata } from 'next';
import { buildPublicMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPublicMetadata({
  title: 'About Us',
  description:
    'Learn about The Mirage World — the creator subscription platform built around creator ownership, privacy, and direct fan connection.',
  path: '/about',
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
