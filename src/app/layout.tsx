import type { Metadata, Viewport } from 'next';
import './globals.css';
import AgeGateModal from '@/components/AgeGateModal';
import AppLayoutWrapper from '@/components/AppLayoutWrapper';
import JsonLd from '@/components/JsonLd';
import { CORE_PLATFORM_KEYWORDS, SITE_NAME, SITE_URL } from '@/lib/seo';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: 'The Mirage World — Exclusive Creator Subscriptions, PPV Media & 1-on-1 Chat',
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'Join The Mirage World to subscribe to verified creators, unlock private pay-per-view photos and 4K videos, send custom requests, and chat 1-on-1 with 85% creator revenue.',
  keywords: CORE_PLATFORM_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'Creator Economy & Entertainment',
  formatDetection: {
    telephone: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  verification: {
    google: '23rhHhhlsp8EEuLqb0IYCamLCtlRhAr2jk7FZorjO3w',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: 'The Mirage World — Exclusive Creator Subscriptions, PPV Media & 1-on-1 Chat',
    description:
      'Subscribe to verified creators for exclusive photo & video feeds, pay-per-view unlocks, custom commissions, and encrypted 1-on-1 messaging.',
    images: [
      {
        url: '/assets/og-mirage.png',
        width: 1200,
        height: 630,
        alt: 'The Mirage World Official Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@TheMirageWorld',
    title: 'The Mirage World — Exclusive Creator Subscriptions, PPV Media & 1-on-1 Chat',
    description:
      'Subscribe to verified creators for exclusive content, real-time 1-on-1 chat, custom requests, and pay-per-view media on The Mirage World.',
    images: ['/assets/og-mirage.png'],
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      alternateName: ['The Mirage', 'themirage.world'],
      description:
        'Premium creator subscription platform connecting verified creators with subscribers worldwide.',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/explore?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      email: 'support@themirage.world',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icon-512.png`,
        width: 512,
        height: 512,
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: 'support@themirage.world',
          url: `${SITE_URL}/support`,
          availableLanguage: ['English'],
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="stylesheet" href="/output.css" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;800;900&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <JsonLd data={structuredData} />
      </head>
      <body className="bg-[#08080a] text-[#f8f9fa] min-h-screen flex flex-col antialiased selection:bg-[#d4af37]/30 selection:text-white">
        <AgeGateModal />
        <AppLayoutWrapper>{children}</AppLayoutWrapper>
      </body>
    </html>
  );
}
