import { getPrisma } from '@/lib/cms/prisma';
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
