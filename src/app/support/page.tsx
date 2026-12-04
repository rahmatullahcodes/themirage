'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  LifeBuoy,
  Search,
  ChevronDown,
  Send,
  CheckCircle2,
  AlertCircle,
  Shield,
  CreditCard,
  Crown,
  MessageSquare,
  Clock,
} from 'lucide-react';

interface FaqItem {
  id: string;
  category: 'Subscribers' | 'Creators' | 'Crypto & Payments' | 'Safety & Account';
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    id: 'faq-sub-access',
    category: 'Subscribers',
    question: 'What do I get when I subscribe to a creator?',
    answer:
      'Active monthly subscribers unlock all subscriber-only posts in that creator’s feed, direct 1-on-1 real-time messaging, and the option to send personalised custom content requests inside chat.',
  },
  {
    id: 'faq-ppv-vault',
    category: 'Subscribers',
    question: 'Where do my unlocked Pay-Per-View (PPV) and custom orders go?',
    answer:
      'Every unlocked PPV post and delivered custom commission is stored permanently in your Private Content Vault under My Dashboard -> Private Content Vault, and custom deliveries also stay accessible right inside your chat thread.',
  },
  {
    id: 'faq-cancel',
    category: 'Subscribers',
    question: 'How do I cancel or manage an active subscription?',
    answer:
      'Open My Dashboard -> My Subscriptions anytime to cancel any recurring membership with one click. No support ticket is required.',
  },
  {
    id: 'faq-creator-split',
    category: 'Creators',
    question: 'What revenue share do creators keep on The Mirage World?',
    answer:
      'Creators keep 85% of gross revenue across monthly subscriptions, individual pay-per-view unlocks, and custom content orders (15% platform fee covers hosting, security, and processing).',
  },
  {
    id: 'faq-previews',
    category: 'Creators',
    question: 'How many free public previews can I showcase on my profile?',
    answer:
      'Each creator profile supports up to 3 public preview photos and 2 preview video clips visible to visitors before subscribing. You can swap or unmark previews anytime inside Creator Studio -> Content Manager.',
  },
  {
    id: 'faq-crypto-payram',
    category: 'Crypto & Payments',
    question: 'How long does PayRam crypto checkout take to unlock my content?',
    answer:
      'Once your USDT, USDC, BTC, or ETH transaction confirms on-chain, PayRam automatically notifies The Mirage World via webhook and live status polling—unlocking your subscription, PPV post, or custom order immediately.',
  },
  {
    id: 'faq-crypto-pending',
    category: 'Crypto & Payments',
    question: 'My crypto payment was sent—how do I check its invoice status?',
    answer:
      'Click the "I Have Paid — Verify Now" button inside the checkout modal or visit your saved checkout status link (`/checkout/status?ref=...`) to trigger an instant blockchain status refresh.',
  },
  {
    id: 'faq-safety-report',
    category: 'Safety & Account',
    question: 'How do I report copyright, DMCA, or policy violations?',
    answer:
      'Use the Support Ticket form below and select "Content Safety / DMCA". Include the creator handle, link, and details so our moderation team can prioritize immediate takedown review.',
  },
];

const TOPIC_OPTIONS = [
  'Billing & Subscriptions',
  'Crypto & PayRam Payments',
  'Creator Account & Payouts',
  'Technical / Bug Report',
  'Content Safety / DMCA',
  'General Inquiry',
];

const FAQ_CATEGORIES = ['All', 'Subscribers', 'Creators', 'Crypto & Payments', 'Safety & Account'] as const;

