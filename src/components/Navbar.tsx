'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  Crown,
  LogOut,
  LayoutDashboard,
  Shield,
  Sparkles,
  MessageSquare,
  Bell,
  CheckCircle2,
  Menu,
  X,
  CreditCard,
} from 'lucide-react';
import {
  clearClientSession,
  fetchCurrentSessionUser,
  getAuthHeaders,
  performLogout,
} from '@/lib/clientAuth';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const [user, setUser] = useState<{ id: string; username: string; role: string; name: string; avatar?: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<{ id: string; title: string; desc: string; time: string; type: string }[]>([]);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowNotifications(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowNotifications(false);
        setMobileMenuOpen(false);
      }
    };
    if (showNotifications || mobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showNotifications, mobileMenuOpen]);

  useEffect(() => {
    let active = true;
    const syncUser = async () => {
      const hasLocalAuth = Boolean(localStorage.getItem('mirage_token') || localStorage.getItem('mirage_user'));
      if (!hasLocalAuth) {
        if (active) {
          setUser(null);
          setNotifications([]);
        }
        return;
      }

      const verifiedUser = await fetchCurrentSessionUser();
      if (!active) return;

      if (!verifiedUser) {
        clearClientSession();
        setUser(null);
        setNotifications([]);
        return;
      }

      setUser(verifiedUser);

      fetch('/api/user/transactions', { headers: getAuthHeaders(), cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((t) => {
          if (!active) return;
          if (t?.success && Array.isArray(t.transactions)) {
            setNotifications(
              t.transactions.slice(0, 5).map((tx: any) => ({
                id: tx.id,
                title:
                  tx.type === 'SUBSCRIPTION'
                    ? 'Subscription Active'
                    : tx.type === 'CUSTOM_CONTENT'
                    ? 'Custom Order'
                    : 'Content Unlocked',
                desc: `${tx.creatorName || 'Creator'}${tx.postTitle ? ` — ${tx.postTitle}` : ''} ($${Number(tx.grossAmount || 0).toFixed(2)})`,
                time: tx.createdAt
                  ? new Date(tx.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                  : 'Recent',
                type: tx.type === 'CUSTOM_CONTENT' ? 'chat' : 'tx',
              }))
            );
          }
        })
        .catch(() => {});
    };

    syncUser();
    window.addEventListener('mirage_auth_changed', syncUser);
    window.addEventListener('storage', syncUser);
    return () => {
      active = false;
      window.removeEventListener('mirage_auth_changed', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, [pathname]);

  const handleLogout = async () => {
    setUser(null);
    setNotifications([]);
    setMobileMenuOpen(false);
    await performLogout(router.push, '/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setMobileMenuOpen(false);
      router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const portalHref =
    user?.role === 'CREATOR'
      ? '/creator-studio'
      : user?.role === 'ADMIN'
      ? '/admin'
      : '/dashboard';

  const portalLabel =
    user?.role === 'CREATOR'
      ? 'Creator Studio'
      : user?.role === 'ADMIN'
      ? 'Admin Panel'
      : 'My Dashboard';

  const navLinkClass = (path: string) =>
    `text-sm font-medium transition-colors ${
      pathname === path ? 'text-[#f5d77f] font-semibold' : 'text-[#94a3b8] hover:text-[#d4af37]'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-[#08080a]/90 backdrop-blur-md border-b border-[#22222a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center group">
          <img
            src="/assets/the_mirage_logo.png"
            alt="The Mirage"
            className="h-10 sm:h-12 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8">
          <Link href="/" className={navLinkClass('/')}>
            Home
          </Link>
          <Link href="/explore" className={navLinkClass('/explore')}>
            Explore
          </Link>
          <Link href="/creators" className={navLinkClass('/creators')}>
            Creators
          </Link>
          <Link href="/pricing" className={navLinkClass('/pricing')}>
            Pricing
          </Link>
          <Link href="/about" className={navLinkClass('/about')}>
            About
          </Link>
        </nav>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-xs relative mx-2">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-[#64748b]" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search creators, tags..."
            className="w-full pl-10 pr-4 py-2 bg-[#121217] border border-[#2a2a36] rounded-full text-xs text-white placeholder-[#64748b] focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37] transition-all"
          />
        </form>

        {/* Right CTA / Auth Controls */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 relative">
              {/* Notification Bell */}
              <div ref={notificationRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2.5 rounded-full bg-[#14141a] border border-[#2a2a36] text-[#94a3b8] hover:text-[#f5d77f] hover:border-[#d4af37]/40 transition-colors relative"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-[#d4af37] rounded-full"></span>
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 bg-[#12121a] border border-[#d4af37]/40 rounded-2xl p-4 shadow-2xl z-50 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-[#20202e]">
                      <span className="text-xs font-bold text-white uppercase tracking-wider">
                        Activity & Notifications
                      </span>
                      <span className="text-[10px] text-[#f5d77f] font-semibold">
                        {notifications.length > 0 ? `${notifications.length} Recent` : 'All caught up'}
                      </span>
                    </div>

                    <div className="space-y-2.5 max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-[#717182] py-3 text-center">No recent notifications yet.</p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            href={n.type === 'chat' ? '/chat' : portalHref}
                            onClick={() => setShowNotifications(false)}
                            className="block p-2.5 rounded-xl bg-[#171722] hover:bg-[#1d1d2b] transition-colors"
                          >
                            <div className="flex justify-between items-center mb-0.5">
                              <span className="text-xs font-bold text-white">{n.title}</span>
                              <span className="text-[10px] text-[#717182]">{n.time}</span>
                            </div>
                            <p className="text-[11px] text-[#94a3b8]">{n.desc}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Button */}
              <Link
                href="/chat"
                className="p-2.5 rounded-full bg-[#14141a] border border-[#2a2a36] text-[#94a3b8] hover:text-[#f5d77f] hover:border-[#d4af37]/40 transition-colors relative"
                title="Direct Messages"
              >
                <MessageSquare className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#d4af37] rounded-full animate-pulse"></span>
              </Link>

              <Link
                href={portalHref}
                className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-colors ${
                  user.role === 'ADMIN'
                    ? 'bg-[#201515] border-red-500/40 text-red-300 hover:border-red-400'
                    : user.role === 'CREATOR'
                    ? 'bg-[#1b1b24] border-[#d4af37]/40 text-[#f5d77f] hover:bg-[#d4af37]/10'
                    : 'bg-[#16161d] border-[#2e2e3c] text-white hover:border-[#d4af37]'
                }`}
                title={portalLabel}
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-5 h-5 rounded-full object-cover border border-[#d4af37]/50" />
                ) : user.role === 'CREATOR' ? (
                  <Sparkles className="w-3.5 h-3.5 text-[#f5d77f]" />
                ) : user.role === 'ADMIN' ? (
                  <Shield className="w-3.5 h-3.5 text-red-400" />
                ) : (
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#d4af37]" />
                )}
                <span className="max-w-[110px] truncate">
                  {user.role === 'CREATOR' ? 'Creator Studio' : user.role === 'ADMIN' ? 'Admin Panel' : user.name || 'Dashboard'}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="p-2 text-xs text-[#94a3b8] hover:text-red-400 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="px-5 py-2 text-sm font-semibold rounded-full text-white bg-[#14141a] border border-[#2a2a36] hover:border-[#d4af37]/60 hover:text-[#f5d77f] transition-all"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-6 py-2 text-sm font-semibold rounded-full gold-button shadow-gold-sm"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile & Tablet Quick Controls + Hamburger */}
        <div className="flex lg:hidden items-center gap-2">
          {user && (
            <Link
              href="/chat"
              className="p-2 rounded-full bg-[#14141a] border border-[#2a2a36] text-[#94a3b8] hover:text-[#f5d77f] hover:border-[#d4af37]/40 transition-colors relative"
              title="Direct Messages"
              aria-label="Direct Messages"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#d4af37] rounded-full animate-pulse"></span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#94a3b8] hover:text-white"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0e0e13] border-b border-[#262633] px-4 pt-2 pb-6 space-y-3">
          <form onSubmit={handleSearch} className="mb-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search creators..."
              className="w-full px-4 py-2 bg-[#16161e] border border-[#2a2a38] rounded-lg text-sm text-white"
            />
          </form>
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm py-2 text-white font-medium hover:text-[#d4af37]"
          >
            Home
          </Link>
          <Link
            href="/explore"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm py-2 text-[#94a3b8] font-medium hover:text-[#d4af37]"
          >
            Explore
          </Link>
          <Link
            href="/creators"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm py-2 text-[#94a3b8] font-medium hover:text-[#d4af37]"
          >
            Creators
          </Link>
          <Link
            href="/pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm py-2 text-[#94a3b8] font-medium hover:text-[#d4af37]"
          >
            Pricing
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm py-2 text-[#94a3b8] font-medium hover:text-[#d4af37]"
          >
            About
          </Link>
          <Link
            href="/blog"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm py-2 text-[#94a3b8] font-medium hover:text-[#d4af37]"
          >
            Blog
          </Link>
          <Link
            href="/support"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm py-2 text-[#94a3b8] font-medium hover:text-[#d4af37]"
          >
            Support
          </Link>

          <div className="pt-4 border-t border-[#20202a] flex flex-col gap-2">
            {user ? (
              <>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#14141d] border border-[#262636] mb-1">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full object-cover border border-[#d4af37]/40 flex-shrink-0" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#d4af37]/20 border border-[#d4af37]/40 flex items-center justify-center text-xs font-bold text-[#f5d77f] flex-shrink-0">
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">{user.name}</div>
                    <div className="text-[11px] text-[#8c8c9e] truncate">@{user.username} • {user.role}</div>
                  </div>
                </div>
                <Link
                  href="/chat"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-center text-sm font-semibold rounded-lg bg-[#161622] border border-[#2a2a38] text-[#f5d77f]"
                >
                  Direct Messages
                </Link>
                <Link
                  href={portalHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-2 text-center text-sm font-semibold rounded-lg border ${
                    user.role === 'ADMIN'
                      ? 'bg-[#201515] border-red-500/40 text-red-400'
                      : user.role === 'CREATOR'
                      ? 'bg-[#1b1b24] border-[#d4af37]/40 text-[#f5d77f]'
                      : 'bg-[#1a1a24] border-[#2a2a38] text-white'
                  }`}
                >
                  {portalLabel}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 text-center text-sm font-semibold rounded-lg text-red-400 bg-[#251515]"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-center text-sm font-semibold rounded-lg border border-[#2e2e3c] text-white"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-center text-sm font-semibold rounded-lg gold-button"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
