'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Lock, ArrowRight, CheckCircle2, AlertTriangle, ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') || '';

  const [checkingToken, setCheckingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState('');
  const [emailMasked, setEmailMasked] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!token) {
        setTokenValid(false);
        setTokenError('No password reset token was found in this link.');
        setCheckingToken(false);
        return;
      }
      try {
        const res = await fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`, {
          cache: 'no-store',
        });
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (res.ok && data?.valid) {
          setTokenValid(true);
          setEmailMasked(data.emailMasked || '');
        } else {
          setTokenValid(false);
          setTokenError(data?.error || 'This password reset link is invalid or has expired.');
        }
      } catch {
        if (!active) return;
        setTokenValid(false);
        setTokenError('Unable to verify password reset link. Please try again.');
      } finally {
        if (active) setCheckingToken(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (password.trim().length < 6) {
      setSubmitError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setSubmitError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setSubmitError(data?.error || 'Could not reset password. Please request a fresh link.');
        return;
      }
      setCompleted(true);
    } catch {
      setSubmitError('Network error while resetting password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08080a] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#101016] border border-[#262634] rounded-3xl p-5 sm:p-8 shadow-2xl relative text-center">
        <Link href="/" className="inline-block mb-3 group">
          <img
            src="/assets/the_mirage_logo.png"
            alt="The Mirage"
            className="h-14 w-auto mx-auto object-contain transition-transform group-hover:scale-105"
          />
        </Link>

        <h2 className="text-2xl font-serif font-bold text-white tracking-wide">
          Set New Password
        </h2>
        <p className="text-xs text-[#848496] mt-1 mb-6">
          {emailMasked
            ? `Updating password for ${emailMasked}`
            : 'Create a strong new password for your Mirage World account.'}
        </p>

        {checkingToken ? (
          <div className="py-10 flex flex-col items-center gap-3 text-xs text-[#9da3af]">
            <Loader2 className="w-6 h-6 text-[#d4af37] animate-spin" />
            <span>Verifying your secure reset link...</span>
          </div>
        ) : completed ? (
          <div className="py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-green-950/60 border border-green-500/40 text-green-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white">Password Updated</h4>
            <p className="text-xs text-[#9da3af]">
              Your password has been changed cleanly. You can now sign in with your new credentials.
            </p>
            <Link
              href="/login"
              className="w-full py-3 rounded-xl gold-button text-xs font-bold shadow-gold-sm inline-flex items-center justify-center gap-2 mt-2"
            >
              Sign In Now
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : !tokenValid ? (
          <div className="py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-950/50 border border-red-500/40 text-red-400 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white">Reset Link Expired or Invalid</h4>
            <p className="text-xs text-[#9da3af]">{tokenError}</p>
            <div className="flex flex-col gap-2 pt-2">
              <Link
                href="/forgot-password"
                className="w-full py-3 rounded-xl gold-button text-xs font-bold shadow-gold-sm inline-flex items-center justify-center gap-2"
              >
                Request New Reset Link
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/login" className="text-xs text-[#848496] hover:text-white inline-flex items-center justify-center gap-1 pt-2">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            {submitError && (
              <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-300">
                {submitError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#a0a0b2] mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#606072] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-10 py-2.5 bg-[#161620] border border-[#2b2b3a] rounded-xl text-sm text-white focus:outline-none focus:border-[#d4af37]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7c7c90] hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#a0a0b2] mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#606072] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#161620] border border-[#2b2b3a] rounded-xl text-sm text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl gold-button text-xs font-bold shadow-gold-sm flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
            >
              {submitting ? 'Updating Password...' : 'Update Password'}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center pt-3">
              <Link href="/login" className="text-xs text-[#848496] hover:text-white inline-flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#08080a] flex items-center justify-center text-[#d4af37]">Loading...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
