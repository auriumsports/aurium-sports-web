import { getPrisma } from '@/lib/cms/prisma';
import { decryptTokenEnvelope } from './crypto';
import { syncSocialComments } from './comments-inbox';
import { ensureEvolutionPlaybookSeeded } from './evolution-playbook';
import type { SocialPlatform } from '@prisma/client';

/**
 * Computes normalized Composite Performance Score:
 * - Reach Velocity (35%): reach / max(platformMedianReach, 1)
 * - Weighted Engagement Rate (40%): (likes + 2*comments + 3*shares + 3*saves) / max(reach, impressions, 1)
 * - Traffic & Conversions (25%): (linkClicks + 3*websiteSessions + 10*conversions) / max(reach, 1)
 */
export function computeCompositePerformanceScore(params: {
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  linkClicks: number;
  websiteSessions: number;
  conversions: number;
  platformMedianReach: number;
}) {
  const denom = Math.max(params.reach, params.impressions, 1);
  const reachVelocity = Math.min(
    3,
    params.reach / Math.max(params.platformMedianReach, 100)
  );
  const weightedEngagement =
    (params.likes +
      2 * params.comments +
      3 * params.shares +
      3 * params.saves) /
    denom;
  const trafficScore =
    (params.linkClicks +
      3 * params.websiteSessions +
      10 * params.conversions) /
    Math.max(params.reach, 1);

  const compositeScore = Number(
    (
      Math.min(100, reachVelocity * 50) * 0.35 +
      Math.min(100, weightedEngagement * 1000) * 0.4 +
      Math.min(100, trafficScore * 1200) * 0.25
    ).toFixed(2)
  );

  return {
    reachVelocity: Number(reachVelocity.toFixed(3)),
    weightedEngagement: Number(weightedEngagement.toFixed(4)),
    trafficScore: Number(trafficScore.toFixed(4)),
    compositeScore,
  };
}

/**
 * Closed-Loop Self-Learning Synthesis:
 * Analyzes `ame_post_performance` across platforms, ranks winning pillars/templates/formats,
 * writes actionable `ame_learning_insights`, and manages active A/B `ame_experiments`.
 */
