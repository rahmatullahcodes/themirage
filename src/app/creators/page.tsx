'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Sparkles, ArrowRight } from 'lucide-react';
import FeaturedCreatorCard from '@/components/FeaturedCreatorCard';

const DIRECTORY_CATEGORIES = ['All', 'Popular', 'New', 'Nearby', 'Fitness', 'Lifestyle', 'Cosplay', 'Fetish', 'Mature'];

export default function CreatorsDirectoryPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [creatorsList, setCreatorsList] = useState<any[]>([]);
  const [loadingCreators, setLoadingCreators] = useState(true);

  useEffect(() => {
    fetch('/api/creators', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.creators)) {
          setCreatorsList(
            data.creators.map((c: any) => ({
              id: c.id,
              name: c.name,
              handle: c.handle,
              followers: c.followers || '0',
              price: Number(c.monthlyPrice) || 9.99,
              image: c.avatar,
              category: c.category || 'Popular',
              isVerified: Boolean(c.isVerified),
            }))
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoadingCreators(false));
  }, []);

  const filtered = creatorsList.filter((c) => {
    const matchesCat = category === 'All' || c.category.toLowerCase() === category.toLowerCase();
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.handle.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#08080a] text-white py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#d4af37]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>The Mirage World Talent</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white">
              Creators <span className="gold-text-gradient">Directory</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#8c8c9e]">
              Browse verified creators, explore free previews, and subscribe for exclusive feeds &amp; private 1-on-1 chat.
            </p>
          </div>

          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#606072]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by creator name, @handle, or style..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#14141e] border border-[#272738] rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-[#d4af37]"
            />
          </div>
        </div>

        {/* Category Quick Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {DIRECTORY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  category === cat
                    ? 'gold-button shadow-gold-sm'
                    : 'bg-[#121218] border border-[#22222e] text-[#94a3af] hover:text-white hover:border-[#d4af37]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          {!loadingCreators && (
            <span className="text-xs text-[#7c7c90] flex-shrink-0">
              Showing <strong className="text-[#f5d77f]">{filtered.length}</strong> verified {filtered.length === 1 ? 'creator' : 'creators'}
            </span>
          )}
        </div>

        {loadingCreators ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded-2xl bg-[#111116] border border-[#22222c] animate-pulse" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {filtered.map((creator) => (
              <FeaturedCreatorCard
                key={creator.id}
                {...creator}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center rounded-2xl bg-[#101016] border border-[#22222e] text-[#717182] space-y-3">
            <p className="text-sm sm:text-base text-white">No creators found matching your filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
              className="px-5 py-2 rounded-full gold-button text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Creator Onboarding Strip */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#101016] border border-[#d4af37]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left space-y-1">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-white">Want to Feature Your Profile Here?</h2>
            <p className="text-xs text-[#8c8c9e]">
              Launch your own creator page on The Mirage World and keep 85% across subscriptions, PPV drops &amp; custom orders.
            </p>
          </div>
          <Link
            href="/register?role=CREATOR"
            className="px-6 py-3 rounded-full gold-button text-xs font-bold shadow-gold-sm inline-flex items-center gap-1.5 flex-shrink-0"
          >
            Become a Creator <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
