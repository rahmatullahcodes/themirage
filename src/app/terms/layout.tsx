import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPublicMetadata, buildWebPageJsonLd } from '@/lib/seo';

const PAGE_TITLE = 'Terms of Service — Creator & Subscriber Agreements';
const PAGE_DESC =
  'Read the official Terms of Service, 85/15 creator monetization terms, billing policies, and acceptable use standards for The Mirage World.';

export const metadata: Metadata = buildPublicMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/terms',
  keywords: ['terms of service', 'creator platform terms', 'The Mirage World legal'],
});

const termsJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    buildWebPageJsonLd({ name: PAGE_TITLE, description: PAGE_DESC, path: '/terms' }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Terms of Service', path: '/terms' },
    ]),
  ],
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={termsJsonLd} />
      {children}
    </>
  );
}
