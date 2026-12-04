import type { Metadata, Viewport } from 'next';
import './globals.css';
import AgeGateModal from '@/components/AgeGateModal';
import AppLayoutWrapper from '@/components/AppLayoutWrapper';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://themirage.world'),
  applicationName: 'The Mirage World',
  title: {
    default: 'The Mirage World — Real People. Exclusive Content. Your World.',
    template: '%s | The Mirage World',
  },
  description:
    'The Mirage World is a premium creator subscription platform connecting verified creators with subscribers. Real-time messaging, pay-per-view media, and exclusive content.',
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
    url: 'https://themirage.world/',
    siteName: 'The Mirage World',
    title: 'The Mirage World — Real People. Exclusive Content. Your World.',
    description:
      'The Mirage World is a premium creator subscription platform. Subscribe to verified creators for exclusive content, real-time messaging, and pay-per-view media.',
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
    title: 'The Mirage World — Real People. Exclusive Content. Your World.',
    description:
      'Subscribe to verified creators for exclusive content, real-time chat, and pay-per-view media on The Mirage World.',
    images: ['/assets/og-mirage.png'],
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://themirage.world/#website',
      url: 'https://themirage.world/',
      name: 'The Mirage World',
      alternateName: ['The Mirage'],
      description:
        'Premium creator subscription platform connecting verified creators with subscribers worldwide.',
    },
    {
      '@type': 'Organization',
      '@id': 'https://themirage.world/#organization',
      name: 'The Mirage World',
      url: 'https://themirage.world/',
      logo: {
        '@type': 'ImageObject',
        url: 'https://themirage.world/icon-512.png',
        width: 512,
        height: 512,
      },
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="bg-[#08080a] text-[#f8f9fa] min-h-screen flex flex-col antialiased selection:bg-[#d4af37]/30 selection:text-white">
        <AgeGateModal />
        <AppLayoutWrapper>{children}</AppLayoutWrapper>
      </body>
    </html>
  );
}
