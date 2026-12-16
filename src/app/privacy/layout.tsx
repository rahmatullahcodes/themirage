import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPublicMetadata, buildWebPageJsonLd } from '@/lib/seo';

const PAGE_TITLE = 'Privacy Policy — Discreet Billing & Encrypted Data Security';
const PAGE_DESC =
  'Learn how The Mirage World safeguards subscriber and creator privacy, private vault media authorization, discreet crypto payments, and account security.';

export const metadata: Metadata = buildPublicMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/privacy',
  keywords: ['privacy policy', 'discreet creator billing', 'encrypted fan privacy', 'The Mirage World privacy'],
});

const privacyJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    buildWebPageJsonLd({ name: PAGE_TITLE, description: PAGE_DESC, path: '/privacy' }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy' },
    ]),
  ],
};

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={privacyJsonLd} />
      {children}
    </>
  );
}
