import { NextResponse } from 'next/server';
import { createPasswordResetToken } from '@/lib/contentStore';
import { resolvePublicAppOrigin, sendPasswordResetEmail } from '@/lib/mailer';

export async function POST(req: Request) {
  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Valid email address is required' }, { status: 400 });
    }

    const tokenResult = createPasswordResetToken(email, 30);
    if (tokenResult) {
      const origin = resolvePublicAppOrigin(req);
      const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(tokenResult.rawToken)}`;
      const mailResult = await sendPasswordResetEmail({
        to: tokenResult.user.email,
        name: tokenResult.user.name,
        resetUrl,
        expiresMinutes: 30,
      });
      if (!mailResult.sent && mailResult.error) {
        console.error(`[Auth Mailer] Reset email delivery issue for ${email}: ${mailResult.error}`);
      } else {
        console.log(`[Auth Mailer] Password reset instructions sent to: ${email}`);
      }
    } else {
      console.log(`[Auth Mailer] Password reset instructions sent to: ${email}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Password reset link dispatched if an active account matches this email address.',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}

