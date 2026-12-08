import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { requireSession } from '@/lib/auth';
import { sendSupportTicketEmails } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

export type SupportTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface SupportTicket {
  id: string;
  name: string;
  email: string;
  topic: string;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  createdAt: string;
  updatedAt?: string;
}

const ALLOWED_TOPICS = new Set([
  'Billing & Subscriptions',
  'Crypto & PayRam Payments',
  'Creator Account & Payouts',
  'Technical / Bug Report',
  'Content Safety / DMCA',
  'General Inquiry',
]);

const ALLOWED_STATUSES = new Set<SupportTicketStatus>(['OPEN', 'IN_PROGRESS', 'RESOLVED']);

function getTicketsFilePath(): string {
  return path.join(process.cwd(), 'data', 'support-tickets.json');
}

function loadTickets(): SupportTicket[] {
  const g = globalThis as typeof globalThis & { __mirageSupportTickets?: SupportTicket[] };
  if (Array.isArray(g.__mirageSupportTickets)) {
    return g.__mirageSupportTickets;
  }

  let initial: SupportTicket[] = [];
  if (process.env.MIRAGE_DISABLE_DISK_PERSIST !== 'true') {
    const filePath = getTicketsFilePath();
    if (fs.existsSync(filePath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (Array.isArray(parsed)) {
          initial = parsed;
        }
      } catch {}
    }
  }
  g.__mirageSupportTickets = initial;
  return g.__mirageSupportTickets;
}

function saveTickets(tickets: SupportTicket[]): SupportTicket[] {
  const trimmed = tickets.slice(0, 500);
  const g = globalThis as typeof globalThis & { __mirageSupportTickets?: SupportTicket[] };
  g.__mirageSupportTickets = trimmed;

  if (process.env.MIRAGE_DISABLE_DISK_PERSIST !== 'true') {
    try {
      const dataDir = path.join(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(getTicketsFilePath(), JSON.stringify(trimmed, null, 2), 'utf8');
    } catch {}
  }

  return trimmed;
}

export async function GET(req: NextRequest) {
  const auth = requireSession(req, ['ADMIN']);
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    success: true,
    tickets: loadTickets(),
  });
}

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
    const ticket: SupportTicket = {
      id: ticketId,
      name,
      email,
      topic,
      subject,
      message,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };

    const tickets = [...loadTickets()];
    tickets.unshift(ticket);
    saveTickets(tickets);

    // Send confirmation receipt to sender & alert support@themirage.world
    void sendSupportTicketEmails(ticket).catch(() => {});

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

export async function PATCH(req: NextRequest) {
  const auth = requireSession(req, ['ADMIN']);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const ticketId = typeof body?.ticketId === 'string' ? body.ticketId.trim() : '';
    const status = body?.status as SupportTicketStatus;

    if (!ticketId || !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ success: false, message: 'Valid ticketId and status are required' }, { status: 400 });
    }

    const tickets = [...loadTickets()];
    const idx = tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) {
      return NextResponse.json({ success: false, message: 'Support ticket not found' }, { status: 404 });
    }

    tickets[idx] = {
      ...tickets[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    saveTickets(tickets);

    return NextResponse.json({
      success: true,
      ticket: tickets[idx],
      message: `Ticket ${ticketId} marked as ${status}`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to update support ticket' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = requireSession(req, ['ADMIN']);
  if (!auth.ok) return auth.response;

  const ticketId = req.nextUrl.searchParams.get('ticketId')?.trim();
  if (!ticketId) {
    return NextResponse.json({ success: false, message: 'ticketId query param is required' }, { status: 400 });
  }

  const tickets = loadTickets();
  const filtered = tickets.filter((t) => t.id !== ticketId);
  if (filtered.length === tickets.length) {
    return NextResponse.json({ success: false, message: 'Support ticket not found' }, { status: 404 });
  }

  saveTickets(filtered);
  return NextResponse.json({ success: true, message: `Support ticket ${ticketId} removed` });
}