export default function SupportPage() {
  const [faqCategory, setFaqCategory] = useState<(typeof FAQ_CATEGORIES)[number]>('All');
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string>('faq-sub-access');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Billing & Subscriptions');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [ticketSuccess, setTicketSuccess] = useState<{ ticketId: string; message: string } | null>(null);

  const filteredFaqs = FAQS.filter((item) => {
    const matchesCat = faqCategory === 'All' || item.category === faqCategory;
    const q = faqQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, subject, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.message || 'Unable to submit support request.');
        return;
      }
      setTicketSuccess({
        ticketId: data.ticketId,
        message: data.message,
      });
      setSubject('');
      setMessage('');
    } catch {
      setErrorMsg('Network error submitting your support ticket. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-white py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Header */}
        <div className="rounded-3xl bg-gradient-to-r from-[#111118] via-[#17161e] to-[#111118] border border-[#d4af37]/30 p-6 sm:p-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1a1812] border border-[#d4af37]/35 text-[#f5d77f] text-xs font-bold uppercase tracking-widest">
              <LifeBuoy className="w-3.5 h-3.5" />
              <span>Support &amp; Help Center</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-green-400 font-semibold">
              <Clock className="w-3.5 h-3.5" /> Typical Response: Under 24 Hours
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-wide">
            How Can We <span className="gold-text-gradient">Help You?</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#94a3af] max-w-2xl leading-relaxed">
            Find instant answers about subscriptions, PayRam crypto checkouts, creator payouts, and account safety on The Mirage World—or send a message directly to our support desk.
          </p>

          {/* Quick Links Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            <Link
              href="/dashboard"
              className="p-3.5 rounded-2xl bg-[#12121a] hover:bg-[#191924] border border-[#242436] hover:border-[#d4af37]/40 transition-colors flex items-center gap-3"
            >
              <CreditCard className="w-5 h-5 text-[#f5d77f] flex-shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">Manage Subscriptions</div>
                <div className="text-[11px] text-[#7c7c90] truncate">Invoices &amp; Private Vault</div>
              </div>
            </Link>
            <Link
              href="/creator-studio"
              className="p-3.5 rounded-2xl bg-[#12121a] hover:bg-[#191924] border border-[#242436] hover:border-[#d4af37]/40 transition-colors flex items-center gap-3"
            >
              <Crown className="w-5 h-5 text-[#f5d77f] flex-shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">Creator Studio</div>
                <div className="text-[11px] text-[#7c7c90] truncate">Uploads, 85% Earnings &amp; Orders</div>
              </div>
            </Link>
            <Link
              href="/chat"
              className="p-3.5 rounded-2xl bg-[#12121a] hover:bg-[#191924] border border-[#242436] hover:border-[#d4af37]/40 transition-colors flex items-center gap-3"
            >
              <MessageSquare className="w-5 h-5 text-[#f5d77f] flex-shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">1-on-1 Chat &amp; Orders</div>
                <div className="text-[11px] text-[#7c7c90] truncate">Custom content requests</div>
              </div>
            </Link>
            <Link
              href="/content-policy"
              className="p-3.5 rounded-2xl bg-[#12121a] hover:bg-[#191924] border border-[#242436] hover:border-[#d4af37]/40 transition-colors flex items-center gap-3"
            >
              <Shield className="w-5 h-5 text-[#f5d77f] flex-shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">Safety &amp; Policy</div>
                <div className="text-[11px] text-[#7c7c90] truncate">18+ rules &amp; DMCA</div>
              </div>
            </Link>
          </div>
        </div>

        {/* Main Split: FAQs + Contact Ticket Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive FAQ Section */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
                Frequently Asked <span className="gold-text-gradient">Questions</span>
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={faqQuery}
                  onChange={(e) => setFaqQuery(e.target.value)}
                  placeholder="Filter questions..."
                  className="w-full pl-9 pr-3 py-2 bg-[#121218] border border-[#282838] rounded-xl text-xs text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {FAQ_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFaqCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    faqCategory === cat
                      ? 'gold-button shadow-gold-sm'
                      : 'bg-[#121218] border border-[#242434] text-[#94a3af] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredFaqs.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#101016] border border-[#22222e] text-center text-xs text-[#8c8c9e]">
                  No FAQ entries matched your search. Feel free to submit a ticket using the form.
                </div>
              ) : (
                filteredFaqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className={`rounded-2xl border transition-colors ${
                        isOpen
                          ? 'bg-[#12121a] border-[#d4af37]/40'
                          : 'bg-[#101016] border-[#22222e] hover:border-[#323244]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                        className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left"
                      >
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4af37]">
                            {faq.category}
                          </span>
                          <h3 className="text-xs sm:text-sm font-bold text-white">{faq.question}</h3>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-[#d4af37] flex-shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed border-t border-[#1e1e2b]">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Live Support Ticket Form */}
          <div className="lg:col-span-5 rounded-3xl bg-[#101016] border border-[#d4af37]/35 p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-serif font-bold text-white">
                Contact Support Desk
              </h2>
              <p className="text-xs text-[#8c8c9e]">
                Need account-specific help? Send a private inquiry to The Mirage World support team.
              </p>
            </div>

            {ticketSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-green-950/60 border border-green-500/40 flex items-center justify-center text-green-400">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-serif font-bold text-white">Ticket Submitted</h3>
                  <p className="text-xs text-[#cbd5e1]">{ticketSuccess.message}</p>
                  <div className="inline-block px-3 py-1 rounded-full bg-[#161622] border border-[#d4af37]/40 text-xs font-mono text-[#f5d77f] mt-2">
                    Reference: {ticketSuccess.ticketId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketSuccess(null)}
                  className="px-6 py-2.5 rounded-xl bg-[#181824] hover:bg-[#222234] border border-[#2f2f42] text-xs font-semibold text-white"
                >
                  Send Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#9da3af] mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="w-full px-3.5 py-2.5 bg-[#161622] border border-[#2b2b3c] rounded-xl text-white focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#9da3af] mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 bg-[#161622] border border-[#2b2b3c] rounded-xl text-white focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#9da3af] mb-1">Topic</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#161622] border border-[#2b2b3c] rounded-xl text-white focus:outline-none focus:border-[#d4af37]"
                  >
                    {TOPIC_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#9da3af] mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Question about PayRam checkout or creator verification"
                    className="w-full px-3.5 py-2.5 bg-[#161622] border border-[#2b2b3c] rounded-xl text-white focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#9da3af] mb-1">Message Details</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your username, creator handle, or payment reference ID so we can assist right away..."
                    className="w-full px-3.5 py-2.5 bg-[#161622] border border-[#2b2b3c] rounded-xl text-white focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl gold-button font-bold shadow-gold-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Submitting Ticket...' : 'Submit Support Ticket'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