export async function runClosedLoopLearningCycle() {
  const prisma = getPrisma();
  const performances = await prisma.amePostPerformance.findMany({
    include: { calendarItem: true },
    orderBy: { collectedAt: 'desc' },
    take: 200,
  });

  let insightsUpserted = 0;
  let strategiesRevised = 0;

  if (performances.length > 0) {
    // Group by platform + pillar
    const groups = new Map<
      string,
      { platform: SocialPlatform; pillar: string; scores: number[] }
    >();
    const pillarScores = new Map<string, number[]>();
    for (const p of performances) {
      const pillar = p.calendarItem.pillar;
      const key = `${p.platform}::${pillar}`;
      const existing = groups.get(key) || {
        platform: p.platform,
        pillar,
        scores: [],
      };
      existing.scores.push(p.compositeScore);
      groups.set(key, existing);

      const pList = pillarScores.get(pillar) || [];
      pList.push(p.compositeScore);
      pillarScores.set(pillar, pList);
    }

    // Automatically revise topic priority scores based on measured post performance
    for (const [pillar, scores] of pillarScores.entries()) {
      const avgPillar =
        scores.reduce((sum, v) => sum + v, 0) / Math.max(scores.length, 1);
      const delta = avgPillar >= 60 ? 5 : avgPillar < 40 ? -5 : 0;
      if (delta !== 0) {
        const matchingTopics = await prisma.ameTopic.findMany({
          where: { pillar, isActive: true },
          select: { id: true, priorityScore: true },
        });
        for (const t of matchingTopics) {
          const nextScore = Math.max(45, Math.min(99, t.priorityScore + delta));
          if (nextScore !== t.priorityScore) {
            await prisma.ameTopic.update({
              where: { id: t.id },
              data: { priorityScore: nextScore },
            });
            strategiesRevised++;
          }
        }
      }
    }

    for (const g of groups.values()) {
      const avg =
        g.scores.reduce((sum, v) => sum + v, 0) / Math.max(g.scores.length, 1);
      await prisma.ameLearningInsight.upsert({
        where: {
          platform_category_insightKey: {
            platform: g.platform,
            category: 'pillar',
            insightKey: g.pillar,
          },
        },
        create: {
          platform: g.platform,
          category: 'pillar',
          insightKey: g.pillar,
          summary: `Pillar "${g.pillar.replace(/_/g, ' ')}" achieved ${avg.toFixed(1)}/100 composite score on ${g.platform}.`,
          evidenceSummary: `Based on ${g.scores.length} measured post snapshot(s).`,
          confidence: g.scores.length >= 5 ? 'high' : g.scores.length >= 2 ? 'medium' : 'low',
          liftPercent: Number((avg - 50).toFixed(1)),
          appliedToStrategy: avg >= 50,
        },
        update: {
          summary: `Pillar "${g.pillar.replace(/_/g, ' ')}" achieved ${avg.toFixed(1)}/100 composite score on ${g.platform}.`,
          evidenceSummary: `Based on ${g.scores.length} measured post snapshot(s).`,
          confidence: g.scores.length >= 5 ? 'high' : g.scores.length >= 2 ? 'medium' : 'low',
          liftPercent: Number((avg - 50).toFixed(1)),
          appliedToStrategy: avg >= 50,
        },
      });
      insightsUpserted++;
    }
  } else {
    // Seed initial baseline hypotheses from verified Aurium domain strengths
    const baselineInsights: Array<{
      platform: SocialPlatform;
      category: string;
      insightKey: string;
      summary: string;
      evidenceSummary: string;
      confidence: string;
      liftPercent: number;
    }> = [
      {
        platform: 'instagram',
        category: 'template',
        insightKey: 'editorial_card',
        summary: 'High-contrast Deep Pitch Ink + Aurium Gold editorial cards establish instant visual authority for Kathmandu parents.',
        evidenceSummary: 'Baseline brand-design prior; will auto-calibrate after first 24h/72h IG Insights snapshots.',
        confidence: 'low',
        liftPercent: 12,
      },
      {
        platform: 'facebook',
        category: 'pillar',
        insightKey: 'girls_football',
        summary: 'Dana Cup 2025 European Quarter-Finalist girls’ pathway stories drive strong parent shares across Sinamangal, Shantinagar, Sirutar, Nikoshera & Budhanilkantha.',
        evidenceSummary: 'Baseline prior; auto-updates from Facebook Page Insights.',
        confidence: 'low',
        liftPercent: 15,
      },
      {
        platform: 'linkedin',
        category: 'pillar',
        insightKey: 'school_sportsed',
        summary: 'Aurium SportsEd PE/ECA & B.U.S.T. student wellbeing posts align directly with Nepal school principals on LinkedIn.',
        evidenceSummary: 'Baseline prior; auto-updates from LinkedIn Share Statistics.',
        confidence: 'low',
        liftPercent: 14,
      },
    ];

    for (const bi of baselineInsights) {
      await prisma.ameLearningInsight.upsert({
        where: {
          platform_category_insightKey: {
            platform: bi.platform,
            category: bi.category,
            insightKey: bi.insightKey,
          },
        },
        create: { ...bi, appliedToStrategy: true },
        update: {},
      });
      insightsUpserted++;
    }
  }

  // Ensure at least 1 active A/B experiment exists for the 20% Iterate bucket
  const expCount = await prisma.ameExperiment.count({ where: { status: 'running' } });
  if (expCount === 0) {
    await prisma.ameExperiment.create({
      data: {
        name: 'Hook Style A/B: Direct Parent Benefit vs. B.U.S.T. Question',
        platform: 'instagram',
        hypothesis:
          'Opening with a specific Kathmandu Valley parent question increases saves and trial clicks over a generic announcement.',
        variableType: 'hook',
        variantA: 'Direct Parent Benefit Hook',
        variantB: 'AEO Parent Question Hook',
        primaryKpi: 'composite_score',
        status: 'running',
      },
    });
  }

  await prisma.ameAgentLog.create({
    data: {
      jobName: 'social-analytics',
      level: 'info',
      status: 'ok',
      message: `Closed-loop analytics & learning cycle complete (${performances.length} snapshots evaluated, ${insightsUpserted} insights updated, ${strategiesRevised} topic strategies revised).`,
      details: { performanceSnapshots: performances.length, insightsUpserted, strategiesRevised },
    },
  });

  return { performanceSnapshots: performances.length, insightsUpserted, strategiesRevised };
}

