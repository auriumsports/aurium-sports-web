import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { readCrmState, writeCrmState } from '@/lib/schools-crm/store';

export const dynamic = 'force-dynamic';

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
  state.campaigns = state.campaigns.filter((c) => c.id !== id);
  writeCrmState(state);
  return NextResponse.json({ deleted: true });
}
