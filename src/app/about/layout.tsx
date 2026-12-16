import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPublicMetadata, buildWebPageJsonLd } from '@/lib/seo';

const PAGE_TITLE = 'About The Mirage World — Creator-First 85/15 Subscription Platform';
const PAGE_DESC =
  'Discover The Mirage World — the luxury creator ecosystem uniting 85% creator revenue splits, encrypted private media vaults, direct chat, and PayRam crypto checkout.';

export const metadata: Metadata = buildPublicMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/about',
  keywords: [
    'about The Mirage World',
    'creator economy platform',
    'crypto friendly creator platform',
    'private media vault security',
    'independent creator platform',
  ],
});

const aboutJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    buildWebPageJsonLd({
      name: PAGE_TITLE,
      description: PAGE_DESC,
      path: '/about',
      type: 'AboutPage',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about' },
    ]),
  ],
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={aboutJsonLd} />
      {children}
    </>
  );
}
