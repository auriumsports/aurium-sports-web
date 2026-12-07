import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/cms/prisma';
import { authorizeCronOrAdmin } from '@/lib/ame/cron-auth';
import { syncBrandIntelligenceToDb } from '@/lib/ame/brand-intelligence';
import { syncAuriumMediaFromDrive } from '@/lib/ame/drive-vault';
import { generateRollingCalendar } from '@/lib/ame/strategist';
import { runWeeklyStrategyAudit } from '@/lib/ame/analytics-learning';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await authorizeCronOrAdmin(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const brandSync = await syncBrandIntelligenceToDb();
  let driveSync: Awaited<ReturnType<typeof syncAuriumMediaFromDrive>> | null = null;
  try {
    driveSync = await syncAuriumMediaFromDrive();
  } catch {
    driveSync = null;
  }

  // Automatically trigger the Weekly Engagement & Strategy Audit if 7+ days have elapsed
  const prisma = getPrisma();
  const lastAudit = await prisma.ameAgentLog.findFirst({
    where: { jobName: 'weekly-audit' },
    orderBy: { createdAt: 'desc' },
  });
  let weeklyAudit: Awaited<ReturnType<typeof runWeeklyStrategyAudit>> | null = null;
  if (!lastAudit || Date.now() - lastAudit.createdAt.getTime() >= 7 * 86400000) {
    try {
      weeklyAudit = await runWeeklyStrategyAudit();
    } catch {
      weeklyAudit = null;
    }
  }

  const calendar = await generateRollingCalendar(30);

  return NextResponse.json({
    ok: true,
    actor: auth.actor,
    brandSync,
    driveSync,
    weeklyAudit,
    calendar,
  });
}
