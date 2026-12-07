import { getPrisma } from '@/lib/cms/prisma';
import { site } from '@/data/site';
import { buildUtmUrl } from './brand-intelligence';
import { BRAND_TEMPLATES, type BrandTemplateKey } from './media-studio';
import { evaluatePostQa } from './qa-gate';
import { sha256Hex } from './crypto';
import type { SocialPlatform } from '@prisma/client';

const PUBLISHING_PLATFORMS: SocialPlatform[] = [
  'facebook',
  'instagram',
  'tiktok',
  'youtube',
  'linkedin',
  'google_business',
];

const DEFAULT_PLACEMENTS_BY_PLATFORM: Record<
  string,
  { placement: string; format: string; sampleAsset: string; mimeType: string }
> = {
  facebook: {
    placement: 'facebook_square',
    format: 'IMAGE',
    sampleAsset: `${site.url}/brand/ame-samples/sample-feed-card-1080x1080.png`,
    mimeType: 'image/png',
  },
  instagram: {
    placement: 'instagram_square',
    format: 'IMAGE',
    sampleAsset: `${site.url}/brand/ame-samples/sample-feed-card-1080x1080.png`,
    mimeType: 'image/png',
  },
  tiktok: {
    placement: 'tiktok_vertical',
    format: 'SHORT_VIDEO',
    sampleAsset: `${site.url}/brand/ame-samples/sample-vertical-reel-1080x1920.mp4`,
    mimeType: 'video/mp4',
  },
  youtube: {
    placement: 'youtube_short',
    format: 'SHORT_VIDEO',
    sampleAsset: `${site.url}/brand/ame-samples/sample-vertical-reel-1080x1920.mp4`,
    mimeType: 'video/mp4',
  },
  linkedin: {
    placement: 'linkedin_square',
    format: 'IMAGE',
    sampleAsset: `${site.url}/brand/ame-samples/sample-feed-card-1080x1080.png`,
    mimeType: 'image/png',
  },
  google_business: {
    placement: 'gbp_update',
    format: 'IMAGE',
    sampleAsset: `${site.url}/brand/social-kit/gbp-showcase-1-youth-academy-1200x900.png`,
    mimeType: 'image/png',
  },
};

const HOOK_STYLES = [
  (topic: string) => `${topic}`,
  (topic: string) => `Parents in Kathmandu Valley: ${topic}`,
  (topic: string) => `Why structured youth football matters — ${topic}`,
  (topic: string) => `Inside The Aurium Academy: ${topic}`,
];

function buildPlatformNativeCaption(params: {
  platform: SocialPlatform;
  hook: string;
  topicTitle: string;
  audience: string;
  landingUrl: string;
  ctaText: string;
}): { caption: string; hashtags: string[] } {
  const baseHashtags =
    params.platform === 'google_business'
      ? []
      : params.platform === 'linkedin'
      ? ['#AuriumSports', '#YouthDevelopmentNepal', '#SportsEducation', '#Kathmandu']
      : [
          '#AuriumSports',
          '#TheAuriumAcademy',
          '#NepalFootball',
          '#KathmanduYouthFootball',
          '#BuildingMoreThanFootballers',
          '#BUSTWellbeing',
        ];

  if (params.platform === 'linkedin') {
    return {
      caption: `${params.hook}\n\nAt Aurium Sports (The Aurium Academy), we combine structured age-group football coaching (Ages 3–16), our B.U.S.T. mental wellbeing framework, and school SportsEd partnerships across 5 Kathmandu Valley hubs.\n\nDesigned for: ${params.audience}.\n\n${params.ctaText}: ${params.landingUrl}`,
      hashtags: baseHashtags,
    };
  }

  if (params.platform === 'google_business') {
    return {
      caption: `${params.hook}\n\nTrain with Aurium Sports across Sinamangal, Shantinagar, Sirutar, Nikoshera, and Budhanilkantha. Ages 3–16 welcome, including beginners. WhatsApp +977-9828978044 or visit ${params.landingUrl}`,
      hashtags: [],
    };
  }

  if (params.platform === 'instagram') {
    return {
      caption: `${params.hook}\n\nStructured coaching for Ages 3–16 across 5 Kathmandu Valley hubs — combining technical mastery, B.U.S.T. breathing & injury prevention, and real match confidence.\n\n${params.ctaText} via the link in bio or WhatsApp +977-9828978044.`,
      hashtags: baseHashtags,
    };
  }

  return {
    caption: `${params.hook}\n\nAurium Sports (The Aurium Academy) — structured youth football coaching (Ages 3–16), Girls’ Development, B.U.S.T. wellbeing, and international pathways across Kathmandu, Lalitpur & Bhaktapur.\n\n${params.ctaText}: ${params.landingUrl}`,
    hashtags: baseHashtags,
  };
}

