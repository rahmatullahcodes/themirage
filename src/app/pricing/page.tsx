'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Crown, CheckCircle2, ArrowRight, ShieldCheck, Sparkles, Heart } from 'lucide-react';

export default function PricingPage() {
  const [stats, setStats] = useState({
    minMonthlyPrice: 4.99,
    creatorCommissionPercent: 85,
    platformCommissionPercent: 15,
    totalCreators: 0,
  });

  useEffect(() => {
    fetch('/api/creators', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d?.stats) {
          setStats((prev) => ({ ...prev, ...d.stats }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#08080a] text-white py-10 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161622] border border-[#d4af37]/30 text-[#d4af37] text-xs font-bold uppercase tracking-widest">
            Fair & Transparent
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-wide">
            Simple Pricing. <span className="gold-text-gradient">Maximum Freedom.</span>
          </h1>
          <p className="text-sm text-[#94a3af] leading-relaxed">
            The Mirage World empowers creators to own their craft with industry-leading earning potential, while subscribers enjoy premium exclusive feeds with no hidden fees.
          </p>
        </div>

        {/* 2 Main Comparison Cards: Subscriber vs Creator */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
          {/* Subscriber Card */}
          <div className="p-5 sm:p-8 rounded-3xl bg-[#111117] border border-[#22222e] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#181824] border border-[#2a2a3c] flex items-center justify-center text-[#f5d77f]">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-serif font-bold text-white">For Fans & Subscribers</h3>
              <p className="text-xs text-[#8c8c9e] leading-relaxed">
                Connect directly with your favourite stars, unlock high-resolution photos and videos, and order custom private requests.
              </p>

              <div className="text-2xl font-bold text-white font-serif pt-2">
                Pay Per Creator
                <span className="text-xs text-[#7c7c90] font-sans font-normal block mt-1">
                  Starting from ${Number(stats.minMonthlyPrice || 4.99).toFixed(2)} / month • Cancel anytime
                </span>
              </div>

              <ul className="text-xs text-[#cbd5e1] space-y-2.5 pt-4 border-t border-[#1e1e2c]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f]" />
                  Full access to creator&apos;s exclusive subscriber feed
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f]" />
                  Direct 1-on-1 private messaging
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f]" />
                  Encrypted private delivery vault
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f]" />
                  Age verification & 100% privacy protection
                </li>
              </ul>
            </div>

            <Link
              href="/explore"
              className="w-full py-3 rounded-xl border border-[#d4af37]/40 hover:border-[#d4af37] text-white text-xs font-bold text-center block transition-all"
            >
              Explore Creators
            </Link>
          </div>

          {/* Creator Card */}
          <div className="p-5 sm:p-8 rounded-3xl bg-gradient-to-b from-[#181824] via-[#12121a] to-[#0e0e14] border border-[#d4af37]/50 shadow-gold-glow flex flex-col justify-between space-y-6 relative overflow-hidden">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#d4af37] to-[#aa820a] flex items-center justify-center text-black shadow-gold-sm">
                  <Crown className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#d4af37]/20 border border-[#d4af37]/40 text-[#f5d77f] text-[10px] font-bold">
                  RECOMMENDED
                </span>
              </div>
              <h3 className="text-xl font-serif font-bold text-white">For Content Creators</h3>
              <p className="text-xs text-[#a0a0b5] leading-relaxed">
                Take home the industry&apos;s most rewarding cut with full creative freedom and direct customer monetization.
              </p>

              <div className="pt-2">
                <div className="text-2xl sm:text-3xl font-black font-serif text-[#f5d77f]">
                  Keep {stats.creatorCommissionPercent}% Revenue
                </div>
                <span className="text-xs text-[#8c8c9e] font-sans font-normal block mt-1">
                  Live {stats.creatorCommissionPercent}% Creator / {stats.platformCommissionPercent}% Platform split • No upfront fees
                </span>
              </div>

              <ul className="text-xs text-[#cbd5e1] space-y-2.5 pt-4 border-t border-[#2a2a3e]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f]" />
                  Monetize subscriptions, pay-per-view media &amp; custom requests
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f]" />
                  Set your own monthly prices and custom quotes
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f]" />
                  Private S3-compatible content security protection
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f5d77f]" />
                  Creator studio analytics &amp; verified badge review
                </li>
              </ul>
            </div>

            <Link
              href="/register?role=CREATOR"
              className="w-full py-3.5 rounded-xl gold-button text-xs font-bold text-center block shadow-gold-sm"
            >
              Start Earning as a Creator
            </Link>
          </div>
        </div>

        {/* Sample 85/15 Split Examples */}
        <div className="rounded-3xl bg-[#101016] border border-[#22222e] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] uppercase tracking-widest font-bold text-[#d4af37]">
                Transparent Payout Math
              </span>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-white mt-1">
                How the {stats.creatorCommissionPercent}/{stats.platformCommissionPercent} Split Works in Real Time
              </h2>
            </div>
            <Link href="/support" className="text-xs font-semibold text-[#f5d77f] hover:underline">
              Billing &amp; Crypto FAQ →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#14141e] border border-[#262638] space-y-2">
              <div className="text-xs font-semibold text-[#8c8c9e]">Monthly VIP Subscription</div>
              <div className="text-2xl font-serif font-bold text-white">$9.99</div>
              <div className="pt-2 border-t border-[#222232] flex justify-between text-xs">
                <span className="text-[#9da3af]">Creator Keeps ({stats.creatorCommissionPercent}%)</span>
                <span className="font-bold text-green-400">
                  ${((9.99 * stats.creatorCommissionPercent) / 100).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-[#7c7c90]">
                <span>Platform Share ({stats.platformCommissionPercent}%)</span>
                <span>${(9.99 - Number(((9.99 * stats.creatorCommissionPercent) / 100).toFixed(2))).toFixed(2)}</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#14141e] border border-[#262638] space-y-2">
              <div className="text-xs font-semibold text-[#8c8c9e]">Pay-Per-View Exclusive Drop</div>
              <div className="text-2xl font-serif font-bold text-white">$20.00</div>
              <div className="pt-2 border-t border-[#222232] flex justify-between text-xs">
                <span className="text-[#9da3af]">Creator Keeps ({stats.creatorCommissionPercent}%)</span>
                <span className="font-bold text-green-400">
                  ${((20 * stats.creatorCommissionPercent) / 100).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-[#7c7c90]">
                <span>Platform Share ({stats.platformCommissionPercent}%)</span>
                <span>${(20 - Number(((20 * stats.creatorCommissionPercent) / 100).toFixed(2))).toFixed(2)}</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#14141e] border border-[#262638] space-y-2">
              <div className="text-xs font-semibold text-[#8c8c9e]">Personalised Custom Order</div>
              <div className="text-2xl font-serif font-bold text-white">$50.00</div>
              <div className="pt-2 border-t border-[#222232] flex justify-between text-xs">
                <span className="text-[#9da3af]">Creator Keeps ({stats.creatorCommissionPercent}%)</span>
                <span className="font-bold text-green-400">
                  ${((50 * stats.creatorCommissionPercent) / 100).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-[#7c7c90]">
                <span>Platform Share ({stats.platformCommissionPercent}%)</span>
                <span>${(50 - Number(((50 * stats.creatorCommissionPercent) / 100).toFixed(2))).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

