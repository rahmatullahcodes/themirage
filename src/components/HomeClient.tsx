'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Crown,
  Gem,
  MessageSquare,
  Video,
  ShieldCheck,
  Play,
  CheckCircle2,
  Sparkles,
  Flame,
  Star,
  MapPin,
  Dumbbell,
  Coffee,
  Grid,
  UserCheck,
  Compass,
  CreditCard,
  Send,
  Lock,
  BookOpen,
  LifeBuoy,
  Wallet,
} from 'lucide-react';
import FeaturedCreatorCard from '@/components/FeaturedCreatorCard';

// High quality, stylish model images for featured creators and hero
const HERO_CREATOR_IMG = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80';
const PREVIEW_VIDEO_IMG = 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80';
const PROMO_MODEL_IMG = 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80';

export interface HomeCreatorItem {
  id: string;
  name: string;
  handle: string;
  followers: string;
  price: number;
  image: string;
  category: string;
  isVerified: boolean;
}

export interface HomeStats {
  totalCreators: number;
  totalMembers: number;
  creatorCommissionPercent: number;
}

interface HomeClientProps {
  initialCreators?: HomeCreatorItem[];
  initialStats?: HomeStats;
}

const FEATURED_CREATORS: HomeCreatorItem[] = [
  {
    id: 'c1',
    name: 'Luna Rae',
    handle: 'luna-rae',
    followers: '128K',
    price: 9.99,
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    category: 'Popular',
    isVerified: true,
  },
  {
    id: 'c3',
    name: 'Mia Carter',
    handle: 'mia-carter',
    followers: '95K',
    price: 7.99,
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    category: 'Lifestyle',
    isVerified: true,
  },
  {
    id: 'c2',
    name: 'Sophie Lee',
    handle: 'sophie-lee',
    followers: '180K',
    price: 9.99,
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    category: 'Cosplay',
    isVerified: true,
  },
  {
    id: 'c4',
    name: 'Zara Khan',
    handle: 'zara-khan',
    followers: '210K',
    price: 12.99,
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
    category: 'Fetish',
    isVerified: true,
  },
  {
    id: 'c9',
    name: 'Ellie',
    handle: 'ellie',
    followers: '165K',
    price: 9.99,
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    category: 'Fetish',
    isVerified: true,
  },
];

