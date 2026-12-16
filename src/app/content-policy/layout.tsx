import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPublicMetadata, buildWebPageJsonLd } from '@/lib/seo';

const PAGE_TITLE = 'Content & Safety Policy — 18+ Verification, Consent & DMCA';
const PAGE_DESC =
  'Explore content moderation standards, 18+ age verification, consent verification, anti-piracy protection, and DMCA compliance on The Mirage World.';

export const metadata: Metadata = buildPublicMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/content-policy',
  keywords: ['content policy', '18+ creator compliance', 'DMCA protection', 'creator platform safety'],
});

const policyJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    buildWebPageJsonLd({ name: PAGE_TITLE, description: PAGE_DESC, path: '/content-policy' }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Content & Safety Policy', path: '/content-policy' },
    ]),
  ],
};

export default function ContentPolicyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={policyJsonLd} />
      {children}
    </>
  );
}
