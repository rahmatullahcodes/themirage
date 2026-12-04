'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Clock,
  ArrowRight,
  Crown,
  ShieldCheck,
  Sparkles,
  Search,
  X,
  CheckCircle2,
} from 'lucide-react';

interface BlogArticle {
  id: string;
  title: string;
  excerpt: string;
  category: 'Creator Growth' | 'Monetization' | 'Privacy & Crypto' | 'Safety & Trust';
  readTime: string;
  date: string;
  image: string;
  author: string;
  paragraphs: string[];
  takeaways: string[];
}

const ARTICLES: BlogArticle[] = [
  {
    id: 'keep-85-percent-revenue',
    title: 'How Creators Keep 85% Revenue Across Subscriptions, PPV & Custom Requests',
    excerpt:
      'Discover how The Mirage World combines three independent revenue streams with an industry-leading 85/15 payout split built for independent creators.',
    category: 'Monetization',
    readTime: '4 min read',
    date: 'November 2026',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80',
    author: 'The Mirage Editorial',
    paragraphs: [
      'Most creator platforms take 20% to 30% off the top before creator payouts even clear. On The Mirage World, creators retain 85% across recurring monthly subscriptions, individual pay-per-view (PPV) media unlocks, and bespoke custom requests ordered directly in chat.',
      'By unifying all three streams inside Creator Studio, you do not have to choose between low-cost recurring membership tiers and high-margin private drops. Fans who discover your free profile previews can subscribe monthly and unlock premium sets on demand.',
      'Your Earnings & Reports ledger breaks down gross sales, creator net earnings, and platform fees transparently for every single transaction in real time.',
    ],
    takeaways: [
      '85% Creator / 15% Platform split across all 3 income streams',
      'Set your own monthly tier price directly inside Creator Studio',
      'Every unlocked PPV post and custom order updates your live ledger',
    ],
  },
  {
    id: 'public-previews-convert-visitors',
    title: 'Using Your 3 Preview Photos & 2 Preview Clips to Convert Profile Visitors',
    excerpt:
      'Public previews let unauthenticated visitors experience your style before subscribing. Learn how top creators curate their teaser showcase.',
    category: 'Creator Growth',
    readTime: '3 min read',
    date: 'November 2026',
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
    author: 'Creator Success Team',
    paragraphs: [
      'First impressions define conversion rates. Every creator profile on The Mirage World features a dedicated Free Public Previews showcase with capacity for up to 3 high-resolution photos and 2 short preview video clips.',
      'Visitors browsing from Explore, Creators Directory, or social links can view those previews in a full-screen lightbox or HTML5 player before creating an account—while subscriber-only and PPV releases remain strictly protected behind backend access tokens.',
      'Inside Creator Studio, you can rotate your featured preview slots anytime by unmarking an older preview and promoting fresh seasonal drops without disrupting your locked vault catalog.',
    ],
    takeaways: [
      'Curate 3 standout photos and 2 crisp teaser clips',
      'Keep public previews aligned with platform SFW teaser guidelines',
      'Refresh preview slots monthly to keep repeat visitors engaged',
    ],
  },
  {
    id: 'custom-commissions-in-chat',
    title: 'Mastering 1-on-1 Chat & Personalised Custom Content Commissions',
    excerpt:
      'Direct messaging turns casual followers into loyal VIP patrons. See how private custom offers and automated vault delivery work seamlessly.',
    category: 'Monetization',
    readTime: '5 min read',
    date: 'October 2026',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
    author: 'The Mirage Editorial',
    paragraphs: [
      'Subscribers value personal connection just as much as your main feed. With real-time 1-on-1 chat powered by WebSockets, creators and subscribers can exchange messages, private media previews, and custom content proposals inside isolated threads.',
      'Whether a fan proposes a personalised greeting or you send a paid custom offer card straight into chat, payment confirmation immediately queues the order in Creator Studio -> Custom Requests.',
      'Once you upload and deliver the final photo or video file, it unlocks permanently inside both the conversation card and the buyer’s Private Content Vault.',
    ],
    takeaways: [
      'Threads and custom orders remain strictly private to creator and buyer',
      'Send custom offers directly inside chat with transparent USD pricing',
      'Delivered files archive automatically in the subscriber Private Vault',
    ],
  },
  {
    id: 'privacy-first-crypto-payram',
    title: 'Privacy-First Crypto Checkout with PayRam: What Fans & Creators Should Know',
    excerpt:
      'Accept and pay with USDT, USDC, BTC, and ETH through encrypted checkout confirmation with zero unnecessary friction.',
    category: 'Privacy & Crypto',
    readTime: '4 min read',
    date: 'October 2026',
    image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=900&q=80',
    author: 'Platform Security Desk',
    paragraphs: [
      'Discretion and payment autonomy matter to global creators and subscribers. The Mirage World integrates self-hosted PayRam crypto invoicing alongside standard checkout flows so subscribers can pay in USDT, USDC, BTC, or ETH.',
      'As soon as a crypto payment invoice confirms on-chain, PayRam notifies the platform via HMAC-authenticated webhooks and live status polling—automatically activating the subscription, PPV media unlock, or custom order.',
      'No manual screenshots or waiting on support tickets: blockchain settlement syncs directly to user vaults and creator earnings ledgers.',
    ],
    takeaways: [
      'Supports major crypto networks including USDT, USDC, BTC & ETH',
      'Automatic unlock via HMAC-verified webhooks and live polling',
      'Protects subscriber billing privacy across international borders',
    ],
  },
  {
    id: 'protecting-paid-media-vault',
    title: 'How Private Media Authorization Protects Exclusive Content from Leaks',
    excerpt:
      'Why unlocked thumbnails, locked URLs withheld from API responses, and verified range streaming keep paid content protected.',
    category: 'Safety & Trust',
    readTime: '3 min read',
    date: 'October 2026',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',
    author: 'Engineering & Security',
    paragraphs: [
      'Many lightweight creator sites merely blur an unlocked image with CSS—meaning anyone opening browser DevTools can copy the original file URL. The Mirage World strips raw `mediaUrl` fields from feed responses on the server unless authorization checks pass.',
      'When an unauthorized visitor views a subscriber-only or PPV post, only metadata and blurred teaser thumbnails are sent over the wire. Full-resolution URLs are unlocked strictly via `/api/media/[id]` once an active subscription or verified purchase exists.',
      'Combined with byte-range video streaming headers and `X-Content-Type-Options: nosniff`, paid releases load smoothly on iOS, Android, and desktop browsers.',
    ],
    takeaways: [
      'Full media URLs are never leaked to non-buyers or non-subscribers',
      'Server-side authorization enforced across posts, media API, and vault',
      'Smooth HTTP Range streaming for HD videos on mobile and desktop',
    ],
  },
  {
    id: 'verified-badge-moderation-standards',
    title: '18+ Compliance, Model Releases & How Creator Verification Works',
    excerpt:
      'Building a sustainable luxury creator network starts with verified identity, explicit adult consent, and active moderation.',
    category: 'Safety & Trust',
    readTime: '4 min read',
    date: 'September 2026',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80',
    author: 'Trust & Safety Team',
    paragraphs: [
      'Trust is the foundation of The Mirage World. Every creator uploading content confirms 100% copyright ownership and documented 18+ consent releases for all individuals featured in media.',
      'Accounts carrying the gold Verified badge undergo administrative review to give fans total confidence they are subscribing directly to authentic creators rather than impersonators.',
      'Any reported post enters our administrative moderation queue immediately for swift review, archival, or account suspension when policies are violated.',
    ],
    takeaways: [
      'Mandatory 18+ age declaration across platform entry and creator uploads',
      'Gold verification badge helps subscribers confirm authentic profiles',
      'Zero tolerance for non-consensual or unlicensed third-party uploads',
    ],
  },
];

