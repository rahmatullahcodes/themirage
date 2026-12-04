import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Creator Studio',
  ...NOINDEX_METADATA,
};

export default function CreatorStudioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
