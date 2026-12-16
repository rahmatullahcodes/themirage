import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildPublicMetadata, buildWebPageJsonLd } from '@/lib/seo';

const PAGE_TITLE = 'Help Center, FAQs & 24h Support — Billing, Crypto & DMCA';
const PAGE_DESC =
  'Get answers on VIP subscriptions, Private Vault PPV unlocks, PayRam crypto checkout (USDT, USDC, BTC, ETH), 85/15 creator splits, and 24h DMCA support tickets.';

export const metadata: Metadata = buildPublicMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESC,
  path: '/support',
  keywords: [
    'The Mirage World support',
    'PayRam crypto checkout help',
    'private content vault FAQ',
    'cancel creator subscription',
    'creator 85% payout FAQ',
    'DMCA content takedown',
  ],
});

const SUPPORT_SCHEMA_FAQS = [
  {
    question: 'What do I get when I subscribe to a creator?',
    answer:
      'Active monthly subscribers unlock all subscriber-only posts in that creator’s feed, direct 1-on-1 real-time messaging, and the option to send personalised custom content requests inside chat.',
  },
  {
    question: 'Where do my unlocked Pay-Per-View (PPV) and custom orders go?',
    answer:
      'Every unlocked PPV post and delivered custom commission is stored permanently in your Private Content Vault under My Dashboard -> Private Content Vault, and custom deliveries also stay accessible right inside your chat thread.',
  },
  {
    question: 'How do I cancel or manage an active subscription?',
    answer:
      'Open My Dashboard -> My Subscriptions anytime to cancel any recurring membership with one click. No support ticket is required.',
  },
  {
    question: 'What revenue share do creators keep on The Mirage World?',
    answer:
      'Creators keep 85% of gross revenue across monthly subscriptions, individual pay-per-view unlocks, and custom content orders (15% platform fee covers hosting, security, and processing).',
  },
  {
    question: 'How many free public previews can I showcase on my profile?',
    answer:
      'Each creator profile supports up to 3 public preview photos and 2 preview video clips visible to visitors before subscribing. You can swap or unmark previews anytime inside Creator Studio -> Content Manager.',
  },
  {
    question: 'How long does PayRam crypto checkout take to unlock my content?',
    answer:
      'Once your USDT, USDC, BTC, or ETH transaction confirms on-chain, PayRam automatically notifies The Mirage World via webhook and live status polling—unlocking your subscription, PPV post, or custom order immediately.',
  },
  {
    question: 'My crypto payment was sent—how do I check its invoice status?',
    answer:
      'Click the "I Have Paid — Verify Now" button inside the checkout modal or visit your saved checkout status link (/checkout/status?ref=...) to trigger an instant blockchain status refresh.',
  },
  {
    question: 'How do I report copyright, DMCA, or policy violations?',
    answer:
      'Use the Support Ticket form below and select "Content Safety / DMCA". Include the creator handle, link, and details so our moderation team can prioritize immediate takedown review.',
  },
];

const supportJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    buildWebPageJsonLd({
      name: PAGE_TITLE,
      description: PAGE_DESC,
      path: '/support',
      type: 'ContactPage',
    }),
    buildFaqJsonLd(SUPPORT_SCHEMA_FAQS),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Help Center & Support', path: '/support' },
    ]),
  ],
};

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={supportJsonLd} />
      {children}
    </>
  );
}
