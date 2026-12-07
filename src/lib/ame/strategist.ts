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

interface CuratedTopicBlueprint {
  hook: string;
  body: string;
  ctaText: string;
  formLabel: string;
  fallbackImage: string;
  driveFolderHints: string[];
}

const CURATED_TOPIC_BLUEPRINTS: Record<string, CuratedTopicBlueprint> = {
  'elite-squads-enrollment': {
    hook: 'Elite Squads Enrollment Open: High-Performance & International Tour Pathway (Ages 7+)',
    body: 'Designed for committed players ready for individualized developmental pacing (IDP), NextSportz TPR video evaluation, and European/Asian tournament preparation (Dana Cup, Norway Cup & Yangshuo Cup). Trials take place across Sinamangal and Shantinagar.',
    ctaText: 'Apply for Elite Squads Trials',
    formLabel: 'Elite Enrollment Form',
    fallbackImage: `${site.url}/images/tournament.jpg`,
    driveFolderHints: ['international', 'dana', 'scouting'],
  },
  'little-ballers-ages-3-5-kathmandu': {
    hook: 'Ages 3–5: Building Balance, Joy & Ball Confidence Before Rigid Drills',
    body: 'Every Little Baller has a ball at their feet all session long — learning agility, balance, coordination (ABCs), and teamwork through story-based games at our Sinamangal (Orchid Futsal) and Budhanilkantha (Pasikot) branches.',
    ctaText: 'Book a Little Ballers Trial',
    formLabel: 'Little Ballers Trial Form',
    fallbackImage: `${site.url}/images/little-ballers.jpg`,
    driveFolderHints: ['camp', 'little'],
  },
  'bust-mental-health-kids-nepal': {
    hook: 'Why Every Aurium Session Starts With Mindful Breathing (B.U.S.T. Framework)',
    body: 'Football is about more than footwork. Our B.U.S.T. routine (Breathing, Warm-Up, Stretching, Training) helps children aged 3–16 regulate nerves, build resilience, and carry calm focus from the pitch into school exams.',
    ctaText: 'Book a Trial Session',
    formLabel: 'Academy Trial & Wellbeing Form',
    fallbackImage: `${site.url}/images/academy.jpg`,
    driveFolderHints: ['camp', 'academy'],
  },
  'girls-football-dana-cup-pathway': {
    hook: 'Girls’ Football (Ages 6–16): From Kathmandu Valley Grounds to Dana Cup Europe',
    body: 'Building on the historic Aurium x Rato Bangala U14 Girls European Quarter-Final run at the Dana Cup in Denmark, our dedicated Girls Development squad trains Mon/Wed/Fri at Shantinagar Futsal — welcoming beginners and competitive players alike.',
    ctaText: 'Enroll in Girls’ Football',
    formLabel: 'Girls Development Enrollment Form',
    fallbackImage: `${site.url}/images/curated/prog-girls.webp`,
    driveFolderHints: ['dana', 'international', 'for website'],
  },
  'school-sportsed-pe-eca-partnerships': {
    hook: 'Aurium SportsEd: Turnkey School PE & ECA Football Coaching Across Kathmandu Valley',
    body: 'We partner with schools to deploy certified coaches, age-appropriate PE/ECA curricula, B.U.S.T. student wellbeing, and inter-school tournament pathways with full safeguarding standards.',
    ctaText: 'Request a School Partnership Proposal',
    formLabel: 'School Partnership Inquiry Form',
    fallbackImage: `${site.url}/images/school.jpg`,
    driveFolderHints: ['camp', 'international'],
  },
  'five-kathmandu-valley-hubs': {
    hook: 'Train Closer to Home: 5 Aurium Sports Branches Across Kathmandu & Bhaktapur',
    body: 'Choose your nearest branch: Sinamangal (Orchid Futsal), Shantinagar (Shantinagar Futsal), Sirutar (Countryside Recreation Center), Nikoshera (Dreams Sindhu Futsal), or Budhanilkantha (Pasikot). Morning, afternoon, and weekend cohorts for Ages 3–16.',
    ctaText: 'Book Your Nearest Branch Trial',
    formLabel: 'Branch Trial Booking Form',
    fallbackImage: `${site.url}/images/academy.jpg`,
    driveFolderHints: ['camp', 'for website'],
  },
  'nextsportz-tpr-player-cards': {
    hook: 'Tracking Real Growth Without Burnout: NextSportz TPR Digital Player Cards',
    body: 'Every Foundation (Ages 9–12) and Youth Development (Ages 13–16) player receives termly technical, physical, and tactical feedback via NextSportz TPR — keeping parents informed and young athletes motivated.',
    ctaText: 'Join Foundation / Youth Squads',
    formLabel: 'Squad Enrollment Form',
    fallbackImage: `${site.url}/images/academy.jpg`,
    driveFolderHints: ['international', 'camp'],
  },
  'goalkeeper-lab-sinamangal-kathmandu': {
    hook: 'Specialist Goalkeeper Lab (Ages 7–16) at Sinamangal — Reflexes, Angles & Distribution',
    body: 'Goalkeepers need dedicated coaching, not leftover shots at the end of practice. Our GK Lab at Orchid Futsal (Sinamangal) trains safe diving biomechanics, 1v1 angle narrowing, aerial command, and sweeper-keeper footwork.',
    ctaText: 'Book a Goalkeeper Trial',
    formLabel: 'Goalkeeper Lab Enrollment Form',
    fallbackImage: `${site.url}/images/academy.jpg`,
    driveFolderHints: ['camp', 'academy'],
  },
  'international-tournaments-dana-norway-cup': {
    hook: '2027 Denmark Tour Selection Trials & Camps — Road to Dana Cup & Norway Cup',
    body: 'Preparation starts early. Our seasonal training camps and international selection pathways equip U12, U14, and U16 boys and girls for European and Asian youth tournaments.',
    ctaText: 'Register for 2027 Tour Trials',
    formLabel: 'Tour & Camp Registration Form',
    fallbackImage: `${site.url}/images/tournament.jpg`,
    driveFolderHints: ['dana', 'international'],
  },
};

