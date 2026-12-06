import { NextRequest, NextResponse } from 'next/server';
import { ingestInboundCrmEmail } from '@/lib/schools-crm/inbound';

export const dynamic = 'force-dynamic';

/**
 * Live Inbound Email Webhook (Resend / Mailgun / Postmark / SendGrid / Custom JSON)
 * Protect in production by setting INBOUND_WEBHOOK_SECRET and sending
 * header `x-webhook-secret: <secret>` or query `?secret=<secret>`.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.INBOUND_WEBHOOK_SECRET?.trim();
  const { searchParams } = new URL(req.url);
  if (
    secret &&
    req.headers.get('x-webhook-secret') !== secret &&
    searchParams.get('secret') !== secret
  ) {
    return NextResponse.json({ error: 'Invalid webhook secret' }, { status: 401 });
  }

  const p = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const dataObj = (p.data && typeof p.data === 'object' ? p.data : {}) as Record<
    string,
    unknown
  >;

  const from = String(p.from || p.sender || p.From || dataObj.from || '');
  const subject = String(
    p.subject || p.Subject || dataObj.subject || '(No Subject)'
  );
  const body = String(
    p.text ||
      p.TextBody ||
      p['stripped-text'] ||
      p.body ||
      dataObj.text ||
      p.html ||
      ''
  );

  if (!from || !body) {
    return NextResponse.json(
      { error: 'Webhook payload missing from or text/body.' },
      { status: 400 }
    );
  }

  const result = await ingestInboundCrmEmail({ from, subject, body });
  return NextResponse.json({
    ok: true,
    thread_id: result.thread.id,
    school_stage: result.school?.outreach_stage || null,
    analysis: result.thread.analysis,
  });
}
