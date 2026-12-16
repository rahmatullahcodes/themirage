import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPublicMetadata, buildWebPageJsonLd, SITE_URL } from '@/lib/seo';

const PAGE_TITLE = 'Creator Growth Blog — Monetization, Custom Requests & Crypto Privacy';
const PAGE_DESC =
  'Read practical guides on keeping 85% creator revenue, preview conversion funnels, 1-on-1 custom commissions, vault leak protection, and PayRam crypto checkout.';

export const metadata: Metadata = buildPublicMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/blog',
  keywords: [
    'creator monetization blog',
    'how creators keep 85% revenue',
    'custom creator commission tips',
    'crypto payout creator guide',
    'PPV leak protection guide',
    'PayRam creator payments',
  ],
});

const blogJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    buildWebPageJsonLd({
      name: PAGE_TITLE,
      description: PAGE_DESC,
      path: '/blog',
    }),
    {
      '@type': 'Blog',
      name: 'The Mirage World Creator Insights & Guides',
      url: `${SITE_URL}/blog`,
      description: PAGE_DESC,
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Blog & Creator Insights', path: '/blog' },
    ]),
  ],
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={blogJsonLd} />
      {children}
    </>
  );
}