/**
 * Generates / replenishes the rolling 30-day multi-platform content calendar.
 * Applies the 70% Exploit / 20% Iterate / 10% Explore self-learning allocation
 * driven by `ame_learning_insights` and `ame_post_performance`.
 */
export async function generateRollingCalendar(daysAhead = 30): Promise<{
  created: number;
  skippedExisting: number;
  qaPassedCount: number;
  bucketBreakdown: { EXPLOIT: number; ITERATE: number; EXPLORE: number };
}> {
  const prisma = getPrisma();
  const [settings, topics, insights, campaigns, runningExperiments, driveAssets] =
    await Promise.all([
      prisma.ameSettings.findUnique({ where: { id: 'singleton' } }),
      prisma.ameTopic.findMany({
        where: { isActive: true },
        orderBy: [{ priorityScore: 'desc' }, { usedCount: 'asc' }],
      }),
      prisma.ameLearningInsight.findMany({
        where: { appliedToStrategy: true },
        orderBy: { liftPercent: 'desc' },
      }),
      prisma.ameCampaign.findMany({ where: { status: 'active' } }),
      prisma.ameExperiment.findMany({ where: { status: 'running' } }),
      prisma.ameDriveAsset.findMany({
        where: { approvalState: 'approved' },
        orderBy: { createdAt: 'desc' },
        take: 250,
      }),
    ]);

  const driveVideos = driveAssets.filter((a) => a.mimeType.startsWith('video/') && a.publicUrl);
  const driveImages = driveAssets.filter((a) => a.mimeType.startsWith('image/') && a.publicUrl);

  if (topics.length === 0) {
    return {
      created: 0,
      skippedExisting: 0,
      qaPassedCount: 0,
      bucketBreakdown: { EXPLOIT: 0, ITERATE: 0, EXPLORE: 0 },
    };
  }

  const weeklyFreq = (settings?.weeklyFrequency || {
    facebook: 4,
    instagram: 4,
    tiktok: 3,
    youtube: 2,
    linkedin: 2,
    google_business: 2,
  }) as Record<string, number>;

  const postingWindows = (settings?.postingWindows || {
    facebook: ['07:30', '17:30'],
    instagram: ['08:00', '18:00'],
    tiktok: ['16:30', '19:30'],
    youtube: ['17:00', '19:00'],
    linkedin: ['09:00', '17:30'],
    google_business: ['10:00'],
  }) as Record<string, string[]>;

  let created = 0;
  let skippedExisting = 0;
  let qaPassedCount = 0;
  const bucketBreakdown = { EXPLOIT: 0, ITERATE: 0, EXPLORE: 0 };

  const now = new Date();
  let globalSlotIdx = 0;

  for (const platform of PUBLISHING_PLATFORMS) {
    const perWeek = Math.max(1, Number(weeklyFreq[platform] || 2));
    const targetSlots = Math.max(2, Math.round((perWeek * daysAhead) / 7));
    const dayStep = Math.max(1, Math.floor(daysAhead / targetSlots));
    const windows = postingWindows[platform] || ['10:00'];
    const defaultMedia = DEFAULT_PLACEMENTS_BY_PLATFORM[platform];

    // Check top winning insight for this platform (70% Exploit driver)
    const winningInsight = insights.find((i) => i.platform === platform);
    const activeExp = runningExperiments.find((e) => e.platform === platform);

    for (let i = 0; i < targetSlots; i++) {
      globalSlotIdx++;
      const dayOffset = 1 + i * dayStep;
      if (dayOffset > daysAhead) break;

      const slotDate = new Date(now.getTime() + dayOffset * 86400000);
      const [hh, mm] = (windows[i % windows.length] || '10:00').split(':').map(Number);
      // Store scheduled time aligned to Asia/Kathmandu (+05:45)
      const utcDate = new Date(
        Date.UTC(
          slotDate.getUTCFullYear(),
          slotDate.getUTCMonth(),
          slotDate.getUTCDate(),
          (hh || 10) - 5,
          (mm || 0) - 45,
          0
        )
      );

      // 70 / 20 / 10 self-learning allocation
      const mod10 = i % 10;
      const allocationBucket: 'EXPLOIT' | 'ITERATE' | 'EXPLORE' =
        mod10 < 7 ? 'EXPLOIT' : mod10 < 9 ? 'ITERATE' : 'EXPLORE';

      const topic = topics[(globalSlotIdx + i) % topics.length];
      const campaign = campaigns[i % Math.max(1, campaigns.length)] || null;
      const dateStamp = utcDate.toISOString().slice(0, 10);
      const idempotencyKey = sha256Hex(
        `${platform}:${dateStamp}:${topic.slug}:${allocationBucket}`
      ).slice(0, 32);

      const exists = await prisma.ameContentCalendar.findUnique({
        where: { idempotencyKey },
        select: { id: true },
      });
      if (exists) {
        skippedExisting++;
        continue;
      }

      const templateKey: BrandTemplateKey =
        allocationBucket === 'EXPLOIT' &&
        winningInsight?.category === 'template' &&
        BRAND_TEMPLATES.includes(winningInsight.insightKey as BrandTemplateKey)
          ? (winningInsight.insightKey as BrandTemplateKey)
          : BRAND_TEMPLATES[globalSlotIdx % BRAND_TEMPLATES.length];

      const hookFn = HOOK_STYLES[globalSlotIdx % HOOK_STYLES.length];
      const hookText = hookFn(topic.title);
      const ctaText = campaign?.ctaText || 'Book a Free Trial';
      const utmCampaign = campaign?.utmCampaign || 'aurium_evergreen';
      const landingUrl = buildUtmUrl({
        landingPath: topic.landingPath,
        utmSource: platform,
        utmCampaign,
        utmContent: `${allocationBucket.toLowerCase()}_${templateKey}`,
      });

      const { caption, hashtags } = buildPlatformNativeCaption({
        platform,
        hook: hookText,
        topicTitle: topic.title,
        audience: topic.targetAudience || 'Kathmandu Valley families & schools',
        landingUrl,
        ctaText,
      });

      // Pick a matching real Drive asset from Aurium Media when available
      const isVideoPlacement = defaultMedia.format === 'SHORT_VIDEO';
      let matchedAsset: (typeof driveAssets)[number] | undefined;
      if (isVideoPlacement && driveVideos.length > 0) {
        matchedAsset = driveVideos[globalSlotIdx % driveVideos.length];
      } else if (!isVideoPlacement && driveImages.length > 0) {
        const pillarLower = topic.pillar.toLowerCase();
        const folderMatched = driveImages.filter((img) => {
          const fn = img.folderName.toLowerCase();
          if (pillarLower.includes('girls') || pillarLower.includes('tournament')) {
            return fn.includes('international') || fn.includes('dana');
          }
          if (pillarLower.includes('camp') || pillarLower.includes('little')) {
            return fn.includes('camp');
          }
          return true;
        });
        const pool = folderMatched.length > 0 ? folderMatched : driveImages;
        matchedAsset = pool[globalSlotIdx % pool.length];
      }

      const resolvedAssetUrl = matchedAsset?.publicUrl || defaultMedia.sampleAsset;
      const resolvedMimeType = matchedAsset?.mimeType || defaultMedia.mimeType;

      const qa = evaluatePostQa({
        platform,
        placement: defaultMedia.placement,
        format: defaultMedia.format,
        hookText,
        caption,
        hashtags,
        landingUrl,
        assetUrl: resolvedAssetUrl,
        assetMimeType: resolvedMimeType,
      });

      await prisma.ameContentCalendar.create({
        data: {
          idempotencyKey,
          platform,
          placement: defaultMedia.placement,
          format: defaultMedia.format,
          state: qa.passed ? 'SCHEDULED' : 'VALIDATING',
          pillar: topic.pillar,
          topicSlug: topic.slug,
          campaignId: campaign?.id || null,
          experimentId: allocationBucket === 'ITERATE' ? activeExp?.id || null : null,
          variantLabel:
            allocationBucket === 'ITERATE' ? (i % 2 === 0 ? 'A' : 'B') : null,
          allocationBucket,
          hookText,
          caption,
          hashtags,
          ctaText,
          landingUrl,
          utmSource: platform,
          utmMedium: 'social',
          utmCampaign,
          utmContent: `${allocationBucket.toLowerCase()}_${templateKey}`,
          templateKey,
          assetUrl: resolvedAssetUrl,
          assetMimeType: resolvedMimeType,
          driveAssetId: matchedAsset?.id || null,
          qaScore: qa.overallScore,
          qaPassed: qa.passed,
          qaReport: qa as unknown as object,
          scheduledFor: utcDate,
        },
      });

      created++;
      bucketBreakdown[allocationBucket]++;
      if (qa.passed) qaPassedCount++;
    }
  }

  await prisma.ameAgentLog.create({
    data: {
      jobName: 'ame-replenish',
      level: 'info',
      status: 'ok',
      message: `Calendar replenish complete: ${created} scheduled (${qaPassedCount} passed 7D QA, ${skippedExisting} existing skipped).`,
      details: { created, skippedExisting, qaPassedCount, bucketBreakdown },
    },
  });

  return { created, skippedExisting, qaPassedCount, bucketBreakdown };
}

