import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { listAllCreators } from '@/lib/contentStore';
import { buildBreadcrumbJsonLd, buildItemListJsonLd, buildPublicMetadata, buildWebPageJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const PAGE_TITLE = 'Verified Creators Directory — Subscribe, PPV Media & 1-on-1 Chat';
const PAGE_DESC =
  'Browse the official verified creators directory on The Mirage World. Compare monthly subscriptions, unlock exclusive PPV sets, and chat 1-on-1 privately.';

export const metadata: Metadata = buildPublicMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/creators',
  keywords: [
    'verified creators directory',
    'top creators on The Mirage',
    'subscribe to influencers',
    'exclusive model profiles',
    'VIP fan subscriptions',
    'direct creator messaging',
  ],
});

export default function CreatorsLayout({ children }: { children: React.ReactNode }) {
  let creatorItems: Array<{ name: string; path: string; image?: string }> = [];
  try {
    creatorItems = listAllCreators().map((c) => ({
      name: `${c.name} (@${c.handle})`,
      path: `/creator/${encodeURIComponent(c.handle)}`,
      image: c.avatar || undefined,
    }));
  } catch {}

  const creatorsJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebPageJsonLd({
        name: PAGE_TITLE,
        description: PAGE_DESC,
        path: '/creators',
        type: 'CollectionPage',
      }),
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Creators Directory', path: '/creators' },
      ]),
      ...(creatorItems.length > 0
        ? [
            buildItemListJsonLd({
              name: 'Verified Creators Directory — The Mirage World',
              path: '/creators',
              items: creatorItems,
            }),
          ]
        : []),
    ],
  };

  return (
    <>
      <JsonLd data={creatorsJsonLd} />
      {children}
    </>
  );
}
