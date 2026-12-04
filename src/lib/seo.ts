import type { Metadata } from 'next';

export const SITE_NAME = 'The Mirage World';
export const SITE_URL = 'https://themirage.world';
export const DEFAULT_OG_IMAGE = '/assets/og-mirage.png';

interface PublicMetadataOptions {
  title: string;
  description: string;
  path: string;
  imageUrl?: string;
}

/**
 * Builds consistent SEO, canonical, OpenGraph, and Twitter metadata for public pages.
 */
export function buildPublicMetadata({
  title,
  description,
  path,
  imageUrl = DEFAULT_OG_IMAGE,
}: PublicMetadataOptions): Metadata {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const fullUrl = normalizedPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalizedPath}`;
  const fullTitle = `${title} | ${SITE_NAME}`;

  return {
    title,
    description,
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      type: 'website',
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
      title: fullTitle,
      description,
      images: [imageUrl],
    },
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
