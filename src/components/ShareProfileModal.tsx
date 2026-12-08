'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Instagram,
  Link2,
  Mail,
  MessageCircle,
  Send,
  Share2,
  X,
} from 'lucide-react';

export interface ShareProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  creator: {
    name: string;
    handle: string;
    avatar?: string;
    category?: string;
    isVerified?: boolean;
  };
}

/** Fallback-safe clipboard copy helper supporting both HTTPS Clipboard API and HTTP pages. */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}

  try {
    if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    }
  } catch {}

  return false;
}

export default function ShareProfileModal({ isOpen, onClose, creator }: ShareProfileModalProps) {
  const cleanHandle = creator.handle.replace(/^@/, '');
  const [profileUrl, setProfileUrl] = useState(`https://themirage.world/creator/${cleanHandle}`);
  const [copiedMode, setCopiedMode] = useState<'link' | 'bio' | null>(null);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location?.origin) {
      setProfileUrl(`${window.location.origin}/creator/${encodeURIComponent(cleanHandle)}`);
    }
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      setCanNativeShare(true);
    }
  }, [cleanHandle]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shareText = `Check out ${creator.name} (@${cleanHandle}) on The Mirage`;
  const encodedUrl = encodeURIComponent(profileUrl);
  const encodedText = encodeURIComponent(shareText);

  const handleCopy = async (mode: 'link' | 'bio') => {
    const textToCopy =
      mode === 'bio' ? `${creator.name} on The Mirage ✨\n${profileUrl}` : profileUrl;
    const ok = await copyTextToClipboard(textToCopy);
    if (ok) {
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 2400);
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: `${creator.name} (@${cleanHandle}) — The Mirage`,
        text: shareText,
        url: profileUrl,
      });
    } catch {}
  };

  const socialPlatforms = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${profileUrl}`)}`,
      accent: 'hover:border-emerald-500/50 hover:text-emerald-300',
      icon: MessageCircle,
    },
    {
      name: 'Telegram',
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      accent: 'hover:border-sky-500/50 hover:text-sky-300',
      icon: Send,
    },
    {
      name: 'X / Twitter',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      accent: 'hover:border-white/40 hover:text-white',
      icon: ExternalLink,
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      accent: 'hover:border-blue-500/50 hover:text-blue-300',
      icon: Share2,
    },
    {
      name: 'Reddit',
      href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedText}`,
      accent: 'hover:border-orange-500/50 hover:text-orange-300',
      icon: ExternalLink,
    },
    {
      name: 'Email',
      href: `mailto:?subject=${encodeURIComponent(`${creator.name} on The Mirage`)}&body=${encodeURIComponent(`${shareText}\n\n${profileUrl}`)}`,
      accent: 'hover:border-[#d4af37]/60 hover:text-[#f5d77f]',
      icon: Mail,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-profile-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-[#0e0e14] border border-[#2a2a38] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1e2a]">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#f5d77f]" />
            <h3 id="share-profile-title" className="text-base font-serif font-bold text-white">
              Share Creator Profile
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Share Modal"
            className="p-1.5 rounded-full bg-[#181822] hover:bg-[#232334] text-[#9b9baa] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Instagram-style Creator Card Preview */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#161622] via-[#111118] to-[#1a150b] border border-[#d4af37]/30 flex items-center gap-3.5">
            {creator.avatar ? (
              <img
                src={creator.avatar}
                alt={creator.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-[#d4af37]/60 flex-shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[#1a1a26] border-2 border-[#d4af37]/60 flex items-center justify-center text-lg font-serif font-bold text-[#f5d77f] flex-shrink-0">
                {creator.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-serif font-bold text-white truncate">{creator.name}</p>
                {creator.isVerified && <CheckCircle2 className="w-4 h-4 fill-[#d4af37] text-black flex-shrink-0" />}
              </div>
              <p className="text-xs font-mono text-[#9b9baa] truncate">@{cleanHandle}</p>
              {creator.category && (
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#221d12] text-[10px] font-semibold text-[#f5d77f] border border-[#d4af37]/30 uppercase tracking-wider">
                  {creator.category}
                </span>
              )}
            </div>
          </div>

          {/* Direct Copy Link Input */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#8c8c9e] mb-2">
              Profile Link
            </label>
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#14141c] border border-[#2a2a38]">
              <Link2 className="w-4 h-4 text-[#f5d77f] ml-2 flex-shrink-0" />
              <input
                type="text"
                readOnly
                value={profileUrl}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Creator profile link"
                className="flex-1 min-w-0 bg-transparent text-xs text-[#e2e8f0] font-mono focus:outline-none truncate"
              />
              <button
                type="button"
                onClick={() => handleCopy('link')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all flex-shrink-0 ${
                  copiedMode === 'link'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'gold-button shadow-gold-sm'
                }`}
              >
                {copiedMode === 'link' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Instagram Bio / Story Helper */}
          <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#13131b] border border-[#232330]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 rounded-lg bg-gradient-to-tr from-[#f58529]/20 via-[#dd2a7b]/20 to-[#8134af]/20 border border-pink-500/30 text-pink-300 flex-shrink-0">
                <Instagram className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white">Instagram / TikTok Bio &amp; Stories</p>
                <p className="text-[11px] text-[#8c8c9e] truncate">Copy caption + profile URL in one tap</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('bio')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all flex-shrink-0 ${
                copiedMode === 'bio'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-[#1b1b26] hover:bg-[#242434] text-[#f5d77f] border-[#d4af37]/30'
              }`}
            >
              {copiedMode === 'bio' ? 'Copied!' : 'Copy Bio'}
            </button>
          </div>

          {/* Native Phone Share Sheet (Mobile Browsers) */}
          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full py-2.5 px-4 rounded-xl bg-[#181824] hover:bg-[#222234] border border-[#d4af37]/40 text-xs font-bold text-[#f5d77f] flex items-center justify-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share via Device Apps (Instagram, WhatsApp, SMS...)</span>
            </button>
          )}

          {/* Social Share Grid */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8c8c9e] mb-2.5">
              Share Directly To Social Media
            </p>
            <div className="grid grid-cols-3 gap-2">
              {socialPlatforms.map((platform) => {
                const Icon = platform.icon;
                return (
                  <a
                    key={platform.name}
                    href={platform.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#14141d] border border-[#242433] text-xs font-semibold text-[#cbd5e1] transition-colors ${platform.accent}`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{platform.name}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
