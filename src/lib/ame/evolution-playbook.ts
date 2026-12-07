import { getPrisma } from '@/lib/cms/prisma';

const BASELINE_EVOLUTION_ENTRIES = [
  {
    version: 'v1.0',
    category: 'portable_architecture',
    title: '7-Dimension QA Gate & 70/20/10 Self-Learning Strategist',
    finding:
      'High-frequency generic posting dilutes brand authority and causes stale location or off-brand copy.',
    strategyChange:
      'Enforced a 7-dimension QA gate (Visual, Brand, Clarity, Platform, Technical UTM, Accessibility, Policy/Branch Safety) with 70% Exploit / 20% Iterate / 10% Explore allocation.',
    portableRule:
      'Always gate automated posts through a deterministic brand+policy validator before scheduling, and cap cadence to high-craft weekly slots.',
  },
  {
    version: 'v1.1',
    category: 'creative_design',
    title: 'Drive Media Proxy & Direct Deep-Linked Enrollment Forms',
    finding:
      'Random stock or disconnected landing pages lose conversion intent between social captions and website forms.',
    strategyChange:
      'Connected Aurium Media Google Drive via /api/ame/media/[driveFileId] and attached ?enquire=register&service=...&option=... deep links to every curated post.',
    portableRule:
      'Pair every creative asset from a curated media repository with a deep-linked form URL that auto-opens pre-filled conversion modals on arrival.',
  },
];

export async function ensureEvolutionPlaybookSeeded() {
  const prisma = getPrisma();
  const count = await prisma.ameEvolutionLog.count();
  if (count === 0) {
    await prisma.ameEvolutionLog.createMany({
      data: BASELINE_EVOLUTION_ENTRIES,
    });
  }
}

/**
 * Generates a brand-agnostic, portable Markdown playbook documenting the evolved AME
 * architecture, scoring formulas, QA rules, and chronological learnings so it can be
 * integrated into any other website.
 */
export async function buildPortableBlueprintMarkdown(): Promise<string> {
  await ensureEvolutionPlaybookSeeded();
  const prisma = getPrisma();
  const [logs, insights, settings] = await Promise.all([
    prisma.ameEvolutionLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.ameLearningInsight.findMany({
      orderBy: [{ liftPercent: 'desc' }, { updatedAt: 'desc' }],
      take: 20,
    }),
    prisma.ameSettings.findUnique({ where: { id: 'singleton' } }),
  ]);

  const lines: string[] = [
    '# Autonomous Marketing Engine (AME) — Portable Evolution Blueprint',
    '',
    `Generated: ${new Date().toISOString()}`,
    `Current Cadence: ${JSON.stringify(settings?.weeklyFrequency || {})}`,
    '',
    '## 1. Core Architecture (Drop-In Modules for Any Website)',
    '- **Brand Intelligence Sync (`brand-intelligence.ts`):** Crawls/indexes canonical site pages, verified locations, and conversion forms into `ame_brand_knowledge` & `ame_topics`.',
    '- **Curated Strategist (`strategist.ts`):** Maps each topic to a story blueprint, matched media asset, and deep-linked conversion form (`?enquire=register&option=...&utm_source=...`).',
    '- **7-Dimension QA Gate (`qa-gate.ts`):** Blocks stale locations, unapproved PII, restricted claims, raw SVGs on Meta, and missing canonical UTM links.',
    '- **Drive Media Proxy (`drive-vault.ts` + `/api/ame/media/[driveFileId]`):** Recursively indexes shared Drive folders and serves public HTTPS streams with `Range` support for Reels/TikTok/Feed APIs.',
    '- **Post-Publish Analytics & Weekly Audit (`analytics-learning.ts`):** Pulls platform engagement + real Postgres lead conversions, updates `ame_post_performance`, and revises topic `priorityScore` & upcoming drafts.',
    '- **Social Comments Inbox (`comments-inbox.ts`):** Syncs post comments, classifies intent (`lead` / `question` / `concern` / `positive`), drafts context-aware replies with direct form links, and posts replies via API.',
    '',
    '## 2. Composite Performance Formula',
    '```',
    'CompositeScore = 0.35 * min(100, ReachVelocity * 50)',
    '               + 0.40 * min(100, WeightedEngagement * 1000)',
    '               + 0.25 * min(100, TrafficAndConversions * 1200)',
    '```',
    '',
    '## 3. Chronological Evolution Log (System Self-Documentation)',
    ...logs.map(
      (l) =>
        `### [${l.version}] ${l.title} (${l.category} — ${l.createdAt.toISOString().slice(0, 10)})\n- **Finding:** ${l.finding}\n- **Strategy Revision:** ${l.strategyChange}\n- **Portable Rule:** ${l.portableRule}\n`
    ),
    '## 4. Proven Platform Insights',
    ...insights.map(
      (i) =>
        `- **${i.platform} (${i.category}: ${i.insightKey})** [${i.confidence}, lift ${i.liftPercent >= 0 ? '+' : ''}${i.liftPercent}%]: ${i.summary}`
    ),
  ];

  return lines.join('\n');
}