function buildPlatformNativeCaption(params: {
  platform: SocialPlatform;
  topicSlug: string;
  hook: string;
  topicTitle: string;
  audience: string;
  landingUrl: string;
  ctaText: string;
}): { caption: string; hashtags: string[] } {
  const blueprint = CURATED_TOPIC_BLUEPRINTS[params.topicSlug];
  const storyBody =
    blueprint?.body ||
    `Structured coaching for Ages 3–16 across our 5 branches in Sinamangal, Shantinagar, Sirutar, Nikoshera, and Budhanilkantha — combining technical mastery, B.U.S.T. wellbeing, and real match confidence.`;
  const formLabel = blueprint?.formLabel || params.ctaText;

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
      caption: `${params.hook}\n\n${storyBody}\n\nBranches: Sinamangal · Shantinagar · Sirutar · Nikoshera · Budhanilkantha.\nAudience: ${params.audience}.\n\n${formLabel}: ${params.landingUrl}`,
      hashtags: baseHashtags,
    };
  }

  if (params.platform === 'google_business') {
    return {
      caption: `${params.hook}\n\n${storyBody}\n\nBranches: Sinamangal (Orchid Futsal), Shantinagar (Shantinagar Futsal), Sirutar (Countryside Recreation Center), Nikoshera (Dreams Sindhu Futsal), and Budhanilkantha (Pasikot). WhatsApp +977-9828978044 or complete the ${formLabel}: ${params.landingUrl}`,
      hashtags: [],
    };
  }

  if (params.platform === 'instagram') {
    return {
      caption: `${params.hook}\n\n${storyBody}\n\n${formLabel} (opens directly): ${params.landingUrl}\nQuestions? WhatsApp +977-9828978044`,
      hashtags: baseHashtags,
    };
  }

  return {
    caption: `${params.hook}\n\n${storyBody}\n\n${formLabel}: ${params.landingUrl}\nWhatsApp: +977-9828978044`,
    hashtags: baseHashtags,
  };
}

