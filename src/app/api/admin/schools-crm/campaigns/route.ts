import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { readCrmState, uid, writeCrmState } from '@/lib/schools-crm/store';
import type { CrmCampaign } from '@/lib/schools-crm/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const state = readCrmState();
  return NextResponse.json({ campaigns: state.campaigns });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const b = (await req.json().catch(() => ({}))) as Partial<CrmCampaign>;
  if (!b.name?.trim()) {
    return NextResponse.json({ error: 'Campaign name is required.' }, { status: 400 });
  }

  const state = readCrmState();
  const campaign: CrmCampaign = {
    id: uid('cmp'),
    name: b.name.trim(),
    target_province: b.target_province || 'ALL',
    target_category: b.target_category || 'ALL',
    target_level: b.target_level || 'ALL',
    goal: b.goal || 'Aurium SportsEd School Partnership',
    subject: b.subject || '',
    body: b.body || '',
    followup_1_days: Number(b.followup_1_days || 4),
    followup_1_body: b.followup_1_body || '',
    followup_2_days: Number(b.followup_2_days || 8),
    followup_2_body: b.followup_2_body || '',
    status: b.status || 'active',
    created_at: new Date().toISOString(),
  };

  state.campaigns.unshift(campaign);
  writeCrmState(state);
  return NextResponse.json({ campaign }, { status: 201 });
}
