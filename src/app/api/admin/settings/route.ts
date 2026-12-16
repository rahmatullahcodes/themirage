import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import {
  getSanitizedPlatformSettings,
  updatePlatformSettings,
  PaymentGatewayMode,
} from '@/lib/contentStore';
import { resolvePayramConfig, testPayramServerConnection } from '@/lib/payram';
import { resolveSmtpConfig, sendSmtpTestEmail } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

function buildPayramSummary(cfg: ReturnType<typeof resolvePayramConfig>, appBaseUrl: string) {
  return {
    active: cfg.active,
    mode: cfg.mode,
    baseUrl: cfg.baseUrl,
    webhookUrl: `${appBaseUrl}/api/webhooks/payram`,
    hasApiKey: Boolean(cfg.apiKey),
    hasWebhookSecret: Boolean(cfg.webhookSecret),
  };
}

function buildSmtpSummary(cfg: ReturnType<typeof resolveSmtpConfig>) {
  return {
    active: cfg.active,
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    user: cfg.user,
    from: cfg.from,
    hasPassword: Boolean(cfg.pass),
  };
}

export async function GET(req: NextRequest) {
  try {
    const auth = requireSession(req, ['ADMIN']);
    if (!auth.ok) return auth.response;

    const settings = getSanitizedPlatformSettings();
    const cfg = resolvePayramConfig();
    const smtpCfg = resolveSmtpConfig();
    const appBaseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://themirage.world').replace(/\/+$/, '');
    const searchParams = req.nextUrl?.searchParams || new URL(req.url, 'http://localhost:3000').searchParams;

    if (searchParams.get('testPayram') === 'true') {
      const connectionTest = await testPayramServerConnection(cfg.baseUrl, cfg.apiKey);
      return NextResponse.json({
        success: true,
        settings,
        payram: buildPayramSummary(cfg, appBaseUrl),
        email: buildSmtpSummary(smtpCfg),
        connectionTest,
      });
    }

    return NextResponse.json({
      success: true,
      settings,
      payram: buildPayramSummary(cfg, appBaseUrl),
      email: buildSmtpSummary(smtpCfg),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to load settings' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = requireSession(req, ['ADMIN']);
    if (!auth.ok) return auth.response;

    const body = await req.json().catch(() => ({}));
    const appBaseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://themirage.world').replace(/\/+$/, '');

    if (body?.action === 'testSmtp') {
      const smtpCfg = resolveSmtpConfig();
      const recipient =
        typeof body?.testRecipient === 'string' && body.testRecipient.trim()
          ? body.testRecipient.trim()
          : smtpCfg.user || 'support@themirage.world';
      const smtpTest = await sendSmtpTestEmail(recipient, {
        host: typeof body?.smtpHost === 'string' && body.smtpHost.trim() ? body.smtpHost.trim() : undefined,
        port: body?.smtpPort !== undefined ? Number(body.smtpPort) : undefined,
        secure: body?.smtpSecure !== undefined ? Boolean(body.smtpSecure) : undefined,
        user: typeof body?.smtpUser === 'string' && body.smtpUser.trim() ? body.smtpUser.trim() : undefined,
        pass: typeof body?.smtpPass === 'string' && body.smtpPass.length > 0 ? body.smtpPass : undefined,
        from: typeof body?.smtpFrom === 'string' && body.smtpFrom.trim() ? body.smtpFrom.trim() : undefined,
      });

      return NextResponse.json({
        success: true,
        email: buildSmtpSummary(smtpCfg),
        smtpTest,
      });
    }

    const cfg = resolvePayramConfig();
    const baseUrl = typeof body?.payramBaseUrl === 'string' && body.payramBaseUrl.trim()
      ? body.payramBaseUrl
      : cfg.baseUrl;
    const apiKey = typeof body?.payramApiKey === 'string' && body.payramApiKey.trim()
      ? body.payramApiKey
      : cfg.apiKey;

    const connectionTest = await testPayramServerConnection(baseUrl, apiKey);

    return NextResponse.json({
      success: true,
      payram: buildPayramSummary(cfg, appBaseUrl),
      connectionTest,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to test server settings' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = requireSession(req, ['ADMIN']);
    if (!auth.ok) return auth.response;

    const body = await req.json();
    const {
      creatorCommissionPercent,
      activeMembersDisplayCount,
      paymentGatewayMode,
      payramBaseUrl,
      payramApiKey,
      payramWebhookSecret,
      smtpHost,
      smtpPort,
      smtpSecure,
      smtpUser,
      smtpPass,
      smtpFrom,
    } = body || {};

    let validatedCommission: number | undefined;
    if (creatorCommissionPercent !== undefined) {
      const val = Number(creatorCommissionPercent);
      if (!Number.isFinite(val) || val < 50 || val > 95) {
        return NextResponse.json(
          { success: false, message: 'creatorCommissionPercent must be between 50 and 95' },
          { status: 400 }
        );
      }
      validatedCommission = val;
    }

    let validatedMembersDisplay: number | undefined;
    if (activeMembersDisplayCount !== undefined) {
      const val = Number(activeMembersDisplayCount);
      if (!Number.isFinite(val) || val < 0 || val > 100_000_000) {
        return NextResponse.json(
          { success: false, message: 'activeMembersDisplayCount must be between 0 and 100,000,000' },
          { status: 400 }
        );
      }
      validatedMembersDisplay = Math.round(val);
    }

    if (
      paymentGatewayMode !== undefined &&
      paymentGatewayMode !== 'AUTO' &&
      paymentGatewayMode !== 'PAYRAM' &&
      paymentGatewayMode !== 'SANDBOX'
    ) {
      return NextResponse.json(
        { success: false, message: 'paymentGatewayMode must be AUTO, PAYRAM, or SANDBOX' },
        { status: 400 }
      );
    }

    updatePlatformSettings({
      creatorCommissionPercent: validatedCommission,
      activeMembersDisplayCount: validatedMembersDisplay,
      paymentGatewayMode: paymentGatewayMode as PaymentGatewayMode | undefined,
      payramBaseUrl,
      payramApiKey,
      payramWebhookSecret,
      smtpHost,
      smtpPort,
      smtpSecure,
      smtpUser,
      smtpPass,
      smtpFrom,
    });

    const settings = getSanitizedPlatformSettings();
    const cfg = resolvePayramConfig();
    const smtpCfg = resolveSmtpConfig();
    const appBaseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://themirage.world').replace(/\/+$/, '');

    return NextResponse.json({
      success: true,
      settings,
      payram: buildPayramSummary(cfg, appBaseUrl),
      email: buildSmtpSummary(smtpCfg),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to update settings' },
      { status: 500 }
    );
  }
}
