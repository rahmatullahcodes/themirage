'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#08080a] text-white py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#d4af37] hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="border-b border-[#1c1c28] pb-6 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14141e] border border-[#d4af37]/30 text-[#f5d77f] text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            Privacy &amp; Data Protection
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#8c8c9e]">
            Last Updated: December 2026 • Encrypted Storage, Discreet Billing &amp; User Rights on The Mirage World
          </p>
        </div>

        <div className="space-y-6 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">
          <section className="p-5 rounded-2xl bg-[#101016] border border-[#1f1f2c] space-y-2">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#f5d77f]">1. Information We Collect</h2>
            <p>
              We collect only the information necessary to operate your account cleanly: registration details (name, username, email address, hashed password credentials), role preference (subscriber or creator), subscription and purchase records, and content or support inquiries you explicitly submit.
            </p>
          </section>

          <section className="p-5 rounded-2xl bg-[#101016] border border-[#1f1f2c] space-y-2">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#f5d77f]">2. Discretion &amp; Crypto Payment Privacy</h2>
            <p>
              Your personal privacy is our foremost priority. Financial billing records display generic platform identifiers, and PayRam crypto checkout lets members pay with supported cryptocurrencies (USDT, USDC, BTC, ETH) without unnecessary third-party exposure. We never sell or monetize personal browsing history or messaging data.
            </p>
          </section>

          <section className="p-5 rounded-2xl bg-[#101016] border border-[#1f1f2c] space-y-2">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#f5d77f]">3. Private Media Storage &amp; Access Control</h2>
            <p>
              Subscriber-only releases, paid PPV drops, and custom commission deliveries are safeguarded behind backend entitlement verification. Original full-resolution media URLs are withheld from unauthorized requests and unlocked solely for verified active subscribers, purchasers, or the owning creator.
            </p>
          </section>

          <section className="p-5 rounded-2xl bg-[#101016] border border-[#1f1f2c] space-y-2">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#f5d77f]">4. Direct 1-on-1 Messaging Privacy</h2>
            <p>
              Private chat conversations and custom content orders between subscribers and creators are strictly scoped to the conversation participants. Users cannot read another member&apos;s threads or cross-creator order history.
            </p>
          </section>

          <section className="p-5 rounded-2xl bg-[#101016] border border-[#1f1f2c] space-y-2">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#f5d77f]">5. Session Cookies &amp; Age Verification</h2>
            <p>
              The Mirage World uses secure `HttpOnly` authentication cookies (`mirage_token`) to preserve authenticated sessions cleanly across pages, alongside a lightweight local preference (`mirage_age_verified`) so verified adults are not repeatedly prompted.
            </p>
          </section>

          <section className="p-5 rounded-2xl bg-[#101016] border border-[#1f1f2c] space-y-2">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#f5d77f]">6. Your Privacy Rights &amp; Account Deletion</h2>
            <p>
              You may review your profile, subscriptions, billing invoices, and purchases anytime inside your Dashboard or Creator Studio. To request account closure or a privacy review, reach out directly through our{' '}
              <Link href="/support" className="text-[#f5d77f] underline">
                Support Desk
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
