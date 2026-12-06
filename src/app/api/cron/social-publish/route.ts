import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/cms/prisma';
import { authorizeCronOrAdmin } from '@/lib/ame/cron-auth';
import { publishCalendarItem } from '@/lib/ame/publishers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await authorizeCronOrAdmin(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const prisma = getPrisma();
  const settings = await prisma.ameSettings.findUnique({
    where: { id: 'singleton' },
  });

  if (!settings || settings.emergencyPaused || !settings.autonomousEnabled) {
    const reason = settings?.emergencyPaused
      ? 'Emergency Pause is ACTIVE — publishing halted.'
      : 'Autonomous Mode is OFF — publishing skipped.';
    await prisma.ameAgentLog.create({
      data: {
        jobName: 'social-publish',
        level: 'info',
        status: 'skipped',
        message: reason,
        details: { actor: auth.actor },
      },
    });
    return NextResponse.json({ ok: true, skipped: true, reason });
  }

  const dueItems = await prisma.ameContentCalendar.findMany({
    where: {
      state: { in: ['SCHEDULED', 'RETRY_PENDING'] },
      qaPassed: true,
      scheduledFor: { lte: new Date() },
    },
    orderBy: { scheduledFor: 'asc' },
    take: 5,
  });

  let published = 0;
  let failed = 0;

  for (const item of dueItems) {
    await prisma.ameContentCalendar.update({
      where: { id: item.id },
      data: { state: 'PUBLISHING' },
    });

    const outcome = await publishCalendarItem(item);
    if (outcome.ok) {
      await prisma.ameContentCalendar.update({
        where: { id: item.id },
        data: {
          state: 'PUBLISHED',
          publishedAt: new Date(),
          externalPostId: outcome.externalPostId || null,
          externalPostUrl: outcome.externalPostUrl || null,
          lastError: null,
        },
      });
      published++;
    } else {
      const nextRetry = item.retryCount + 1;
      await prisma.ameContentCalendar.update({
        where: { id: item.id },
        data: {
          state: outcome.reauthRequired
            ? 'ACCOUNT_REAUTH_REQUIRED'
            : nextRetry < 3
            ? 'RETRY_PENDING'
            : 'FAILED',
          retryCount: nextRetry,
          lastError: outcome.error || 'Publish failed',
        },
      });
      failed++;
    }
  }

  await prisma.ameAgentLog.create({
    data: {
      jobName: 'social-publish',
      level: failed > 0 ? 'warn' : 'info',
      status: 'ok',
      message: `Processed ${dueItems.length} due post(s): ${published} published, ${failed} failed/pending.`,
      details: { actor: auth.actor, due: dueItems.length, published, failed },
    },
  });

  return NextResponse.json({
    ok: true,
    due: dueItems.length,
    published,
    failed,
  });
}
