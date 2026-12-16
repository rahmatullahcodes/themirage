'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Crown,
  Shield,
  Sparkles,
  ArrowRight,
  Lock,
  MessageSquare,
  Wallet,
  CheckCircle2,
} from 'lucide-react';
import { formatCompactCount } from '@/lib/formatStats';

export default function AboutPage() {
  const [stats, setStats] = useState({
    totalCreators: 0,
    totalMembers: 0,
    creatorCommissionPercent: 85,
    platformCommissionPercent: 15,
  });

  useEffect(() => {
    fetch('/api/creators', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d?.stats) setStats((prev) => ({ ...prev, ...d.stats }));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#08080a] text-white py-10 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* Brand Showcase with official logo banner */}
        <div className="text-center space-y-5">
          <div className="max-w-md mx-auto mb-4 p-2 rounded-2xl bg-[#0f0f15] border border-[#d4af37]/30 shadow-gold-sm">
            <img
              src="/assets/the_mirage_logo.png"
              alt="The Mirage World Official Logo"
              className="w-full h-auto object-contain"
            />
          </div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161622] border border-[#d4af37]/30 text-[#f5d77f] text-[11px] font-bold uppercase tracking-widest">
            About The Mirage World
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-wide">
            Real People. Exclusive Content. <span className="gold-text-gradient">Your World.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#94a3af] max-w-2xl mx-auto leading-relaxed">
            The Mirage World is a modern, luxury creator ecosystem engineered to connect independent creators with dedicated fans worldwide—combining creator-first {stats.creatorCommissionPercent}/{stats.platformCommissionPercent} economics, private media protection, and discreet crypto payments.
          </p>
        </div>

        {/* Live Platform Stats Snapshot */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          <div className="p-5 rounded-2xl bg-[#101016] border border-[#22222e] text-center space-y-1">
            <div className="text-2xl sm:text-3xl font-serif font-black text-[#f5d77f]">
              {stats.totalCreators > 0 ? stats.totalCreators : '—'}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-[#8c8c9e]">Verified Creators</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#101016] border border-[#22222e] text-center space-y-1">
            <div
              className="text-2xl sm:text-3xl font-serif font-black text-white"
              title={stats.totalMembers > 0 ? `${stats.totalMembers.toLocaleString()} Active Members` : undefined}
            >
              {stats.totalMembers > 0 ? formatCompactCount(stats.totalMembers) : '—'}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-[#8c8c9e]">Active Members</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#101016] border border-[#22222e] text-center space-y-1">
            <div className="text-2xl sm:text-3xl font-serif font-black text-green-400">
              {stats.creatorCommissionPercent}%
            </div>
            <div className="text-[11px] uppercase tracking-wider text-[#8c8c9e]">Creator Revenue Split</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#101016] border border-[#22222e] text-center space-y-1">
            <div className="text-2xl sm:text-3xl font-serif font-black text-white">18+</div>
            <div className="text-[11px] uppercase tracking-wider text-[#8c8c9e]">Verified &amp; Moderated</div>
          </div>
        </div>

        {/* 4 Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-6 rounded-2xl bg-[#111117] border border-[#22222e] hover:border-[#d4af37]/40 transition-colors space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#181824] flex items-center justify-center text-[#f5d77f]">
              <Crown className="w-5 h-5" />
            </div>
            <h3 className="text-base font-serif font-bold text-white">
              Keep {stats.creatorCommissionPercent}% Revenue
            </h3>
            <p className="text-xs text-[#8c8c9e] leading-relaxed">
              Creators retain {stats.creatorCommissionPercent}% across monthly subscriptions, pay-per-view unlocks, and custom chat requests—while {stats.platformCommissionPercent}% covers infrastructure and payment operations.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#111117] border border-[#22222e] hover:border-[#d4af37]/40 transition-colors space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#181824] flex items-center justify-center text-[#f5d77f]">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-base font-serif font-bold text-white">Privacy &amp; Safety First</h3>
            <p className="text-xs text-[#8c8c9e] leading-relaxed">
              Mandatory 18+ age verification, verified creator badges, active content moderation, and backend authorization rules ensure subscriber-only media never leaks to non-buyers.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#111117] border border-[#22222e] hover:border-[#d4af37]/40 transition-colors space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#181824] flex items-center justify-center text-[#f5d77f]">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-serif font-bold text-white">Personalised Commissions</h3>
            <p className="text-xs text-[#8c8c9e] leading-relaxed">
              Subscribers and creators collaborate inside real-time 1-on-1 chat to propose custom clips or photo sets, delivered directly into private subscriber vaults.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#111117] border border-[#22222e] hover:border-[#d4af37]/40 transition-colors space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#181824] flex items-center justify-center text-[#f5d77f]">
              <Wallet className="w-5 h-5" />
            </div>
            <h3 className="text-base font-serif font-bold text-white">Discreet Crypto Checkout</h3>
            <p className="text-xs text-[#8c8c9e] leading-relaxed">
              Built-in PayRam crypto gateway support enables private USDT, USDC, BTC, and ETH payments with automatic webhook and blockchain unlock confirmation.
            </p>
          </div>
        </div>

        {/* How The Ecosystem Works */}
        <div className="rounded-3xl bg-[#101016] border border-[#22222e] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#d4af37]">
              Designed for Ownership
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              Built Around Both Creators &amp; Subscribers
            </h2>
            <p className="text-xs sm:text-sm text-[#94a3af] leading-relaxed">
              Every creator profile on The Mirage World offers transparent free public previews (up to 3 photos and 2 video clips) so fans can explore style before joining—while paid releases and direct chat threads remain protected inside private accounts.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-[#cbd5e1]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#f5d77f] flex-shrink-0" />
                <span>Dedicated Creator Studio analytics</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#f5d77f] flex-shrink-0" />
                <span>Subscriber Private Content Vault</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#f5d77f] flex-shrink-0" />
                <span>Real-time WebSocket 1-on-1 Chat</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#f5d77f] flex-shrink-0" />
                <span>24/7 Moderation &amp; DMCA response</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-3.5">
            <Link
              href="/blog"
              className="p-4 rounded-2xl bg-[#151520] hover:bg-[#1a1a28] border border-[#282838] transition-colors flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-[#f5d77f] flex-shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">Read Creator Blog</div>
                  <div className="text-[11px] text-[#8c8c9e]">Monetization guides &amp; privacy tips</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#d4af37]" />
            </Link>
            <Link
              href="/support"
              className="p-4 rounded-2xl bg-[#151520] hover:bg-[#1a1a28] border border-[#282838] transition-colors flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-[#f5d77f] flex-shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">Help Center &amp; Support</div>
                  <div className="text-[11px] text-[#8c8c9e]">FAQs, billing help &amp; safety desk</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#d4af37]" />
            </Link>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="p-6 sm:p-12 rounded-3xl bg-gradient-to-r from-[#14141e] via-[#1a1a26] to-[#14141e] border border-[#d4af37]/40 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            Ready to Experience The Mirage World?
          </h2>
          <p className="text-xs sm:text-sm text-[#94a3af] max-w-lg mx-auto">
            Join {stats.totalCreators > 0 ? `${stats.totalCreators}+ verified creators` : 'our active creators'} and subscribers in the next generation of creator subscription platforms.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-2">
            <Link
              href="/explore"
              className="w-full sm:w-auto px-8 py-3 rounded-full gold-button text-xs font-bold shadow-gold-sm inline-flex items-center justify-center gap-2"
            >
              Explore Creators
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register?role=CREATOR"
              className="w-full sm:w-auto px-8 py-3 rounded-full bg-[#121218] hover:bg-[#1b1b24] border border-[#2d2d3e] text-xs font-semibold text-white text-center"
            >
              Apply as Creator
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
