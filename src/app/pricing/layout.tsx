import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPublicMetadata, buildWebPageJsonLd, SITE_URL } from '@/lib/seo';

const PAGE_TITLE = 'Pricing & 85% Creator Revenue Split — Subscriptions, PPV & Custom Orders';
const PAGE_DESC =
  'Transparent creator monetization pricing on The Mirage World. Creators keep 85% across subscriptions, pay-per-view media, and custom chat orders with zero setup fees.';

export const metadata: Metadata = buildPublicMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/pricing',
  keywords: [
    'creator monetization pricing',
    '85% creator payout',
    '15% platform fee',
    'OnlyFans 80/20 alternative',
    'pay-per-view creator pricing',
    'custom video commission pricing',
    'crypto creator billing',
  ],
});

const pricingJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    buildWebPageJsonLd({
      name: PAGE_TITLE,
      description: PAGE_DESC,
      path: '/pricing',
    }),
    {
      '@type': 'OfferCatalog',
      name: 'The Mirage World Creator & Fan Plans',
      url: `${SITE_URL}/pricing`,
      itemListElement: [
        {
          '@type': 'Offer',
          name: 'Creator Membership Subscriptions',
          description: 'Monthly VIP creator feed access starting from $4.99/month.',
          price: '4.99',
          priceCurrency: 'USD',
        },
        {
          '@type': 'Offer',
          name: 'Creator Revenue Retention Split',
          description: 'Creators retain 85% of net revenues across subscriptions, PPV, and custom commissions.',
          price: '0.00',
          priceCurrency: 'USD',
        },
      ],
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Pricing & Creator Revenue', path: '/pricing' },
    ]),
  ],
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={pricingJsonLd} />
      {children}
    </>
  );
}
