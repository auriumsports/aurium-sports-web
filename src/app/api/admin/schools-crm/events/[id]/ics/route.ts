import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { generateIcsEvent } from '@/lib/schools-crm/ics-generator';
import { readCrmState } from '@/lib/schools-crm/store';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const state = readCrmState();
  const event = state.events.find((e) => e.id === id);
  if (!event) {
    return new NextResponse('Event not found', { status: 404 });
  }
  const ics = generateIcsEvent(event);
  return new NextResponse(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${event.id}.ics"`,
    },
  });
}