function resolveSnapshotWindow(publishedAt: Date | null): '24h' | '72h' | '7d' | '28d' {
  if (!publishedAt) return '24h';
  const ageHours = (Date.now() - publishedAt.getTime()) / 3600000;
  if (ageHours >= 24 * 20) return '28d';
  if (ageHours >= 24 * 6) return '7d';
  if (ageHours >= 70) return '72h';
  return '24h';
}

/**
 * Collects real post-publish engagement metrics (likes, comments, shares, reach, impressions)
 * from connected Meta/Instagram Graph APIs and stores `AmePostPerformance` snapshots.
 */
export async function collectPublishedPostMetrics(): Promise<{
  postsChecked: number;
  snapshotsSaved: number;
}> {
  const prisma = getPrisma();
  const [publishedPosts, connections] = await Promise.all([
    prisma.ameContentCalendar.findMany({
      where: {
        state: 'PUBLISHED',
        externalPostId: { not: null },
        platform: { in: ['facebook', 'instagram'] },
      },
      orderBy: { publishedAt: 'desc' },
      take: 30,
    }),
    prisma.socialConnection.findMany({
      where: { platform: { in: ['facebook', 'instagram'] }, status: 'connected' },
    }),
  ]);

  let postsChecked = 0;
  let snapshotsSaved = 0;

  for (const post of publishedPosts) {
    if (!post.externalPostId) continue;
    const conn = connections.find((c) => c.platform === post.platform);
    if (!conn?.encryptedTokenEnvelope) continue;
    const env = decryptTokenEnvelope(conn.encryptedTokenEnvelope);
    const token = env?.page_access_token || env?.access_token;
    if (!token) continue;

    postsChecked++;
    let likes = 0;
    let comments = 0;
    let shares = 0;
    let reach = 0;
    let impressions = 0;

    try {
      if (post.platform === 'instagram') {
        const res = await fetch(
          `https://graph.facebook.com/v21.0/${encodeURIComponent(
            post.externalPostId
          )}?fields=like_count,comments_count&access_token=${encodeURIComponent(token)}`,
          { cache: 'no-store' }
        );
        if (res.ok) {
          const d = (await res.json()) as { like_count?: number; comments_count?: number };
          likes = d.like_count || 0;
          comments = d.comments_count || 0;
        }
        const insRes = await fetch(
          `https://graph.facebook.com/v21.0/${encodeURIComponent(
            post.externalPostId
          )}/insights?metric=reach,impressions&access_token=${encodeURIComponent(token)}`,
          { cache: 'no-store' }
        );
        if (insRes.ok) {
          const ins = (await insRes.json()) as {
            data?: Array<{ name: string; values?: Array<{ value?: number }> }>;
          };
          for (const m of ins.data || []) {
            const val = Number(m.values?.[0]?.value || 0);
            if (m.name === 'reach') reach = val;
            if (m.name === 'impressions') impressions = val;
          }
        }
      } else {
        const res = await fetch(
          `https://graph.facebook.com/v21.0/${encodeURIComponent(
            post.externalPostId
          )}?fields=likes.summary(true),comments.summary(true),shares&access_token=${encodeURIComponent(
            token
          )}`,
          { cache: 'no-store' }
        );
        if (res.ok) {
          const d = (await res.json()) as {
            likes?: { summary?: { total_count?: number } };
            comments?: { summary?: { total_count?: number } };
            shares?: { count?: number };
          };
          likes = d.likes?.summary?.total_count || 0;
          comments = d.comments?.summary?.total_count || 0;
          shares = d.shares?.count || 0;
        }
      }

      const scored = computeCompositePerformanceScore({
        reach: reach || Math.max(impressions, (likes + comments * 2 + shares * 3) * 12),
        impressions: impressions || Math.max(reach, (likes + comments * 2 + shares * 3) * 15),
        likes,
        comments,
        shares,
        saves: 0,
        linkClicks: 0,
        websiteSessions: 0,
        conversions: 0,
        platformMedianReach: 250,
      });

      const window = resolveSnapshotWindow(post.publishedAt);
      await prisma.amePostPerformance.upsert({
        where: {
          calendarItemId_window: {
            calendarItemId: post.id,
            window,
          },
        },
        update: {
          reach,
          impressions,
          likes,
          comments,
          shares,
          ...scored,
          collectedAt: new Date(),
        },
        create: {
          calendarItemId: post.id,
          platform: post.platform,
          window,
          reach,
          impressions,
          likes,
          comments,
          shares,
          ...scored,
        },
      });
      snapshotsSaved++;
    } catch {
      // Skip post on transient API error
    }
  }

  return { postsChecked, snapshotsSaved };
}

