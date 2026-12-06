import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import {
  findSchoolById,
  readCrmState,
  writeCrmState,
} from '@/lib/schools-crm/store';
import { analyzeThread } from '@/lib/schools-crm/thread-analyzer';

export const dynamic = 'force-dynamic';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const state = readCrmState();
  const thread = state.threads.find((t) => t.id === id);
  if (!thread) {
    return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
  }

  const school = thread.school_id
    ? findSchoolById(thread.school_id, state)
    : null;
  thread.analysis = await analyzeThread(thread, school);
  thread.unread = false;
  writeCrmState(state);

  return NextResponse.json({ thread });
}
