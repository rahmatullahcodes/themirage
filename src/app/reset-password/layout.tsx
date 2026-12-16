import type { Metadata } from 'next';
import { NOINDEX_METADATA } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Set New Password',
  ...NOINDEX_METADATA,
};

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
