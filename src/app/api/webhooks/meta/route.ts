import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/cms/prisma';

export const dynamic = 'force-dynamic';

/**
 * Meta Webhook Verification Challenge (GET)
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const expected = process.env.META_WEBHOOK_VERIFY_TOKEN?.trim();
  if (mode === 'subscribe' && expected && token === expected && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

/**
 * Meta Webhook Receiver (POST) with strict X-Hub-Signature-256 verification
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const sigHeader = req.headers.get('x-hub-signature-256') || '';
  const appSecret = process.env.META_APP_SECRET?.trim();

  let signatureOk = false;
  if (appSecret && sigHeader.startsWith('sha256=')) {
    const expectedSig =
      'sha256=' +
      crypto.createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex');
    const a = Buffer.from(sigHeader, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      signatureOk = true;
    }
  }

  if (appSecret && !signatureOk) {
    return NextResponse.json({ error: 'Invalid X-Hub-Signature-256' }, { status: 401 });
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  try {
    const prisma = getPrisma();
    await prisma.socialWebhookEvent.create({
      data: {
        platform: String(payload.object || 'meta'),
        eventType: 'webhook_event',
        signatureOk,
        payload: payload as object,
        processed: true,
      },
    });
  } catch {
    // Do not fail webhook acknowledgement on transient DB error
  }

  return NextResponse.json({ received: true, signatureOk });
}
