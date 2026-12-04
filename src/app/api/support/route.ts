import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const ALLOWED_TOPICS = new Set([
  'Billing & Subscriptions',
  'Crypto & PayRam Payments',
  'Creator Account & Payouts',
  'Technical / Bug Report',
  'Content Safety / DMCA',
  'General Inquiry',
]);

export async function POST(req: NextRequest) {
  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, message: 'Invalid JSON request body' }, { status: 400 });
    }

    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const topic = typeof body?.topic === 'string' && ALLOWED_TOPICS.has(body.topic) ? body.topic : 'General Inquiry';
    const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!name || name.length < 2) {
      return NextResponse.json({ success: false, message: 'Please enter your name (at least 2 characters).' }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, message: 'Please provide a valid email address.' }, { status: 400 });
    }
    if (!subject || subject.length < 3) {
      return NextResponse.json({ success: false, message: 'Please provide a brief subject line.' }, { status: 400 });
    }
    if (!message || message.length < 10) {
      return NextResponse.json({ success: false, message: 'Please describe your question or issue (at least 10 characters).' }, { status: 400 });
    }

    const ticketId = `SUP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const ticket = {
      id: ticketId,
      name,
      email,
      topic,
      subject,
      message,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };

    if (process.env.MIRAGE_DISABLE_DISK_PERSIST !== 'true') {
      try {
        const dataDir = path.join(process.cwd(), 'data');
        if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
        const filePath = path.join(dataDir, 'support-tickets.json');
        let list: any[] = [];
        if (fs.existsSync(filePath)) {
          try {
            const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            if (Array.isArray(parsed)) list = parsed;
          } catch {}
        }
        list.unshift(ticket);
        fs.writeFileSync(filePath, JSON.stringify(list.slice(0, 500), null, 2), 'utf8');
      } catch {}
    }

    return NextResponse.json({
      success: true,
      ticketId,
      message: 'Support ticket received. Our team typically responds within 24 hours.',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to submit support ticket' },
      { status: 500 }
    );
  }
}
