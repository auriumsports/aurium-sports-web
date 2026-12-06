import { NextRequest, NextResponse } from 'next/server';
import { authorizeCronOrAdmin } from '@/lib/ame/cron-auth';
import { runClosedLoopLearningCycle } from '@/lib/ame/analytics-learning';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await authorizeCronOrAdmin(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await runClosedLoopLearningCycle();
  return NextResponse.json({
    ok: true,
    actor: auth.actor,
    ...result,
  });
}