const CATEGORIES = [
  { name: 'Popular', slug: 'popular', icon: Flame, image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=70' },
  { name: 'New', slug: 'new', icon: Star, image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=70' },
  { name: 'Nearby', slug: 'nearby', icon: MapPin, image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=70' },
  { name: 'Fitness', slug: 'fitness', icon: Dumbbell, image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=400&q=70' },
  { name: 'Lifestyle', slug: 'lifestyle', icon: Coffee, image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=70' },
  { name: 'Fetish', slug: 'fetish', icon: Sparkles, image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=70' },
  { name: 'Cosplay', slug: 'cosplay', icon: Crown, image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=70' },
  { name: 'Mature', slug: 'mature', isAgeBadge: true, image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=70' },
  { name: 'All Categories', slug: 'all', icon: Grid, image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=70' },
];

export default function HomeClient({ initialCreators, initialStats }: HomeClientProps) {
  const hasInitialCreators = Array.isArray(initialCreators) && initialCreators.length > 0;
  const [featuredCreators, setFeaturedCreators] = useState<HomeCreatorItem[]>(
    hasInitialCreators ? initialCreators : []
  );
  const [loadingHome, setLoadingHome] = useState(!hasInitialCreators);
  const [statsLoaded, setStatsLoaded] = useState(Boolean(initialStats));
  const [stats, setStats] = useState<HomeStats>(
    initialStats || {
      totalCreators: 0,
      totalMembers: 0,
      creatorCommissionPercent: 85,
    }
  );

  useEffect(() => {
    let active = true;
    fetch('/api/creators', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        if (d?.stats) {
          setStats((prev) => ({ ...prev, ...d.stats }));
          setStatsLoaded(true);
        }
        if (d?.success && Array.isArray(d.creators)) {
          const mapped = d.creators.slice(0, 5).map((c: any) => ({
            id: c.id,
            name: c.name,
            handle: c.handle,
            followers: c.followers || '0',
            price: Number(c.monthlyPrice) || 9.99,
            image: c.avatar,
            category: c.category || 'Popular',
            isVerified: Boolean(c.isVerified),
          }));
          setFeaturedCreators(mapped);
        } else if (!hasInitialCreators) {
          setFeaturedCreators(FEATURED_CREATORS);
        }
      })
      .catch(() => {
        if (active && !hasInitialCreators) setFeaturedCreators(FEATURED_CREATORS);
      })
      .finally(() => {
        if (active) setLoadingHome(false);
      });
    return () => {
      active = false;
    };
  }, [hasInitialCreators]);

  const heroCreator = featuredCreators[0];
  const previewCreator = featuredCreators[1] || featuredCreators[0];

  return (
    <div className="min-h-screen bg-[#08080a] text-white">

      {/* ========================================================
          1. HERO SECTION
      ======================================================== */}
      <section className="relative overflow-hidden pt-8 pb-14 border-b border-[#181822]">
        {/* Subtle Ambient Gold Radial Glow */}
        <div className="absolute top-1/4 left-1/3 w-72 h-72 sm:w-[550px] sm:h-[550px] bg-[#d4af37]/8 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Hero Column */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6 z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16161f] border border-[#2b2b3a] w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37] animate-ping" />
                <span className="text-[10px] uppercase font-bold tracking-[0.2em] sm:tracking-[0.25em] text-[#d4af37]">
                  THE MIRAGE WORLD • CREATOR PLATFORM
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-serif font-black tracking-tight leading-[1.08] text-white">
                Real Creators.<br />
                <span className="gold-text-gradient">Exclusive Content.</span><br />
                On Your Terms.
              </h1>

              <p className="text-sm sm:text-base text-[#9fa3af] leading-relaxed max-w-lg">
                Join The Mirage World and get closer to your favourite creators. Unlock exclusive photos, videos, private custom requests, and direct 1-on-1 messaging.
              </p>

              {/* Call to Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                <Link
                  href="/explore"
                  className="px-7 py-3 rounded-full gold-button text-sm font-bold shadow-gold-sm flex items-center justify-center gap-2 group"
                >
                  Explore Creators
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/register"
                  className="px-7 py-3 rounded-full bg-[#121218] hover:bg-[#1a1a24] text-white border border-[#2b2b3a] hover:border-[#d4af37]/50 text-sm font-semibold text-center transition-all"
                >
                  Create Account
                </Link>
              </div>

              {/* Platform Statistics Row */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-6 border-t border-[#1c1c28]">
                <div>
                  <div className="text-lg sm:text-xl font-bold font-serif text-white">
                    {statsLoaded ? stats.totalCreators : '—'}
                  </div>
                  <div className="text-[10px] text-[#717182] uppercase tracking-wider mt-0.5">Verified Creators</div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold font-serif text-white">
                    {statsLoaded ? stats.totalMembers : '—'}
                  </div>
                  <div className="text-[10px] text-[#717182] uppercase tracking-wider mt-0.5">Active Members</div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-bold font-serif text-white">
                    {stats.creatorCommissionPercent}%
                  </div>
                  <div className="text-[10px] text-[#717182] uppercase tracking-wider mt-0.5">Creator Revenue</div>
                </div>
              </div>
            </div>

            {/* Center Visual Column: Featured Model Portrait */}
            <div className="lg:col-span-4 relative flex items-center justify-center">
              <div className="relative w-full max-w-[370px] aspect-[3/4] rounded-3xl overflow-hidden border border-[#d4af37]/30 shadow-2xl bg-[#111118]">
                {loadingHome ? (
                  <div className="w-full h-full animate-pulse bg-[#14141d]" />
                ) : (
                  <img
                    src={heroCreator?.image || HERO_CREATOR_IMG}
                    alt={heroCreator?.name || 'Featured Creator'}
                    className="w-full h-full object-cover object-center"
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-transparent to-transparent opacity-80" />

                {/* Script Accent: More Freedom More You */}
                <div className="absolute top-8 right-6 text-right select-none pointer-events-none">
                  <div className="font-serif italic text-base sm:text-lg text-[#f5d77f] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                    More Freedom<br />More You ♡
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Features Stack & Video Preview Card */}
            <div className="lg:col-span-3 flex flex-col gap-4">
              {/* Feature 1 */}
              <div className="p-3.5 rounded-2xl bg-[#111117] border border-[#20202c] hover:border-[#d4af37]/40 transition-colors flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#181824] border border-[#2a2a3c] flex items-center justify-center flex-shrink-0 text-[#f5d77f]">
                  <Gem className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Exclusive Content</h4>
                  <p className="text-[11px] text-[#7e7e90]">Only on The Mirage World</p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="p-3.5 rounded-2xl bg-[#111117] border border-[#20202c] hover:border-[#d4af37]/40 transition-colors flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#181824] border border-[#2a2a3c] flex items-center justify-center flex-shrink-0 text-[#f5d77f]">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Direct Messaging</h4>
                  <p className="text-[11px] text-[#7e7e90]">Chat with your favourite creators</p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="p-3.5 rounded-2xl bg-[#111117] border border-[#20202c] hover:border-[#d4af37]/40 transition-colors flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#181824] border border-[#2a2a3c] flex items-center justify-center flex-shrink-0 text-[#f5d77f]">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Custom Requests</h4>
                  <p className="text-[11px] text-[#7e7e90]">Personalized private drops</p>
                </div>
              </div>

              {/* Feature 4 */}
              <div className="p-3.5 rounded-2xl bg-[#111117] border border-[#20202c] hover:border-[#d4af37]/40 transition-colors flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#181824] border border-[#2a2a3c] flex items-center justify-center flex-shrink-0 text-[#f5d77f]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Safe & Secure</h4>
                  <p className="text-[11px] text-[#7e7e90]">Your privacy is our priority</p>
                </div>
              </div>

              {/* Watch Previews Video Thumbnail Card */}
              <Link
                href={`/creator/${previewCreator?.handle || 'luna-rae'}`}
                className="relative block rounded-2xl overflow-hidden border border-[#242434] aspect-[16/10] group cursor-pointer shadow-lg"
              >
                <img
                  src={previewCreator?.image || PREVIEW_VIDEO_IMG}
                  alt="Watch Previews"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />

                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                    <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                  </div>
                  <div className="text-center">
                    <span className="text-xs font-bold text-white block">Watch Previews</span>
                    <span className="text-[10px] text-[#d4af37]">Discover exclusive clips</span>
                  </div>
                </div>

                {/* Dot / bar indicator */}
                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1">
                  <span className="w-5 h-1 bg-[#d4af37] rounded-full"></span>
                  <span className="w-1.5 h-1 bg-white/40 rounded-full"></span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. FEATURED CREATORS & CATEGORIES SPLIT
      ======================================================== */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Featured Creators (Left 8 Cols) */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-serif font-bold text-white tracking-wide">
                Featured <span className="gold-text-gradient">Creators</span>
              </h2>
              <Link
                href="/creators"
                className="text-xs font-medium text-[#d4af37] hover:text-[#f5d77f] flex items-center gap-1 group"
              >
                View All
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-3.5">
              {loadingHome ? (
                [0, 1, 2, 3, 4].map((idx) => (
                  <div key={idx} className="aspect-[3/4] rounded-2xl bg-[#12121a] border border-[#1f1f2b] animate-pulse" />
                ))
              ) : featuredCreators.length > 0 ? (
                featuredCreators.map((creator) => (
                  <FeaturedCreatorCard
                    key={creator.id}
                    {...creator}
                  />
                ))
              ) : (
                <div className="col-span-full py-10 text-center text-xs text-[#7c7c90] rounded-2xl bg-[#111117] border border-[#1e1e2b]">
                  No active creators available right now. Check back soon or explore categories!
                </div>
              )}
            </div>
          </div>

          {/* Explore by Category (Right 4 Cols) */}
          <div className="lg:col-span-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold text-white tracking-wide">
                Explore by <span className="gold-text-gradient">Category</span>
              </h2>
              <Link
                href="/explore"
                className="text-xs font-medium text-[#d4af37] hover:text-[#f5d77f] flex items-center gap-1 group"
              >
                View All
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CATEGORIES.map((cat) => {
                const IconComponent = cat.icon;
                return (
                  <Link
                    key={cat.slug}
                    href={`/explore?category=${cat.slug}`}
                    className="group relative h-24 rounded-xl overflow-hidden border border-[#22222d] hover:border-[#d4af37]/60 transition-all flex flex-col items-center justify-center p-2 text-center"
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-40 group-hover:scale-105 transition-all duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e14] via-[#0e0e14]/60 to-transparent" />

                    <div className="relative z-10 flex flex-col items-center gap-1">
                      {cat.isAgeBadge ? (
                        <div className="w-7 h-7 rounded-full border border-[#f5d77f] flex items-center justify-center text-[10px] font-bold text-[#f5d77f] bg-black/40">
                          18+
                        </div>
                      ) : IconComponent ? (
                        <div className="p-1.5 rounded-lg bg-black/40 border border-[#d4af37]/20 group-hover:border-[#d4af37] transition-colors">
                          <IconComponent className="w-4 h-4 text-[#f5d77f]" />
                        </div>
                      ) : null}
                      <span className="text-[11px] font-semibold text-white group-hover:text-[#f5d77f] transition-colors truncate max-w-[90px]">
                        {cat.name}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          3. WHY JOIN THE MIRAGE PROMO BANNER
      ======================================================== */}
      <section className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#121218] via-[#171720] to-[#121218] border border-[#d4af37]/30 p-6 sm:p-8 lg:p-10 shadow-2xl">
          {/* Background Ambient Glow */}
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-[#d4af37]/15 rounded-full blur-[100px] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Circular Model Visual */}
            <div className="lg:col-span-3 flex justify-center lg:justify-start">
              <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full p-1 bg-gradient-to-tr from-[#d4af37] via-[#f5d77f] to-[#aa820a] shadow-gold-glow">
                <img
                  src={previewCreator?.image || PROMO_MODEL_IMG}
                  alt="Creator on The Mirage World"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
            </div>

            {/* Middle: Why Join The Mirage World Bullet Points */}
            <div className="lg:col-span-6 space-y-4">
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-wide">
                Why Join <span className="gold-text-gradient">The Mirage World?</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[#cbd5e1]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f] flex-shrink-0" />
                  <span>Higher earning potential for creators</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f] flex-shrink-0" />
                  <span>Global audience and exposure</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f] flex-shrink-0" />
                  <span>Exclusive and authentic content</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f] flex-shrink-0" />
                  <span>Modern and user-friendly platform</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f] flex-shrink-0" />
                  <span>Easy and secure payments</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f] flex-shrink-0" />
                  <span>Direct messaging and custom drops</span>
                </div>
              </div>
            </div>

            {/* Right: Higher Earning Potential Box and Join Now CTA */}
            <div className="lg:col-span-3 flex flex-col items-center lg:items-end gap-4">
              <div className="w-full max-w-xs p-4 rounded-2xl bg-gradient-to-br from-[#1a1a24] to-[#121218] border border-[#d4af37]/40 text-center">
                <div className="flex items-center justify-center gap-2 mb-1.5">
                  <Crown className="w-5 h-5 text-[#f5d77f]" />
                  <span className="text-base sm:text-lg font-serif font-bold text-white tracking-wide">
                    Keep {stats.creatorCommissionPercent}% Revenue
                  </span>
                </div>
                <p className="text-[11px] text-[#cbd5e1] leading-relaxed">
                  Maximize your creator revenue through monthly subscriptions, pay-per-view media, and bespoke private requests.
                </p>
              </div>

              <Link
                href="/register?role=CREATOR"
                className="w-full max-w-xs py-3.5 rounded-full gold-button text-sm font-bold shadow-gold-sm text-center flex items-center justify-center gap-2 group"
              >
                Join Now
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          4. HOW IT WORKS BAR
      ======================================================== */}
      <section className="py-8 bg-[#0a0a0e] border-y border-[#181824]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Title */}
            <h3 className="text-xl font-serif font-bold text-white flex-shrink-0">
              How It Works
            </h3>

            {/* 4 Step Items */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-5xl">
              {/* Step 1 */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#14141d] border border-[#2b2b3a] flex items-center justify-center text-[#f5d77f] flex-shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">1. Sign Up</div>
                  <div className="text-[11px] text-[#717182]">Create your free account</div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#14141d] border border-[#2b2b3a] flex items-center justify-center text-[#f5d77f] flex-shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">2. Explore</div>
                  <div className="text-[11px] text-[#717182]">Find your favourite creators</div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#14141d] border border-[#2b2b3a] flex items-center justify-center text-[#f5d77f] flex-shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">3. Subscribe</div>
                  <div className="text-[11px] text-[#717182]">Unlock exclusive content</div>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#14141d] border border-[#2b2b3a] flex items-center justify-center text-[#f5d77f] flex-shrink-0">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">4. Connect</div>
                  <div className="text-[11px] text-[#717182]">Chat, like and support</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. BUILT FOR CREATORS & FANS SHOWCASE
      ======================================================== */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-[11px] uppercase font-bold tracking-[0.25em] text-[#d4af37]">
              Platform Highlights
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-wide">
              Everything You Need on <span className="gold-text-gradient">The Mirage World</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#94a3af] leading-relaxed">
              Designed for high-converting creator storefronts, discreet fan privacy, and instant vault access across desktop and mobile.
            </p>
          </div>
          <Link
            href="/pricing"
            className="text-xs font-semibold text-[#f5d77f] hover:underline flex items-center gap-1.5 self-start md:self-auto"
          >
            View {stats.creatorCommissionPercent}/{100 - stats.creatorCommissionPercent} Transparent Pricing
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div className="p-5 sm:p-6 rounded-2xl bg-[#111117] border border-[#22222e] hover:border-[#d4af37]/40 transition-colors space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#181824] border border-[#2a2a3c] flex items-center justify-center text-[#f5d77f]">
              <Crown className="w-5 h-5" />
            </div>
            <h3 className="text-base font-serif font-bold text-white">VIP Monthly Subscriptions</h3>
            <p className="text-xs text-[#8c8c9e] leading-relaxed">
              Subscribers unlock full exclusive feeds and direct 1-on-1 messaging, while creators control monthly tier pricing anytime.
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#111117] border border-[#22222e] hover:border-[#d4af37]/40 transition-colors space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#181824] border border-[#2a2a3c] flex items-center justify-center text-[#f5d77f]">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-serif font-bold text-white">Pay-Per-View &amp; Free Previews</h3>
            <p className="text-xs text-[#8c8c9e] leading-relaxed">
              Visitors preview up to 3 photos and 2 clips free before subscribing, while paid drops unlock permanently inside Private Vault.
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#111117] border border-[#22222e] hover:border-[#d4af37]/40 transition-colors space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#181824] border border-[#2a2a3c] flex items-center justify-center text-[#f5d77f]">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-serif font-bold text-white">Custom Requests in Chat</h3>
            <p className="text-xs text-[#8c8c9e] leading-relaxed">
              Order bespoke greetings, photo sets, or custom clips directly inside private 1-on-1 chat with tracked Creator Studio delivery.
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-[#111117] border border-[#22222e] hover:border-[#d4af37]/40 transition-colors space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#181824] border border-[#2a2a3c] flex items-center justify-center text-[#f5d77f]">
              <Wallet className="w-5 h-5" />
            </div>
            <h3 className="text-base font-serif font-bold text-white">Private Crypto &amp; {stats.creatorCommissionPercent}% Payout</h3>
            <p className="text-xs text-[#8c8c9e] leading-relaxed">
              Pay privately with PayRam crypto (USDT, USDC, BTC, ETH) and automated blockchain settlement—built so creators keep {stats.creatorCommissionPercent}%.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================
          6. JOURNAL & SUPPORT QUICK STRIP
      ======================================================== */}
      <section className="pb-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Link
            href="/blog"
            className="group p-6 rounded-2xl bg-[#101016] border border-[#232332] hover:border-[#d4af37]/50 transition-all flex items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#181824] border border-[#d4af37]/30 flex items-center justify-center text-[#f5d77f] flex-shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-serif font-bold text-white group-hover:text-[#f5d77f] transition-colors">
                  Creator Growth Blog &amp; Playbooks
                </h3>
                <p className="text-xs text-[#8c8c9e] leading-relaxed">
                  Tips on preview curation, custom commissions, PayRam crypto checkout, and maximizing recurring revenue.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-[#d4af37] flex-shrink-0 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/support"
            className="group p-6 rounded-2xl bg-[#101016] border border-[#232332] hover:border-[#d4af37]/50 transition-all flex items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#181824] border border-[#d4af37]/30 flex items-center justify-center text-[#f5d77f] flex-shrink-0">
                <LifeBuoy className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-serif font-bold text-white group-hover:text-[#f5d77f] transition-colors">
                  Help Center &amp; 24h Support Desk
                </h3>
                <p className="text-xs text-[#8c8c9e] leading-relaxed">
                  Browse billing FAQs, crypto confirmation guides, safety policies, or open a support ticket anytime.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-[#d4af37] flex-shrink-0 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>
    </div>
  );
}