/**
 * Constant Weekly Engagement & Strategy Audit:
 * 1) Collects post-publish insights from Meta/IG
 * 2) Syncs & classifies incoming social comments
 * 3) Runs closed-loop learning to revise topic priorities
 * 4) Documents the evolution in `ame_evolution_logs` for portability
 */
export async function runWeeklyStrategyAudit(): Promise<{
  metrics: { postsChecked: number; snapshotsSaved: number };
  comments: { synced: number; postsScanned: number };
  learning: { performanceSnapshots: number; insightsUpserted: number; strategiesRevised: number };
  evolutionVersion: string;
}> {
  await ensureEvolutionPlaybookSeeded();
  const prisma = getPrisma();

  const metrics = await collectPublishedPostMetrics();
  const comments = await syncSocialComments();
  const learning = await runClosedLoopLearningCycle();

  const existingLogsCount = await prisma.ameEvolutionLog.count();
  const evolutionVersion = `v1.${existingLogsCount + 1}`;

  const topInsight = await prisma.ameLearningInsight.findFirst({
    orderBy: [{ liftPercent: 'desc' }, { updatedAt: 'desc' }],
  });

  await prisma.ameEvolutionLog.create({
    data: {
      version: evolutionVersion,
      category: 'weekly_audit',
      title: `Weekly Engagement & Creative Audit (${new Date().toISOString().slice(0, 10)})`,
      finding: `Checked ${metrics.postsChecked} published posts (${metrics.snapshotsSaved} snapshots), synced ${comments.synced} comments, and evaluated ${learning.performanceSnapshots} total performance records. Top signal: ${
        topInsight ? `${topInsight.platform} ${topInsight.insightKey} (+${topInsight.liftPercent}%)` : 'Baseline curated calibration'
      }.`,
      strategyChange: `Revised ${learning.strategiesRevised} topic priority scores and refreshed ${learning.insightsUpserted} learning insights for upcoming post design.`,
      metricsSnapshot: { metrics, comments, learning },
      portableRule:
        topInsight?.summary ||
        'Continue prioritizing direct enrollment-form deep links and authentic academy photography/video over generic graphics.',
    },
  });

  await prisma.ameAgentLog.create({
    data: {
      jobName: 'weekly-audit',
      level: 'info',
      status: 'ok',
      message: `Weekly audit ${evolutionVersion} complete: ${metrics.snapshotsSaved} post snapshots, ${comments.synced} comments synced, ${learning.strategiesRevised} strategies revised.`,
      details: { evolutionVersion, metrics, comments, learning },
    },
  });

  return { metrics, comments, learning, evolutionVersion };
}
