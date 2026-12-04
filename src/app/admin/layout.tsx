import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Admin Console',
  ...NOINDEX_METADATA,
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
