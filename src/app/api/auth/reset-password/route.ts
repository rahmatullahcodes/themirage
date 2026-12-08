import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { consumePasswordResetToken, verifyPasswordResetToken } from '@/lib/contentStore';
import { resolvePublicAppOrigin, sendPasswordChangedEmail } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token') || '';
  const check = verifyPasswordResetToken(token);
  if (!check.valid) {
    return NextResponse.json(
      { success: false, valid: false, error: check.reason || 'Invalid or expired reset link' },
      { status: 400 }
    );
  }

  return NextResponse.json({
    success: true,
    valid: true,
    emailMasked: check.emailMasked,
  });
}

export async function POST(req: Request) {
  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON request body' }, { status: 400 });
    }

    const token = typeof body?.token === 'string' ? body.token.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!token) {
      return NextResponse.json({ success: false, error: 'Reset token is required.' }, { status: 400 });
    }
    if (password.length < 6 || password.trim().length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    const result = consumePasswordResetToken(token, passwordHash);

    if (!result.success || !result.user) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to reset password.' },
        { status: 400 }
      );
    }

    void sendPasswordChangedEmail({
      to: result.user.email,
      name: result.user.name,
      appOrigin: resolvePublicAppOrigin(req),
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: 'Your password has been updated. You can now sign in.',
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to reset password.' }, { status: 500 });
  }
}
