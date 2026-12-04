import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Direct Messages',
  ...NOINDEX_METADATA,
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return children;
}
