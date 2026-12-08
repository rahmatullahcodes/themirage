import net from 'net';
import tls from 'tls';
import crypto from 'crypto';
import { getPlatformSettings } from '@/lib/contentStore';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  active: boolean;
}

export interface SendMailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  configOverride?: Partial<SmtpConfig>;
}

export interface SendMailResult {
  sent: boolean;
  skipped?: boolean;
  messageId?: string;
  error?: string;
}

const SMTP_TIMEOUT_MS = 12000;

export function resolveSmtpConfig(override?: Partial<SmtpConfig>): SmtpConfig {
  const settings = getPlatformSettings();
  const disableEnvSmtp = process.env.MIRAGE_DISABLE_LIVE_SMTP === 'true';

  const host = (
    override?.host ||
    (!disableEnvSmtp ? process.env.SMTP_HOST : undefined) ||
    settings.smtpHost ||
    'smtp.hostinger.com'
  ).trim();
  const rawPort =
    override?.port ??
    (!disableEnvSmtp && process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : settings.smtpPort ?? 465);
  const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 465;

  const secure =
    override?.secure !== undefined
      ? Boolean(override.secure)
      : !disableEnvSmtp && process.env.SMTP_SECURE !== undefined
        ? process.env.SMTP_SECURE.trim().toLowerCase() === 'true'
        : settings.smtpSecure !== undefined
          ? Boolean(settings.smtpSecure)
          : port === 465;

  const user = (
    override?.user ||
    (!disableEnvSmtp ? process.env.SMTP_USER : undefined) ||
    settings.smtpUser ||
    'support@themirage.world'
  ).trim();
  const pass =
    override?.pass !== undefined
      ? override.pass
      : (!disableEnvSmtp ? process.env.SMTP_PASS : undefined) || settings.smtpPass || '';
  const from = (
    override?.from ||
    (!disableEnvSmtp ? process.env.SMTP_FROM : undefined) ||
    settings.smtpFrom ||
    `The Mirage World <${user}>`
  ).trim();

  return {
    host,
    port,
    secure,
    user,
    pass,
    from,
    active: Boolean(host && user && pass),
  };
}