export type InteractivePostStyle = 'poll' | 'quiz' | 'qa' | 'challenge';

const INTERACTIVE_TEMPLATES: Record<
  InteractivePostStyle,
  {
    prefix: string;
    promptLine: string;
    ctaText: string;
  }
> = {
  poll: {
    prefix: 'PARENT POLL:',
    promptLine:
      'Vote in the comments: Which skill matters most for your young footballer this season — (A) First-Touch Mastery, (B) Match Confidence & Composure, or (C) Stamina & Speed?',
    ctaText: 'Vote & Book a Trial',
  },
  quiz: {
    prefix: 'ACADEMY QUIZ:',
    promptLine:
      'Quick Football Quiz: How many touches should a U-12 player aim for in a structured 90-minute training session? Drop your guess below!',
    ctaText: 'See the Answer & Train',
  },
  qa: {
    prefix: 'COACH Q&A:',
    promptLine:
      'Ask our certified coaching staff anything about Ages 3–16 development, Girls Football, or Goalkeeper training across Sinamangal, Shantinagar, Sirutar, Nikoshera & Budhanilkantha.',
    ctaText: 'Ask & Book a Free Trial',
  },
  challenge: {
    prefix: 'WEEKLY SKILL CHALLENGE:',
    promptLine:
      'Challenge your young athlete this week: 50 two-footed sole taps + 3 mindful B.U.S.T. breaths before every match. Comment "DONE" when completed!',
    ctaText: 'Join This Week’s Cohort',
  },
};

