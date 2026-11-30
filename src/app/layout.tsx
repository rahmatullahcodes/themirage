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
  title: 'The Mirage | Real People. Exclusive Content. Your World.',
  description:
    'The Mirage is a premium creator subscription platform connecting verified creators with subscribers. Real-time messaging, pay-per-view media, and exclusive content.',
  icons: {
    icon: '/assets/the_mirage_logo.png',
    apple: '/assets/the_mirage_logo.png',
  },
  openGraph: {
    type: 'website',
    url: 'https://themirage.world',
    siteName: 'The Mirage',
    title: 'The Mirage — Real People. Exclusive Content. Your World.',
    description:
      'The Mirage is a premium creator subscription platform. Subscribe to verified creators for exclusive content, real-time messaging, and pay-per-view media.',
    images: [
      {
        url: '/assets/the_mirage_logo.png',
        width: 1024,
        height: 341,
        alt: 'The Mirage — Premium Creator Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@TheMirageWorld',
    title: 'The Mirage — Real People. Exclusive Content. Your World.',
    description:
      'Subscribe to verified creators for exclusive content, real-time chat, and pay-per-view media on The Mirage.',
    images: ['/assets/the_mirage_logo.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/assets/the_mirage_logo.png" />
        <link rel="stylesheet" href="/output.css" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;800;900&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#08080a] text-[#f8f9fa] min-h-screen flex flex-col antialiased selection:bg-[#d4af37]/30 selection:text-white">
        <AgeGateModal />
        <AppLayoutWrapper>{children}</AppLayoutWrapper>
      </body>
    </html>
  );
}
