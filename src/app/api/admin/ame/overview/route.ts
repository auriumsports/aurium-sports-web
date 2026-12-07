import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { getPrisma } from '@/lib/cms/prisma';
import { syncBrandIntelligenceToDb } from '@/lib/ame/brand-intelligence';
import {
  generateRollingCalendar,
  createInteractivePostFromDriveAsset,
  type InteractivePostStyle,
} from '@/lib/ame/strategist';
import {
  bootstrapGoogleDriveVault,
  syncAuriumMediaFromDrive,
} from '@/lib/ame/drive-vault';
import {
  runClosedLoopLearningCycle,
  runWeeklyStrategyAudit,
} from '@/lib/ame/analytics-learning';
import {
  syncSocialComments,
  replyToSocialComment,
} from '@/lib/ame/comments-inbox';
import {
  ensureEvolutionPlaybookSeeded,
  buildPortableBlueprintMarkdown,
} from '@/lib/ame/evolution-playbook';
import { publishCalendarItem } from '@/lib/ame/publishers';
import type { AmeCalendarState, SocialPlatform } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  await ensureEvolutionPlaybookSeeded();
  const prisma = getPrisma();
  const [
    settings,
    connections,
    calendarItems,
    insights,
    experiments,
    logs,
    brandPagesCount,
    topicsCount,
    driveAssets,
    socialComments,
    evolutionLogs,
    postPerformances,
  ] = await Promise.all([
    prisma.ameSettings.findUnique({ where: { id: 'singleton' } }),
    prisma.socialConnection.findMany({ orderBy: { platform: 'asc' } }),
    prisma.ameContentCalendar.findMany({
      orderBy: { scheduledFor: 'asc' },
      take: 100,
    }),
    prisma.ameLearningInsight.findMany({
      orderBy: [{ liftPercent: 'desc' }, { updatedAt: 'desc' }],
      take: 20,
    }),
    prisma.ameExperiment.findMany({
      orderBy: { startedAt: 'desc' },
      take: 10,
    }),
    prisma.ameAgentLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
    prisma.ameBrandKnowledge.count(),
    prisma.ameTopic.count({ where: { isActive: true } }),
    prisma.ameDriveAsset.findMany({
      where: { approvalState: 'approved' },
      orderBy: { createdAt: 'desc' },
      take: 200,
    }),
    prisma.ameSocialComment.findMany({
      orderBy: [{ replyStatus: 'asc' }, { commentCreatedAt: 'desc' }],
      take: 60,
    }),
    prisma.ameEvolutionLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 40,
    }),
    prisma.amePostPerformance.findMany({
      orderBy: { collectedAt: 'desc' },
      take: 40,
    }),
  ]);

  const cronJobs = [
    'social-publish',
    'social-analytics',
    'ame-replenish',
    'social-token-health',
  ];
  const cronHeartbeats = cronJobs.map((job) => {
    const latest = logs.find((l) => l.jobName === job);
    return {
      jobName: job,
      lastRunAt: latest?.createdAt || null,
      status: latest?.status || 'never_run',
      message: latest?.message || 'Not yet triggered',
    };
  });

  // Never send encryptedTokenEnvelope to client
  const safeConnections = connections.map((c) => ({
    id: c.id,
    platform: c.platform,
    status: c.status,
    accountName: c.accountName,
    accountHandle: c.accountHandle,
    externalAccountId: c.externalAccountId,
    externalPageId: c.externalPageId,
    externalLocationId: c.externalLocationId,
    tokenExpiresAt: c.tokenExpiresAt,
    lastRefreshedAt: c.lastRefreshedAt,
    lastError: c.lastError,
  }));

  return NextResponse.json({
    settings,
    connections: safeConnections,
    calendarItems,
    insights,
    experiments,
    cronHeartbeats,
    driveAssets,
    socialComments,
    evolutionLogs,
    postPerformances,
    logs: logs.slice(0, 15),
    stats: {
      brandPagesCount,
      topicsCount,
      driveAssetsCount: driveAssets.length,
      pendingCommentsCount: socialComments.filter((c) => c.replyStatus === 'pending').length,
      scheduledCount: calendarItems.filter((i) => i.state === 'SCHEDULED').length,
      publishedCount: calendarItems.filter((i) => i.state === 'PUBLISHED').length,
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    value?: boolean;
    itemId?: string;
    state?: AmeCalendarState;
    folderId?: string;
    driveAssetId?: string;
    platform?: SocialPlatform;
    interactiveStyle?: InteractivePostStyle;
    customHook?: string;
    commentId?: string;
    replyText?: string;
  };

  const prisma = getPrisma();

  if (body.action === 'sync_brand') {
    const result = await syncBrandIntelligenceToDb();
    return NextResponse.json({ ok: true, result });
  }

  if (body.action === 'generate_calendar') {
    const result = await generateRollingCalendar(30);
    return NextResponse.json({ ok: true, result });
  }

  if (body.action === 'regenerate_calendar') {
    await syncBrandIntelligenceToDb();
    const result = await generateRollingCalendar(30, { resetUnpublished: true });
    return NextResponse.json({ ok: true, result });
  }

  if (body.action === 'run_learning') {
    const result = await runClosedLoopLearningCycle();
    return NextResponse.json({ ok: true, result });
  }

  if (body.action === 'run_weekly_audit') {
    const result = await runWeeklyStrategyAudit();
    return NextResponse.json({ ok: true, result });
  }

  if (body.action === 'sync_comments') {
    const result = await syncSocialComments();
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (body.action === 'reply_comment' && body.commentId && body.replyText) {
    const result = await replyToSocialComment({
      commentId: body.commentId,
      replyText: body.replyText,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (body.action === 'ignore_comment' && body.commentId) {
    await prisma.ameSocialComment.update({
      where: { id: body.commentId },
      data: { replyStatus: 'ignored' },
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'export_blueprint') {
    const markdown = await buildPortableBlueprintMarkdown();
    return NextResponse.json({ ok: true, markdown });
  }

  if (body.action === 'bootstrap_drive') {
    const result = await bootstrapGoogleDriveVault();
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (body.action === 'sync_aurium_media') {
    const result = await syncAuriumMediaFromDrive(body.folderId || undefined);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (body.action === 'create_interactive_post' && body.driveAssetId && body.platform) {
    const result = await createInteractivePostFromDriveAsset({
      driveAssetId: body.driveAssetId,
      platform: body.platform,
      interactiveStyle: body.interactiveStyle || 'poll',
      customHook: body.customHook,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  if (body.action === 'toggle_autonomous') {
    const updated = await prisma.ameSettings.update({
      where: { id: 'singleton' },
      data: { autonomousEnabled: Boolean(body.value) },
    });
    await prisma.ameAgentLog.create({
      data: {
        jobName: 'manual',
        level: 'info',
        status: 'ok',
        message: `Autonomous Mode set to ${updated.autonomousEnabled ? 'ENABLED' : 'OFF'} by ${auth.user.email}.`,
      },
    });
    return NextResponse.json({ ok: true, settings: updated });
  }

  if (body.action === 'toggle_emergency_pause') {
    const paused = Boolean(body.value);
    const updated = await prisma.ameSettings.update({
      where: { id: 'singleton' },
      data: {
        emergencyPaused: paused,
        ...(paused ? { autonomousEnabled: false } : {}),
      },
    });
    await prisma.ameAgentLog.create({
      data: {
        jobName: 'manual',
        level: paused ? 'warn' : 'info',
        status: 'ok',
        message: paused
          ? `EMERGENCY PAUSE ACTIVATED by ${auth.user.email} — all automated publishing halted.`
          : `Emergency Pause cleared by ${auth.user.email}.`,
      },
    });
    return NextResponse.json({ ok: true, settings: updated });
  }

  if (body.action === 'update_item_state' && body.itemId && body.state) {
    const item = await prisma.ameContentCalendar.update({
      where: { id: body.itemId },
      data: { state: body.state },
    });
    return NextResponse.json({ ok: true, item });
  }

  if (body.action === 'publish_now' && body.itemId) {
    const item = await prisma.ameContentCalendar.findUnique({
      where: { id: body.itemId },
    });
    if (!item) {
      return NextResponse.json({ error: 'Calendar item not found' }, { status: 404 });
    }
    const outcome = await publishCalendarItem(item);
    await prisma.ameContentCalendar.update({
      where: { id: item.id },
      data: {
        state: outcome.ok
          ? 'PUBLISHED'
          : outcome.reauthRequired
          ? 'ACCOUNT_REAUTH_REQUIRED'
          : 'FAILED',
        ...(outcome.ok ? { publishedAt: new Date() } : {}),
        externalPostId: outcome.externalPostId || null,
        externalPostUrl: outcome.externalPostUrl || null,
        lastError: outcome.error || null,
      },
    });
    return NextResponse.json({ ok: outcome.ok, outcome }, { status: outcome.ok ? 200 : 400 });
  }

  return NextResponse.json({ error: 'Unknown AME action' }, { status: 400 });
}