export function resolvePublicAppOrigin(req?: Request): string {
  const envOrigin = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (envOrigin && /^https?:\/\//i.test(envOrigin)) {
    return envOrigin.replace(/\/+$/, '');
  }
  if (req) {
    const forwardedHost = req.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
    const host = forwardedHost || req.headers.get('host')?.split(',')[0]?.trim();
    const proto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || 'https';
    if (host) {
      return `${proto}://${host}`.replace(/\/+$/, '');
    }
    try {
      const u = new URL(req.url);
      if (u.origin) return u.origin.replace(/\/+$/, '');
    } catch {}
  }
  return 'https://themirage.world';
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function extractEmailAddress(headerOrEmail: string): string {
  const m = headerOrEmail.match(/<([^>]+)>/);
  const raw = (m ? m[1] : headerOrEmail).trim();
  return raw.replace(/[\r\n<>]/g, '');
}

function wrapBase64(str: string): string {
  const b64 = Buffer.from(str, 'utf8').toString('base64');
  return b64.match(/.{1,76}/g)?.join('\r\n') || b64;
}

function encodeSubjectHeader(subject: string): string {
  const clean = subject.replace(/[\r\n]+/g, ' ').trim();
  if (/^[\x20-\x7E]*$/.test(clean)) return clean;
  return `=?UTF-8?B?${Buffer.from(clean, 'utf8').toString('base64')}?=`;
}

function createSmtpLineReader(initialSocket: net.Socket | tls.TLSSocket) {
  let socket: net.Socket | tls.TLSSocket = initialSocket;
  let buffer = '';
  let closed = false;
  let pendingResolve: ((resp: { code: number; lines: string[] }) => void) | null = null;
  let pendingReject: ((err: Error) => void) | null = null;

  const onData = (chunk: Buffer) => {
    buffer += chunk.toString('utf8');
    while (buffer.includes('\r\n')) {
      const lines = buffer.split('\r\n');
      const completeLines = lines.slice(0, -1);
      // An SMTP reply is complete when a line starts with 3 digits followed by a space (not '-')
      const lastCompleteIdx = completeLines.findIndex((l) => /^\d{3}( |$)/.test(l));
      if (lastCompleteIdx === -1) break;

      const replyLines = completeLines.slice(0, lastCompleteIdx + 1);
      const consumedLength = replyLines.join('\r\n').length + 2;
      buffer = buffer.slice(consumedLength);

      const lastLine = replyLines[replyLines.length - 1] || '';
      const code = Number.parseInt(lastLine.slice(0, 3), 10) || 0;
      if (pendingResolve) {
        const res = pendingResolve;
        pendingResolve = null;
        pendingReject = null;
        res({ code, lines: replyLines });
      }
      break;
    }
  };

  const onError = (err: Error) => {
    closed = true;
    if (pendingReject) {
      const rej = pendingReject;
      pendingResolve = null;
      pendingReject = null;
      rej(err);
    }
  };

  const onClose = () => {
    closed = true;
    if (pendingReject) {
      const rej = pendingReject;
      pendingResolve = null;
      pendingReject = null;
      rej(new Error('SMTP connection closed unexpectedly'));
    }
  };

  const attach = (sock: net.Socket | tls.TLSSocket) => {
    socket.removeListener('data', onData);
    socket.removeListener('error', onError);
    socket.removeListener('close', onClose);
    socket = sock;
    buffer = '';
    sock.setTimeout(SMTP_TIMEOUT_MS, () => {
      sock.destroy(new Error(`SMTP operation timed out after ${SMTP_TIMEOUT_MS}ms`));
    });
    sock.on('data', onData);
    sock.on('error', onError);
    sock.on('close', onClose);
  };

  attach(initialSocket);

  const readReply = (): Promise<{ code: number; lines: string[] }> => {
    if (closed) return Promise.reject(new Error('SMTP socket is closed'));
    return new Promise((resolve, reject) => {
      pendingResolve = resolve;
      pendingReject = reject;
    });
  };

  const sendCommand = async (cmd: string, expectedCodes: number[]) => {
    const replyPromise = readReply();
    await new Promise<void>((resolve, reject) => {
      socket.write(`${cmd}\r\n`, 'utf8', (err) => (err ? reject(err) : resolve()));
    });
    const reply = await replyPromise;
    if (!expectedCodes.includes(reply.code)) {
      throw new Error(`SMTP error (${reply.code}): ${reply.lines.join(' ')}`);
    }
    return reply;
  };

  return {
    getSocket: () => socket,
    attach,
    readReply,
    sendCommand,
    destroy: () => {
      try {
        socket.destroy();
      } catch {}
    },
  };
}

async function openAuthenticatedSmtpSession(cfg: SmtpConfig) {
  const isLocalhost = cfg.host === '127.0.0.1' || cfg.host === 'localhost';
  const rawSocket: net.Socket | tls.TLSSocket = cfg.secure
    ? tls.connect({
        host: cfg.host,
        port: cfg.port,
        servername: cfg.host,
        rejectUnauthorized: !isLocalhost,
      })
    : net.connect({
        host: cfg.host,
        port: cfg.port,
      });

  const reader = createSmtpLineReader(rawSocket);

  try {
    await new Promise<void>((resolve, reject) => {
      const eventName = cfg.secure ? 'secureConnect' : 'connect';
      const onErr = (err: Error) => reject(err);
      rawSocket.once(eventName, () => {
        rawSocket.removeListener('error', onErr);
        resolve();
      });
      rawSocket.once('error', onErr);
    });

    const greeting = await reader.readReply();
    if (greeting.code !== 220) {
      throw new Error(`SMTP server rejected connection (${greeting.code}): ${greeting.lines.join(' ')}`);
    }

    const ehloDomain = 'themirage.world';
    let ehloReply = await reader.sendCommand(`EHLO ${ehloDomain}`, [250]);
    const capabilities = ehloReply.lines.join('\n').toUpperCase();

    if (!cfg.secure && !isLocalhost && capabilities.includes('STARTTLS')) {
      await reader.sendCommand('STARTTLS', [220]);
      const upgraded = tls.connect({
        socket: reader.getSocket(),
        servername: cfg.host,
        rejectUnauthorized: true,
      });
      reader.attach(upgraded);
      await new Promise<void>((resolve, reject) => {
        upgraded.once('secureConnect', resolve);
        upgraded.once('error', reject);
      });
      ehloReply = await reader.sendCommand(`EHLO ${ehloDomain}`, [250]);
    }

    const authCaps = ehloReply.lines.join('\n').toUpperCase();
    if (cfg.user && cfg.pass) {
      if (authCaps.includes('AUTH') && authCaps.includes('PLAIN') && !authCaps.includes('LOGIN')) {
        const token = Buffer.from(`\0${cfg.user}\0${cfg.pass}`, 'utf8').toString('base64');
        await reader.sendCommand(`AUTH PLAIN ${token}`, [235]);
      } else {
        await reader.sendCommand('AUTH LOGIN', [334]);
        await reader.sendCommand(Buffer.from(cfg.user, 'utf8').toString('base64'), [334]);
        await reader.sendCommand(Buffer.from(cfg.pass, 'utf8').toString('base64'), [235]);
      }
    }

    return reader;
  } catch (err) {
    reader.destroy();
    throw err;
  }
}

export async function verifySmtpConnection(
  override?: Partial<SmtpConfig>
): Promise<{ reachable: boolean; message: string; host: string; port: number; secure: boolean }> {
  const cfg = resolveSmtpConfig(override);
  if (!cfg.user || !cfg.pass) {
    return {
      reachable: false,
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      message: 'SMTP Password is missing. Set SMTP_PASS in .env or Admin Settings.',
    };
  }

  let reader: ReturnType<typeof createSmtpLineReader> | null = null;
  try {
    reader = await openAuthenticatedSmtpSession(cfg);
    await reader.sendCommand('QUIT', [221]).catch(() => {});
    return {
      reachable: true,
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      message: `Authenticated cleanly with ${cfg.host}:${cfg.port} as ${cfg.user}.`,
    };
  } catch (error: any) {
    return {
      reachable: false,
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      message: error?.message || `Failed to connect to ${cfg.host}:${cfg.port}`,
    };
  } finally {
    reader?.destroy();
  }
}

export async function sendMail(options: SendMailOptions): Promise<SendMailResult> {
  const cfg = resolveSmtpConfig(options.configOverride);
  if (!cfg.active) {
    console.info(`[Mailer] SMTP_PASS not set — skipped outgoing email "${options.subject}" to ${options.to}`);
    return { sent: false, skipped: true };
  }

  const envelopeFrom = extractEmailAddress(cfg.from) || extractEmailAddress(cfg.user);
  const envelopeTo = extractEmailAddress(options.to);
  if (!envelopeTo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(envelopeTo)) {
    return { sent: false, error: 'Invalid recipient email address' };
  }

  const domain = envelopeFrom.split('@')[1] || 'themirage.world';
  const messageId = `<${crypto.randomBytes(12).toString('hex')}.${Date.now()}@${domain}>`;
  const boundary = `----=_MirageBoundary_${crypto.randomBytes(10).toString('hex')}`;

  const mimeHeaders = [
    `Date: ${new Date().toUTCString()}`,
    `From: ${cfg.from.replace(/[\r\n]+/g, ' ')}`,
    `To: ${envelopeTo}`,
    ...(options.replyTo ? [`Reply-To: ${extractEmailAddress(options.replyTo)}`] : []),
    `Subject: ${encodeSubjectHeader(options.subject)}`,
    `Message-ID: ${messageId}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ];

  const mimeBody = [
    ...mimeHeaders,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(options.text),
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(options.html),
    '',
    `--${boundary}--`,
    '.',
  ].join('\r\n');

  let reader: ReturnType<typeof createSmtpLineReader> | null = null;
  try {
    reader = await openAuthenticatedSmtpSession(cfg);
    await reader.sendCommand(`MAIL FROM:<${envelopeFrom}>`, [250]);
    await reader.sendCommand(`RCPT TO:<${envelopeTo}>`, [250, 251]);
    await reader.sendCommand('DATA', [354]);
    await reader.sendCommand(mimeBody, [250]);
    await reader.sendCommand('QUIT', [221]).catch(() => {});
    return { sent: true, messageId };
  } catch (error: any) {
    console.error(`[Mailer] Failed sending "${options.subject}" to ${envelopeTo}:`, error?.message || error);
    return { sent: false, error: error?.message || 'SMTP send failed' };
  } finally {
    reader?.destroy();
  }
}

function renderMirageEmailShell(params: {
  preheader: string;
  badge: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(params.heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#08080a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e5e7eb;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(params.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#08080a;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#101016;border:1px solid #262634;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px 20px;border-bottom:1px solid #1f1f2c;text-align:center;background:linear-gradient(135deg,#13131b 0%,#1a160c 100%);">
              <div style="display:inline-block;padding:5px 14px;border-radius:999px;background-color:#1e1a12;border:1px solid rgba(212,175,55,0.45);color:#f5d77f;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:12px;">
                ${escapeHtml(params.badge)}
              </div>
              <h1 style="margin:0;font-size:24px;line-height:1.3;font-weight:700;color:#ffffff;font-family:Georgia,'Times New Roman',serif;">
                The Mirage <span style="color:#f5d77f;">World</span>
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h2 style="margin:0 0 16px;font-size:20px;line-height:1.35;color:#ffffff;">
                ${escapeHtml(params.heading)}
              </h2>
              <div style="font-size:14px;line-height:1.7;color:#cbd5e1;">
                ${params.bodyHtml}
              </div>
              ${
                params.ctaLabel && params.ctaUrl
                  ? `<div style="margin:28px 0 20px;text-align:center;">
                      <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;padding:14px 28px;border-radius:999px;background:linear-gradient(135deg,#f5d77f 0%,#d4af37 100%);color:#08080a;font-size:14px;font-weight:700;text-decoration:none;letter-spacing:0.3px;">
                        ${escapeHtml(params.ctaLabel)}
                      </a>
                    </div>
                    <p style="margin:12px 0 0;font-size:12px;line-height:1.6;color:#94a3b8;word-break:break-all;">
                      If the button does not work, copy and paste this link:<br />
                      <a href="${escapeHtml(params.ctaUrl)}" style="color:#f5d77f;">${escapeHtml(params.ctaUrl)}</a>
                    </p>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background-color:#0b0b10;border-top:1px solid #1e1e2a;font-size:12px;line-height:1.6;color:#8c8c9e;text-align:center;">
              ${escapeHtml(params.footerNote || 'Sent securely from The Mirage World via support@themirage.world')}
              <br />
              <span>18+ Adults Only Creator Platform &bull; <a href="https://themirage.world/support" style="color:#f5d77f;text-decoration:none;">Help &amp; Support</a></span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendWelcomeEmail(params: {
  to: string;
  name: string;
  username: string;
  role: 'CREATOR' | 'SUBSCRIBER' | 'ADMIN';
  appOrigin?: string;
}): Promise<SendMailResult> {
  const origin = (params.appOrigin || 'https://themirage.world').replace(/\/+$/, '');
  const isCreator = params.role === 'CREATOR';
  const profileUrl = `${origin}/creator/${encodeURIComponent(params.username)}`;
  const dashboardUrl = isCreator ? `${origin}/creator-studio` : `${origin}/explore`;

  const subject = isCreator
    ? `Welcome to The Mirage Creator Studio, ${params.name}!`
    : `Welcome to The Mirage World, ${params.name}!`;

  const bodyHtml = isCreator
    ? `<p>Hi <strong>${escapeHtml(params.name)}</strong>,</p>
       <p>Your verified Creator account (<code>@${escapeHtml(params.username)}</code>) is live on <strong>The Mirage World</strong>. Keep up to <strong>85%</strong> of subscriptions, pay-per-view drops, and custom video requests.</p>
       <p><strong>Your Shareable Public Profile Link:</strong><br/>
       <a href="${escapeHtml(profileUrl)}" style="color:#f5d77f;">${escapeHtml(profileUrl)}</a></p>
       <p>Next steps inside Creator Studio: upload your profile photo &amp; cover banner, publish up to 3 public preview photos and 2 preview videos, and share your link on Instagram, WhatsApp, or X.</p>`
    : `<p>Hi <strong>${escapeHtml(params.name)}</strong>,</p>
       <p>Welcome to <strong>The Mirage World</strong>! Your account (<code>@${escapeHtml(params.username)}</code>) is ready.</p>
       <p>You can now subscribe to your favorite creators, unlock pay-per-view drops into your private Vault, and chat directly 1-on-1 with custom content requests.</p>`;

  const text = isCreator
    ? `Hi ${params.name},\n\nWelcome to The Mirage Creator Studio (@${params.username})!\nYour public profile link: ${profileUrl}\nOpen Creator Studio: ${dashboardUrl}\n\n- The Mirage World Team (support@themirage.world)`
    : `Hi ${params.name},\n\nWelcome to The Mirage World (@${params.username})!\nExplore creators and private feeds here: ${dashboardUrl}\n\n- The Mirage World Team (support@themirage.world)`;

  return sendMail({
    to: params.to,
    subject,
    text,
    html: renderMirageEmailShell({
      preheader: isCreator ? 'Your Creator Studio account is active' : 'Welcome to The Mirage World',
      badge: isCreator ? 'Creator Onboarding' : 'Welcome Aboard',
      heading: isCreator ? 'Your Creator Studio Is Live' : 'Welcome to The Mirage World',
      bodyHtml,
      ctaLabel: isCreator ? 'Open Creator Studio' : 'Explore Creators',
      ctaUrl: dashboardUrl,
    }),
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
  expiresMinutes?: number;
}): Promise<SendMailResult> {
  const ttl = params.expiresMinutes || 30;
  const subject = 'Reset Your Password — The Mirage World';
  const text = [
    `Hi ${params.name},`,
    '',
    'We received a request to reset your password for your Mirage World account.',
    `Open the link below within ${ttl} minutes to set a new password:`,
    params.resetUrl,
    '',
    'If you did not request a password reset, you can safely ignore this email.',
    '',
    '- The Mirage World Security (support@themirage.world)',
  ].join('\n');

  const html = renderMirageEmailShell({
    preheader: 'Password reset instructions for The Mirage World',
    badge: 'Account Security',
    heading: 'Reset Your Password',
    bodyHtml: `<p>Hi <strong>${escapeHtml(params.name)}</strong>,</p>
      <p>We received a request to reset the password on your <strong>The Mirage World</strong> account.</p>
      <p>Click the button below to choose a new password. For your security, this link expires automatically in <strong>${ttl} minutes</strong> and can only be used once.</p>
      <p style="color:#94a3b8;font-size:13px;">If you did not request a password reset, no changes were made and you can safely ignore this message.</p>`,
    ctaLabel: 'Reset Password Now',
    ctaUrl: params.resetUrl,
  });

  return sendMail({ to: params.to, subject, text, html });
}

export async function sendPasswordChangedEmail(params: {
  to: string;
  name: string;
  appOrigin?: string;
}): Promise<SendMailResult> {
  const origin = (params.appOrigin || 'https://themirage.world').replace(/\/+$/, '');
  const loginUrl = `${origin}/login`;
  const subject = 'Your Mirage World Password Was Updated';
  const text = `Hi ${params.name},\n\nYour password on The Mirage World was successfully changed. If you did not perform this change, contact support@themirage.world immediately.\n\nSign in: ${loginUrl}`;
  const html = renderMirageEmailShell({
    preheader: 'Password updated confirmation',
    badge: 'Security Notice',
    heading: 'Password Successfully Changed',
    bodyHtml: `<p>Hi <strong>${escapeHtml(params.name)}</strong>,</p>
      <p>Your account password on <strong>The Mirage World</strong> has been reset successfully.</p>
      <p>If you did not authorize this change, please contact our support team immediately at <a href="mailto:support@themirage.world" style="color:#f5d77f;">support@themirage.world</a>.</p>`,
    ctaLabel: 'Sign In to Account',
    ctaUrl: loginUrl,
  });

  return sendMail({ to: params.to, subject, text, html });
}

export async function sendSupportTicketEmails(ticket: {
  id: string;
  name: string;
  email: string;
  topic: string;
  subject: string;
  message: string;
}): Promise<void> {
  const cfg = resolveSmtpConfig();
  const supportInbox = cfg.user || 'support@themirage.world';

  // 1. Auto-confirmation to user
  await sendMail({
    to: ticket.email,
    subject: `[${ticket.id}] Support Ticket Received: ${ticket.subject}`,
    replyTo: supportInbox,
    text: `Hi ${ticket.name},\n\nWe received your support request (${ticket.id}) under "${ticket.topic}". Our team typically responds within 24 hours.\n\nSubject: ${ticket.subject}\nMessage:\n${ticket.message}\n\n- The Mirage Support`,
    html: renderMirageEmailShell({
      preheader: `Support ticket ${ticket.id} received`,
      badge: `Ticket ${ticket.id}`,
      heading: 'We Received Your Support Request',
      bodyHtml: `<p>Hi <strong>${escapeHtml(ticket.name)}</strong>,</p>
        <p>Thank you for contacting The Mirage Support Desk. Your inquiry has been logged under ticket <strong>${escapeHtml(ticket.id)}</strong> and our team will reply within 24 hours.</p>
        <div style="margin-top:16px;padding:14px;border-radius:12px;background-color:#161622;border:1px solid #262634;">
          <p style="margin:0 0 6px;font-size:12px;color:#f5d77f;"><strong>Topic:</strong> ${escapeHtml(ticket.topic)}</p>
          <p style="margin:0 0 6px;font-size:12px;color:#ffffff;"><strong>Subject:</strong> ${escapeHtml(ticket.subject)}</p>
          <p style="margin:0;font-size:12px;color:#cbd5e1;white-space:pre-wrap;">${escapeHtml(ticket.message)}</p>
        </div>`,
    }),
  }).catch(() => {});

  // 2. Notification to support@themirage.world
  await sendMail({
    to: supportInbox,
    subject: `[New Ticket ${ticket.id}] ${ticket.topic}: ${ticket.subject}`,
    replyTo: ticket.email,
    text: `New Support Ticket ${ticket.id}\nFrom: ${ticket.name} <${ticket.email}>\nTopic: ${ticket.topic}\nSubject: ${ticket.subject}\n\n${ticket.message}`,
    html: renderMirageEmailShell({
      preheader: `New support ticket from ${ticket.name}`,
      badge: 'New Support Ticket',
      heading: `Ticket ${ticket.id} — ${ticket.topic}`,
      bodyHtml: `<p><strong>From:</strong> ${escapeHtml(ticket.name)} (&lt;${escapeHtml(ticket.email)}&gt;)</p>
        <p><strong>Topic:</strong> ${escapeHtml(ticket.topic)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(ticket.subject)}</p>
        <div style="margin-top:12px;padding:14px;border-radius:12px;background-color:#161622;border:1px solid #262634;color:#ffffff;white-space:pre-wrap;">${escapeHtml(ticket.message)}</div>`,
    }),
  }).catch(() => {});
}

export async function sendSmtpTestEmail(
  recipient: string,
  override?: Partial<SmtpConfig>
): Promise<{ reachable: boolean; message: string; host: string; port: number; secure: boolean }> {
  const cfg = resolveSmtpConfig(override);
  if (!cfg.user || !cfg.pass) {
    return {
      reachable: false,
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      message: 'SMTP password is required. Add SMTP_PASS in .env or enter password in Admin Settings.',
    };
  }

  const target = recipient?.trim() || cfg.user;
  const res = await sendMail({
    to: target,
    subject: 'SMTP Verification — The Mirage World (Hostinger Mail)',
    text: `Success! Your Hostinger SMTP configuration (${cfg.host}:${cfg.port}, user ${cfg.user}) is working properly for registration, password reset, and support emails.`,
    html: renderMirageEmailShell({
      preheader: 'Hostinger SMTP configuration verified',
      badge: 'SMTP Test Passed',
      heading: 'Hostinger Email Integration Active',
      bodyHtml: `<p>Your SMTP mail server <strong>${escapeHtml(cfg.host)}:${cfg.port}</strong> (<code>${escapeHtml(cfg.user)}</code>) is connected and sending transactional emails cleanly.</p>
        <p>Active automated emails: Welcome Registration, Forgot Password Links, Security Password Notices, and Support Help Desk Tickets.</p>`,
    }),
    configOverride: override,
  });

  if (res.sent) {
    return {
      reachable: true,
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      message: `Test email sent cleanly to ${target} via ${cfg.host}:${cfg.port}!`,
    };
  }

  return {
    reachable: false,
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    message: res.error || `Failed to send test email via ${cfg.host}:${cfg.port}`,
  };
}
