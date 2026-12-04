import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Member Dashboard',
  ...NOINDEX_METADATA,
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
