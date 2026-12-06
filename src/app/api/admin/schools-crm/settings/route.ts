import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { getEmailProviderStatus } from '@/lib/schools-crm/email-service';
import { readCrmState, writeCrmState } from '@/lib/schools-crm/store';
import type { CrmSettings } from '@/lib/schools-crm/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const state = readCrmState();
  return NextResponse.json({
    settings: state.settings,
    provider: getEmailProviderStatus(),
  });
}

export async function PUT(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const patch = (await req.json().catch(() => ({}))) as Partial<CrmSettings>;
  const state = readCrmState();
  state.settings = {
    ...state.settings,
    ...patch,
    updated_at: new Date().toISOString(),
  };
  writeCrmState(state);
  return NextResponse.json({ settings: state.settings });
}