const CATEGORIES = ['All', 'Creator Growth', 'Monetization', 'Privacy & Crypto', 'Safety & Trust'] as const;

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeArticle]);

  const filtered = ARTICLES.filter((article) => {
    const matchesCat = selectedCategory === 'All' || article.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.excerpt.toLowerCase().includes(q) ||
      article.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="min-h-screen bg-[#08080a] text-white py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#1c1c28] pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161622] border border-[#d4af37]/30 text-[#f5d77f] text-xs font-bold uppercase tracking-widest">
              <BookOpen className="w-3.5 h-3.5" />
              <span>The Mirage World Journal</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-wide">
              Creator <span className="gold-text-gradient">Insights &amp; Guides</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#94a3af] leading-relaxed">
              Practical playbooks on creator growth, 85/15 monetization, private vault security, and crypto privacy on The Mirage World.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles, crypto, chat..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#121218] border border-[#282838] rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-[#d4af37]"
            />
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'gold-button shadow-gold-sm'
                  : 'bg-[#121218] border border-[#242434] text-[#94a3af] hover:text-white hover:border-[#d4af37]/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center rounded-3xl bg-[#101016] border border-[#22222e] space-y-3">
            <p className="text-sm text-[#94a3af]">No articles found matching &quot;{searchQuery}&quot;.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-5 py-2 rounded-full gold-button text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Featured Lead Card */}
            {featured && (
              <div
                onClick={() => setActiveArticle(featured)}
                className="group cursor-pointer rounded-3xl overflow-hidden bg-[#101016] border border-[#d4af37]/30 hover:border-[#d4af37]/70 transition-all grid grid-cols-1 lg:grid-cols-12 shadow-2xl"
              >
                <div className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto lg:min-h-[320px] overflow-hidden bg-[#161622]">
                  <img
                    src={featured.image}
                    alt={featured.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/75 border border-[#d4af37]/40 text-[#f5d77f] text-[10px] font-bold uppercase tracking-wider">
                    Featured • {featured.category}
                  </span>
                </div>
                <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#8c8c9e]">
                      <span>{featured.date}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-[#d4af37]">
                        <Clock className="w-3.5 h-3.5" /> {featured.readTime}
                      </span>
                      <span>•</span>
                      <span>{featured.author}</span>
                    </div>
                    <h2 className="text-xl sm:text-3xl font-serif font-bold text-white group-hover:text-[#f5d77f] transition-colors leading-snug">
                      {featured.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#a0a0b5] leading-relaxed">
                      {featured.excerpt}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-[#1e1e2a]">
                    <span className="text-xs font-bold text-[#f5d77f] inline-flex items-center gap-1.5">
                      Read Full Guide <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Remaining Articles */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((article) => (
                  <article
                    key={article.id}
                    onClick={() => setActiveArticle(article)}
                    className="group cursor-pointer flex flex-col rounded-2xl overflow-hidden bg-[#101016] border border-[#22222e] hover:border-[#d4af37]/50 transition-all hover:-translate-y-1 shadow-xl"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#161622]">
                      <img
                        src={article.image}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#101016] via-transparent to-black/20" />
                      <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-black/75 border border-[#d4af37]/30 text-[10px] font-bold text-[#f5d77f]">
                        {article.category}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[11px] text-[#7c7c90]">
                          <span>{article.date}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-[#d4af37]">
                            <Clock className="w-3 h-3" /> {article.readTime}
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-serif font-bold text-white group-hover:text-[#f5d77f] transition-colors leading-snug">
                          {article.title}
                        </h3>
                        <p className="text-xs text-[#94a3af] leading-relaxed line-clamp-3">
                          {article.excerpt}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-[#1c1c28] flex items-center justify-between text-xs font-semibold text-[#d4af37]">
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom CTA Strip */}
        <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-[#13131c] via-[#1a1812] to-[#13131c] border border-[#d4af37]/35 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f5d77f]">
              <Crown className="w-4 h-4" />
              <span>Start Earning or Subscribing Today</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
              Ready to Build Your Audience on The Mirage World?
            </h2>
            <p className="text-xs text-[#94a3af] max-w-xl">
              Launch your creator profile in minutes, keep 85% across every tier, or explore verified talent.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto flex-shrink-0">
            <Link
              href="/register?role=CREATOR"
              className="px-6 py-3 rounded-full gold-button text-xs font-bold text-center shadow-gold-sm"
            >
              Become a Creator
            </Link>
            <Link
              href="/support"
              className="px-6 py-3 rounded-full bg-[#181824] hover:bg-[#222234] border border-[#2f2f42] text-xs font-semibold text-white text-center"
            >
              Visit Help Center
            </Link>
          </div>
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveArticle(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-3xl bg-[#0e0e14] border border-[#d4af37]/40 shadow-2xl"
          >
            <div className="relative h-52 sm:h-64 w-full overflow-hidden bg-[#14141d]">
              <img src={activeArticle.image} alt={activeArticle.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e14] via-black/40 to-transparent" />
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="absolute top-4 right-4 p-2 rounded-full bg-black/70 hover:bg-black text-white border border-white/15"
              >
                <X className="w-4 h-4" />
              </button>
              <span className="absolute bottom-4 left-6 px-3 py-1 rounded-full bg-[#1b1810] border border-[#d4af37]/40 text-[#f5d77f] text-[10px] font-bold uppercase tracking-wider">
                {activeArticle.category} • {activeArticle.readTime}
              </span>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-white leading-snug">
                  {activeArticle.title}
                </h2>
                <p className="text-xs text-[#8c8c9e]">
                  By {activeArticle.author} • {activeArticle.date}
                </p>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">
                {activeArticle.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-[#14141e] border border-[#262638] space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#f5d77f]">
                  <Sparkles className="w-4 h-4" />
                  <span>Key Takeaways</span>
                </div>
                <ul className="space-y-2 text-xs text-[#cbd5e1]">
                  {activeArticle.takeaways.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#d4af37] flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-between items-center border-t border-[#1c1c28]">
                <span className="text-[11px] text-[#7c7c90] inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#d4af37]" /> Published for The Mirage World community
                </span>
                <div className="flex gap-2.5 w-full sm:w-auto">
                  <Link
                    href="/explore"
                    className="flex-1 sm:flex-initial px-5 py-2 rounded-xl gold-button text-xs font-bold text-center"
                  >
                    Explore Creators
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(null)}
                    className="px-4 py-2 rounded-xl bg-[#181824] border border-[#2d2d3e] text-xs text-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
