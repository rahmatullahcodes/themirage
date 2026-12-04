'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, AlertOctagon, Shield } from 'lucide-react';

export default function ContentPolicyPage() {
  return (
    <div className="min-h-screen bg-[#08080a] text-white py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#d4af37] hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="border-b border-[#1c1c28] pb-6 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14141e] border border-[#d4af37]/30 text-[#f5d77f] text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            Trust &amp; Compliance
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            Content &amp; Safety Policy
          </h1>
          <p className="text-xs text-[#8c8c9e]">
            Creator Rights, 18+ Verification, Public Preview Standards &amp; Moderation on The Mirage World
          </p>
        </div>

        <div className="space-y-6 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">
          <section className="p-5 rounded-2xl bg-[#101016] border border-[#1f1f2c] space-y-2">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#f5d77f]">1. Creator Rights &amp; 18+ Model Consents</h2>
            <p>
              Creators must possess 100% legal rights, ownership, and written adult (18+) model consent documentation for every photo, video, and audio file uploaded to The Mirage World. Every publish workflow enforces explicit creator confirmation prior to release.
            </p>
          </section>

          <section className="p-5 rounded-2xl bg-[#101016] border border-[#2a1a1a] space-y-3">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#f5d77f] flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-red-400" />
              2. Zero Tolerance for Prohibited Material
            </h2>
            <p>The Mirage World strictly prohibits and permanently bans accounts involved in:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#a0a0b2]">
              <li>Any material depicting, involving, or soliciting individuals under 18 years of age.</li>
              <li>Non-consensual imagery, hidden-camera content, blackmail, or revenge media.</li>
              <li>Violence, self-harm promotion, hate speech, impersonation, or harassment.</li>
              <li>Unauthorized re-uploading or piracy of another creator&apos;s paid PPV or custom content.</li>
            </ul>
          </section>

          <section className="p-5 rounded-2xl bg-[#101016] border border-[#1f1f2c] space-y-2">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#f5d77f]">3. Public Preview &amp; Profile Guidelines</h2>
            <p>
              Creator storefronts may mark up to 3 preview photos and 2 preview clips as public previews so visitors can explore style before subscribing. Public previews must remain compliant with safe storefront guidelines, while exclusive member material stays gated behind subscriber or PPV checks.
            </p>
          </section>

          <section className="p-5 rounded-2xl bg-[#101016] border border-[#1f1f2c] space-y-2">
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#f5d77f]">4. Reporting Violations &amp; DMCA Takedowns</h2>
            <p className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#d4af37] flex-shrink-0 mt-0.5" />
              <span>
                Reported items are triaged rapidly through our Admin Moderation Queue. To submit a safety report or DMCA takedown notice, visit our{' '}
                <Link href="/support" className="text-[#f5d77f] underline">
                  Support Desk
                </Link>{' '}
                and choose &quot;Content Safety / DMCA&quot;.
              </span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
