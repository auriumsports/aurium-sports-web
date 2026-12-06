import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { ingestInboundCrmEmail } from '@/lib/schools-crm/inbound';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json().catch(() => ({}))) as {
    from?: string;
    subject?: string;
    body?: string;
    school_id?: string | null;
    thread_id?: string | null;
  };

  if (!body.from || !body.body) {
    return NextResponse.json(
      { error: 'from and body are required.' },
      { status: 400 }
    );
  }

  const result = await ingestInboundCrmEmail({
    from: body.from,
    subject: body.subject,
    body: body.body,
    school_id: body.school_id,
    thread_id: body.thread_id,
  });

  return NextResponse.json(result, { status: 201 });
}
