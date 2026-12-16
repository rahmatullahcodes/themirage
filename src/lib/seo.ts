import type { Metadata } from 'next';

export const SITE_NAME = 'The Mirage World';
export const SITE_URL = 'https://themirage.world';
export const DEFAULT_OG_IMAGE = '/assets/og-mirage.png';

export const CORE_PLATFORM_KEYWORDS: string[] = [
  'The Mirage World',
  'themirage.world',
  'creator subscription platform',
  'exclusive creator content',
  'VIP creator subscriptions',
  'verified content creators',
  'pay-per-view photos and videos',
  '1-on-1 creator chat',
  'custom creator requests',
  'private content vault',
  '85% creator payout',
  'crypto creator platform',
  'PayRam crypto checkout',
  'USDT USDC BTC ETH creator subscriptions',
];

function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return normalized === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

interface PublicMetadataOptions {
  title: string;
  description: string;
  path: string;
  imageUrl?: string;
  keywords?: string[];
  type?: 'website' | 'profile' | 'article';
  useAbsoluteTitle?: boolean;
}

/**
 * Builds consistent SEO, keyword, canonical, OpenGraph, and Twitter metadata for public pages.
 */
export function buildPublicMetadata({
  title,
  description,
  path,
  imageUrl = DEFAULT_OG_IMAGE,
  keywords = [],
  type = 'website',
  useAbsoluteTitle = false,
}: PublicMetadataOptions): Metadata {
  const fullUrl = toAbsoluteUrl(path);
  const fullTitle = useAbsoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const mergedKeywords = Array.from(new Set([...keywords, ...CORE_PLATFORM_KEYWORDS]));

  return {
    title: useAbsoluteTitle ? { absolute: title } : title,
    description,
    keywords: mergedKeywords,
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      type,
      locale: 'en_US',
      url: fullUrl,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${title} — ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@TheMirageWorld',
      title: fullTitle,
      description,
      images: [imageUrl],
    },
  };
}

/** Builds Schema.org BreadcrumbList structured data. */
export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

/** Builds Schema.org WebPage / CollectionPage / AboutPage structured data. */
export function buildWebPageJsonLd(params: {
  name: string;
  description: string;
  path: string;
  type?: 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage';
}) {
  const url = toAbsoluteUrl(params.path);
  return {
    '@type': params.type || 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: params.name,
    description: params.description,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    inLanguage: 'en-US',
  };
}

/** Builds Schema.org FAQPage structured data matching visible FAQs. */
export function buildFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/** Builds Schema.org ItemList structured data for creator directories and featured carousels. */
export function buildItemListJsonLd(params: {
  name: string;
  path: string;
  items: Array<{ name: string; path: string; image?: string }>;
}) {
  return {
    '@type': 'ItemList',
    name: params.name,
    url: toAbsoluteUrl(params.path),
    numberOfItems: params.items.length,
    itemListElement: params.items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: toAbsoluteUrl(item.path),
      ...(item.image ? { image: toAbsoluteUrl(item.image) } : {}),
    })),
  };
}

/**
 * Shared noindex/nofollow metadata for private dashboards, chat, auth, and checkout routes.
 */
export const NOINDEX_METADATA: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};
