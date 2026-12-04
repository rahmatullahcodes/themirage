import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth';
import {
  findCreatorByUserId,
  findUserById,
  getCustomRequests,
  createCustomRequest,
  payCustomRequest,
  deliverCustomRequest,
  updateCustomRequest,
  deleteCustomRequest,
  isCreatorSuspended,
  listAllCreators,
  resolveCreatorId,
  createPendingPayment,
  attachPayramReferenceToPendingPayment,
  updatePendingPaymentStatus,
} from '@/lib/contentStore';
import { isPayramActive, createPayramCheckoutSession } from '@/lib/payram';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = requireSession(req);
    if (!auth.ok) return auth.response;

    const session = auth.user;
    const searchParams = req.nextUrl?.searchParams || new URL(req.url, 'http://localhost:3000').searchParams;
    const creatorIdParam = searchParams.get('creatorId') || undefined;
    const customerIdParam = searchParams.get('customerId') || undefined;

    if (session.role === 'CREATOR') {
      const ownCreator = findCreatorByUserId(session.userId);
      if (!ownCreator) {
        // Creator role without profile record — only return requests they personally sent as a customer
        const ownRequests = getCustomRequests({
          customerId: session.userId,
          creatorId: creatorIdParam,
        });
        return NextResponse.json({ success: true, count: ownRequests.length, requests: ownRequests });
      }
      const ownCreatorId = ownCreator.id;
      const resolvedParam = creatorIdParam ? resolveCreatorId(creatorIdParam) : '';
      const isViewingOtherCreatorAsFan = Boolean(creatorIdParam && resolvedParam && resolvedParam !== ownCreatorId);

      if (isViewingOtherCreatorAsFan) {
        // Creator chatting with another creator in fan mode: scope strictly to their own sent requests to that creator
        const fanRequests = getCustomRequests({
          customerId: session.userId,
          creatorId: creatorIdParam,
        });
        return NextResponse.json({ success: true, count: fanRequests.length, requests: fanRequests });
      }

      // Creator Studio / Creator Fan Inbox: return strictly orders belonging to this creator
      const requests = getCustomRequests({
        creatorId: ownCreatorId,
        customerId: customerIdParam,
      });
      return NextResponse.json({ success: true, count: requests.length, requests });
    }

    if (session.role === 'ADMIN') {
      const requests = getCustomRequests({ creatorId: creatorIdParam, customerId: customerIdParam });
      return NextResponse.json({ success: true, count: requests.length, requests });
    }

    // Subscribers strictly see only their own requests, filtered by target creator when specified
    const requests = getCustomRequests({
      customerId: session.userId,
      creatorId: creatorIdParam,
    });
    return NextResponse.json({ success: true, count: requests.length, requests });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to fetch custom requests' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = requireSession(req);
    if (!auth.ok) return auth.response;

    const session = auth.user;
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: 'Invalid JSON request body' },
        { status: 400 }
      );
    }
    const {
      customerId: bodyCustomerId,
      creatorHandle,
      creatorId,
      title,
      description,
      price,
      paid = false,
    } = body || {};

    const targetCreator = creatorHandle || creatorId;
    if (!targetCreator || !title || !String(title).trim()) {
      return NextResponse.json(
        { success: false, message: 'creatorHandle and title are required' },
        { status: 400 }
      );
    }

    const parsedPrice = price === undefined ? 35 : Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 5) {
      return NextResponse.json(
        { success: false, message: 'Custom request price must be at least $5.00' },
        { status: 400 }
      );
    }

    const cleanTargetHandle = String(targetCreator).replace(/^@/, '').toLowerCase();
    const resolvedCreatorId = resolveCreatorId(String(targetCreator));
    const creatorExists = listAllCreators({ includeSuspended: true }).find(
      (c) => c.id === resolvedCreatorId || c.handle.toLowerCase() === cleanTargetHandle
    );
    if (!creatorExists) {
      return NextResponse.json(
        { success: false, message: 'Target creator not found.' },
        { status: 404 }
      );
    }
    if (isCreatorSuspended(String(targetCreator)) || creatorExists.status === 'SUSPENDED') {
      return NextResponse.json(
        { success: false, message: 'This creator account is currently suspended.' },
        { status: 400 }
      );
    }

    const ownCreator = session.role === 'CREATOR' ? findCreatorByUserId(session.userId) : undefined;
    const isCreatorSendingOffer =
      Boolean(ownCreator) &&
      (ownCreator?.id === creatorExists.id || ownCreator?.handle.toLowerCase() === cleanTargetHandle) &&
      !paid &&
      Boolean(bodyCustomerId);

    const targetCustomerId =
      isCreatorSendingOffer || (session.role === 'ADMIN' && bodyCustomerId)
        ? String(bodyCustomerId)
        : session.userId;
    if (ownCreator && targetCustomerId === session.userId && creatorExists.id === ownCreator.id) {
      return NextResponse.json(
        { success: false, message: 'Creators cannot submit a custom request to themselves.' },
        { status: 400 }
      );
    }
    const customerRecord = findUserById(targetCustomerId);
    const senderRecord = findUserById(session.userId);
    const shouldRequirePayramCheckout = Boolean(paid) && session.role !== 'ADMIN' && isPayramActive();

    const request = createCustomRequest({
      customerId: targetCustomerId,
      customerName: customerRecord?.name || senderRecord?.name || session.username,
      customerHandle: customerRecord ? `@${customerRecord.username}` : `@${session.username}`,
      creatorIdOrHandle: creatorExists.id,
      title: String(title).trim(),
      description,
      price: Number(parsedPrice.toFixed(2)),
      paid: shouldRequirePayramCheckout ? false : Boolean(paid),
    });

    if (shouldRequirePayramCheckout) {
      const pending = createPendingPayment({
        type: 'CUSTOM_CONTENT',
        userId: targetCustomerId,
        userName: request.customerName,
        userEmail: customerRecord?.email || session.email,
        creatorId: request.creatorId,
        creatorHandle: request.creatorHandle,
        customRequestId: request.id,
        amountInUSD: request.price,
      });

      try {
        const checkout = await createPayramCheckoutSession({
          customerEmail: pending.userEmail,
          customerId: pending.userId,
          amountInUSD: pending.amountInUSD,
          invoiceId: pending.invoiceId,
        });
        attachPayramReferenceToPendingPayment(pending.id, checkout.referenceId, checkout.checkoutUrl);
        return NextResponse.json({
          success: true,
          gateway: 'PAYRAM',
          requiresRedirect: true,
          checkoutUrl: checkout.checkoutUrl,
          referenceId: checkout.referenceId,
          invoiceId: pending.invoiceId,
          status: 'OPEN',
          request,
        });
      } catch (err: any) {
        updatePendingPaymentStatus(pending.id, 'CANCELLED');
        deleteCustomRequest(request.id);
        return NextResponse.json(
          { success: false, message: err?.message || 'Failed to create PayRam custom request checkout' },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({ success: true, request });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to create custom request' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = requireSession(req);
    if (!auth.ok) return auth.response;

    const session = auth.user;
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, message: 'Invalid JSON request body' }, { status: 400 });
    }
    const { requestId, action, deliveredMediaUrl } = body || {};

    if (!requestId || !action) {
      return NextResponse.json({ success: false, message: 'requestId and action required' }, { status: 400 });
    }

    const reqItem = getCustomRequests().find((r) => r.id === requestId);
    if (!reqItem) {
      return NextResponse.json({ success: false, message: 'Custom order not found' }, { status: 404 });
    }

    const ownCreator = session.role === 'CREATOR' ? findCreatorByUserId(session.userId) : undefined;
    const isAdmin = session.role === 'ADMIN';
    const isCustomerOwner = reqItem.customerId === session.userId;
    const isCreatorOwner = Boolean(ownCreator && reqItem.creatorId === ownCreator.id);

    if (action === 'PAY') {
      if (!isCustomerOwner && !isAdmin) {
        return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
      }
      if (reqItem.status !== 'PENDING_PAYMENT') {
        return NextResponse.json({ success: true, request: reqItem });
      }

      if (isPayramActive()) {
        const payerId = isAdmin ? reqItem.customerId : session.userId;
        const dbUser = findUserById(payerId);
        const pending = createPendingPayment({
          type: 'CUSTOM_CONTENT',
          userId: payerId,
          userName: dbUser?.name || reqItem.customerName || 'Subscriber',
          userEmail: dbUser?.email || session.email,
          creatorId: reqItem.creatorId,
          creatorHandle: reqItem.creatorHandle,
          customRequestId: reqItem.id,
          amountInUSD: reqItem.price,
        });

        try {
          const checkout = await createPayramCheckoutSession({
            customerEmail: pending.userEmail,
            customerId: pending.userId,
            amountInUSD: pending.amountInUSD,
            invoiceId: pending.invoiceId,
          });
          attachPayramReferenceToPendingPayment(pending.id, checkout.referenceId, checkout.checkoutUrl);
          return NextResponse.json({
            success: true,
            gateway: 'PAYRAM',
            requiresRedirect: true,
            checkoutUrl: checkout.checkoutUrl,
            referenceId: checkout.referenceId,
            invoiceId: pending.invoiceId,
            status: 'OPEN',
            request: reqItem,
          });
        } catch (err: any) {
          updatePendingPaymentStatus(pending.id, 'CANCELLED');
          return NextResponse.json(
            { success: false, message: err?.message || 'Failed to create PayRam custom checkout' },
            { status: 502 }
          );
        }
      }

      const result = payCustomRequest(requestId, isAdmin ? reqItem.customerId : session.userId);
      if (!result.success) {
        return NextResponse.json({ success: false, message: result.error }, { status: 404 });
      }
      return NextResponse.json({ success: true, request: result.request });
    }

    if (action === 'DELIVER') {
      if (!isCreatorOwner && !isAdmin) {
        return NextResponse.json({ success: false, message: 'Forbidden: Only assigned creator can deliver' }, { status: 403 });
      }
      const result = deliverCustomRequest(requestId, deliveredMediaUrl || '');
      if (!result.success) {
        return NextResponse.json({ success: false, message: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, request: result.request });
    }

    if (action === 'UPDATE') {
      if (!isCreatorOwner && !isAdmin) {
        return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
      }
      const { title, description, price, status } = body || {};
      if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 5)) {
        return NextResponse.json(
          { success: false, message: 'Custom order price must be at least $5.00' },
          { status: 400 }
        );
      }
      const normalizedStatus = status === 'PAID' ? 'AWAITING_DELIVERY' : status;
      const result = updateCustomRequest(requestId, {
        title,
        description,
        price: price !== undefined ? Number(Number(price).toFixed(2)) : undefined,
        status: normalizedStatus,
      });
      if (!result.success) {
        return NextResponse.json({ success: false, message: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, request: result.request });
    }

    if (action === 'CANCEL') {
      if (!isCreatorOwner && !isCustomerOwner && !isAdmin) {
        return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
      }
      const result = updateCustomRequest(requestId, { status: 'CANCELLED' });
      if (!result.success) {
        return NextResponse.json({ success: false, message: result.error }, { status: 404 });
      }
      return NextResponse.json({ success: true, request: result.request });
    }

    return NextResponse.json({ success: false, message: 'Unsupported action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to update custom request' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = requireSession(req);
    if (!auth.ok) return auth.response;

    const session = auth.user;
    const searchParams = req.nextUrl?.searchParams || new URL(req.url, 'http://localhost:3000').searchParams;
    const requestId = searchParams.get('requestId');
    if (!requestId) {
      return NextResponse.json({ success: false, message: 'requestId is required' }, { status: 400 });
    }

    const reqItem = getCustomRequests().find((r) => r.id === requestId);
    if (!reqItem) {
      return NextResponse.json({ success: false, message: 'Custom order not found' }, { status: 404 });
    }

    const ownCreator = session.role === 'CREATOR' ? findCreatorByUserId(session.userId) : undefined;
    const allowed =
      session.role === 'ADMIN' ||
      reqItem.customerId === session.userId ||
      Boolean(ownCreator && reqItem.creatorId === ownCreator.id);

    if (!allowed) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const result = deleteCustomRequest(requestId);
    if (!result.success) {
      return NextResponse.json({ success: false, message: result.error || 'Custom order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Custom order deleted' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to delete custom request' },
      { status: 500 }
    );
  }
}
