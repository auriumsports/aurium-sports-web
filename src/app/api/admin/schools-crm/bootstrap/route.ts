import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { getEmailProviderStatus } from '@/lib/schools-crm/email-service';
import {
  computeNepalCoverage,
  getAllSchools,
  readCrmState,
} from '@/lib/schools-crm/store';
import { NEPAL_PROVINCES_AND_DISTRICTS } from '@/lib/schools-crm/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const state = readCrmState();
  const schools = getAllSchools(state);
  const coverage = computeNepalCoverage(schools);

  const nowMs = Date.now();
  const unansweredReplies = state.threads.filter(
    (t) => t.analysis?.needs_reply || t.status === 'NEEDS_ACTION'
  );
  const hotLeads = state.threads.filter(
    (t) => (t.analysis?.opportunity_score ?? 0) >= 75
  );
  const overdueFollowups = state.events.filter(
    (e) => !e.completed && new Date(e.start_at).getTime() < nowMs
  );

  return NextResponse.json({
    coverage,
    geography: NEPAL_PROVINCES_AND_DISTRICTS,
    settings: state.settings,
    campaigns: state.campaigns,
    threads: state.threads,
    events: state.events,
    radar: {
      unansweredCount: unansweredReplies.length,
      hotLeadsCount: hotLeads.length,
      overdueCount: overdueFollowups.length,
    },
    provider: getEmailProviderStatus(),
    ai: {
      gemini_configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    },
  });
}