/**
 * Generates / replenishes the rolling 30-day multi-platform content calendar.
 * Prioritizes curated quality (~8 posts/week ecosystem-wide) with exact enrollment
 * form links, verified 5 branches, and matched Aurium Media creatives.
 */
export async function generateRollingCalendar(
  daysAhead = 30,
  options?: { resetUnpublished?: boolean }
): Promise<{
  created: number;
  skippedExisting: number;
  clearedOld: number;
  qaPassedCount: number;
  bucketBreakdown: { EXPLOIT: number; ITERATE: number; EXPLORE: number };
}> {
  const prisma = getPrisma();
  let clearedOld = 0;

  if (options?.resetUnpublished) {
    const del = await prisma.ameContentCalendar.deleteMany({
      where: { state: { in: ['PLANNED', 'SCHEDULED', 'VALIDATING'] } },
    });
    clearedOld = del.count;
  }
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
      clearedOld,
      qaPassedCount: 0,
      bucketBreakdown: { EXPLOIT: 0, ITERATE: 0, EXPLORE: 0 },
    };
  }

  // Quality over quantity: curated cadence (~8 high-craft posts/week across platforms)
  const weeklyFreq = (settings?.weeklyFrequency || {
    facebook: 2,
    instagram: 2,
    tiktok: 1,
    youtube: 1,
    linkedin: 1,
    google_business: 1,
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

      const blueprint = CURATED_TOPIC_BLUEPRINTS[topic.slug];
      const hookText =
        blueprint?.hook || HOOK_STYLES[globalSlotIdx % HOOK_STYLES.length](topic.title);
      const ctaText = blueprint?.ctaText || campaign?.ctaText || 'Book a Free Trial';
      const utmCampaign = `${topic.slug.replace(/-/g, '_')}`;
      const landingUrl = buildUtmUrl({
        landingPath: topic.landingPath,
        utmSource: platform,
        utmCampaign,
        utmContent: `${allocationBucket.toLowerCase()}_${templateKey}`,
      });

      const { caption, hashtags } = buildPlatformNativeCaption({
        platform,
        topicSlug: topic.slug,
        hook: hookText,
        topicTitle: topic.title,
        audience: topic.targetAudience || 'Kathmandu & Bhaktapur families & schools',
        landingUrl,
        ctaText,
      });

      // Pick a matching real Drive asset from Aurium Media when available,
      // or fall back to the topic's curated academy photograph (never random stock).
      const isVideoPlacement = defaultMedia.format === 'SHORT_VIDEO';
      let matchedAsset: (typeof driveAssets)[number] | undefined;
      if (isVideoPlacement && driveVideos.length > 0) {
        matchedAsset = driveVideos[globalSlotIdx % driveVideos.length];
      } else if (!isVideoPlacement && driveImages.length > 0) {
        const hints = blueprint?.driveFolderHints || [];
        const folderMatched = driveImages.filter((img) => {
          const fn = img.folderName.toLowerCase();
          return hints.some((h) => fn.includes(h));
        });
        const pool = folderMatched.length > 0 ? folderMatched : driveImages;
        matchedAsset = pool[globalSlotIdx % pool.length];
      }

      const resolvedAssetUrl =
        matchedAsset?.publicUrl ||
        (!isVideoPlacement && blueprint?.fallbackImage) ||
        defaultMedia.sampleAsset;
      const resolvedMimeType =
        matchedAsset?.mimeType ||
        (!isVideoPlacement && blueprint?.fallbackImage ? 'image/jpeg' : defaultMedia.mimeType);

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

  return { created, skippedExisting, clearedOld, qaPassedCount, bucketBreakdown };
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
