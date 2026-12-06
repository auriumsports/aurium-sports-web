import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import {
  patchSchoolInState,
  readCrmState,
  uid,
  writeCrmState,
} from '@/lib/schools-crm/store';
import type { CrmEvent } from '@/lib/schools-crm/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const state = readCrmState();
  return NextResponse.json({ events: state.events });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json().catch(() => ({}))) as Partial<CrmEvent>;
  if (!body.title || !body.start_at) {
    return NextResponse.json(
      { error: 'title and start_at are required.' },
      { status: 400 }
    );
  }

  const state = readCrmState();
  const start = new Date(body.start_at).toISOString();
  const end = body.end_at
    ? new Date(body.end_at).toISOString()
    : new Date(new Date(start).getTime() + 30 * 60000).toISOString();

  const event: CrmEvent = {
    id: uid('evt'),
    title: String(body.title).trim(),
    type: body.type || 'meeting',
    school_id: body.school_id || null,
    school_name: body.school_name || null,
    thread_id: body.thread_id || null,
    start_at: start,
    end_at: end,
    location: body.location || '',
    notes: body.notes || '',
    completed: false,
    created_at: new Date().toISOString(),
  };

  state.events.push(event);

  // Auto-advance school to MEETING_SCHEDULED when a meeting/campus visit is booked
  if (
    (event.type === 'meeting' || event.type === 'campus_visit') &&
    event.school_id &&
    state.settings.auto_update_stages !== false
  ) {
    patchSchoolInState(state, event.school_id, {
      outreach_stage: 'MEETING_SCHEDULED',
    });
  }

  writeCrmState(state);
  return NextResponse.json({ event }, { status: 201 });
}
