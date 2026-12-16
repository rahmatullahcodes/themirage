import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPublicMetadata, buildWebPageJsonLd } from '@/lib/seo';

const PAGE_TITLE = 'Explore Verified Creators — Popular, Cosplay, Fitness & Lifestyle';
const PAGE_DESC =
  'Discover top verified creators across Popular, Cosplay, Fitness, Lifestyle, Fetish & Mature categories. View free photo and video previews before subscribing.';

export const metadata: Metadata = buildPublicMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/explore',
  keywords: [
    'explore content creators',
    'popular creators',
    'cosplay creators',
    'fitness creators',
    'lifestyle creators',
    'fetish creators',
    'mature creators',
    'free creator previews',
    'creator categories',
  ],
});

const exploreJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    buildWebPageJsonLd({
      name: PAGE_TITLE,
      description: PAGE_DESC,
      path: '/explore',
      type: 'CollectionPage',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Explore Creators', path: '/explore' },
    ]),
  ],
};

export default function ExploreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={exploreJsonLd} />
      {children}
    </>
  );
}
