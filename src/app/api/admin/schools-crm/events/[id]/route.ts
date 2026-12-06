import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { readCrmState, writeCrmState } from '@/lib/schools-crm/store';
import type { CrmEvent } from '@/lib/schools-crm/types';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const patch = (await req.json().catch(() => ({}))) as Partial<CrmEvent>;
  const state = readCrmState();
  const idx = state.events.findIndex((e) => e.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }
  state.events[idx] = { ...state.events[idx], ...patch, id };
  writeCrmState(state);
  return NextResponse.json({ event: state.events[idx] });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await context.params;
  const state = readCrmState();
  state.events = state.events.filter((e) => e.id !== id);
  writeCrmState(state);
  return NextResponse.json({ deleted: true });
}