export async function createInteractivePostFromDriveAsset(params: {
  driveAssetId: string;
  platform: SocialPlatform;
  interactiveStyle: InteractivePostStyle;
  customHook?: string;
}): Promise<{
  ok: boolean;
  item?: unknown;
  error?: string;
}> {
  const prisma = getPrisma();
  const asset = await prisma.ameDriveAsset.findUnique({
    where: { id: params.driveAssetId },
  });
  if (!asset || !asset.publicUrl) {
    return { ok: false, error: 'Drive media asset not found or missing public URL.' };
  }

  const isVideo = asset.mimeType.startsWith('video/');
  const placement =
    params.platform === 'instagram'
      ? isVideo
        ? 'instagram_reel_story'
        : 'instagram_square'
      : params.platform === 'tiktok'
        ? 'tiktok_vertical'
        : params.platform === 'youtube'
          ? 'youtube_short'
          : params.platform === 'linkedin'
            ? 'linkedin_square'
            : 'facebook_square';
  const format = isVideo ? 'SHORT_VIDEO' : 'IMAGE';

  const tpl = INTERACTIVE_TEMPLATES[params.interactiveStyle];
  const folderLower = asset.folderName.toLowerCase();
  const landingPath = folderLower.includes('dana') || folderLower.includes('international')
    ? '/girls-football-academy-nepal'
    : folderLower.includes('camp')
      ? '/camps'
      : '/schedule';

  const landingUrl = buildUtmUrl({
    landingPath,
    utmSource: params.platform,
    utmCampaign: 'aurium_drive_interactive',
    utmContent: `${params.interactiveStyle}_${asset.id.slice(0, 8)}`,
  });

  const hookText =
    params.customHook?.trim() ||
    `${tpl.prefix} ${asset.folderName} — Real moments from Aurium Sports`;

  const caption = `${hookText}\n\n${tpl.promptLine}\n\nTrain with Aurium Sports across Sinamangal, Shantinagar, Sirutar, Nikoshera & Budhanilkantha (Ages 3–16). WhatsApp +977-9828978044 or visit ${landingUrl}`;
  const hashtags = [
    '#AuriumSports',
    '#TheAuriumAcademy',
    '#YouthFootballNepal',
    '#KathmanduFootball',
    '#FootballNepal',
  ];

  const qa = evaluatePostQa({
    platform: params.platform,
    placement,
    format,
    hookText,
    caption,
    hashtags,
    landingUrl,
    assetUrl: asset.publicUrl,
    assetMimeType: asset.mimeType,
  });

  const scheduledFor = new Date(Date.now() + 15 * 60 * 1000);
  const idempotencyKey = sha256Hex(
    `interactive:${params.platform}:${asset.id}:${Date.now()}`
  ).slice(0, 32);

  const created = await prisma.ameContentCalendar.create({
    data: {
      idempotencyKey,
      platform: params.platform,
      placement,
      format,
      state: qa.passed ? 'SCHEDULED' : 'VALIDATING',
      pillar: asset.folderName,
      topicSlug: `drive-${params.interactiveStyle}`,
      allocationBucket: 'EXPLOIT',
      hookText,
      caption,
      hashtags,
      ctaText: tpl.ctaText,
      landingUrl,
      utmSource: params.platform,
      utmMedium: 'social',
      utmCampaign: 'aurium_drive_interactive',
      utmContent: `${params.interactiveStyle}_${asset.id.slice(0, 8)}`,
      templateKey: 'kinetic_gold',
      assetUrl: asset.publicUrl,
      assetMimeType: asset.mimeType,
      driveAssetId: asset.id,
      qaScore: qa.overallScore,
      qaPassed: qa.passed,
      qaReport: qa as unknown as object,
      scheduledFor,
    },
  });

  await prisma.ameAgentLog.create({
    data: {
      jobName: 'drive-interactive-post',
      level: 'info',
      status: 'ok',
      message: `Created interactive ${params.interactiveStyle} post for ${params.platform} from ${asset.fileName}.`,
      details: { calendarItemId: created.id, driveAssetId: asset.id, qaScore: qa.overallScore },
    },
  });

  return { ok: true, item: created };
}
