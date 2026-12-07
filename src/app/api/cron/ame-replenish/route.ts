import { NextRequest, NextResponse } from 'next/server';
import { authorizeCronOrAdmin } from '@/lib/ame/cron-auth';
import { syncBrandIntelligenceToDb } from '@/lib/ame/brand-intelligence';
import { syncAuriumMediaFromDrive } from '@/lib/ame/drive-vault';
import { generateRollingCalendar } from '@/lib/ame/strategist';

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
  const calendar = await generateRollingCalendar(30);

  return NextResponse.json({
    ok: true,
    actor: auth.actor,
    brandSync,
    driveSync,
    calendar,
  });
}
