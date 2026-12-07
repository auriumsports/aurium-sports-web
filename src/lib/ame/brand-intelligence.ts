import { site } from '@/data/site';
import { playerProgrammes } from '@/data/programmes';
import { trainingLocations } from '@/data/schedule';
import { localLandingList } from '@/data/local-landing';
import { parentGuides } from '@/data/guides';
import { services } from '@/data/services';
import { getPrisma } from '@/lib/cms/prisma';
import { sha256Hex } from './crypto';
import type { SocialPlatform } from '@prisma/client';

export const AURIUM_BRAND_GUIDELINES = {
  brandName: site.name,
  academyName: site.academyName,
  legalName: site.legalName,
  canonicalUrl: site.url,
  handle: site.socialHandle,
  email: site.email,
  secondaryEmail: site.secondaryEmail,
  phone: site.phone,
  address: site.address,
  founder: 'Diwas Agasti (Founder & Sports Director)',
  logoPath: '/images/logo-512.png',
  palette: {
    deepPitchInk: '#0B1210',
    auriumGold: '#FBC108',
    deepGold: '#C99700',
    warmChalk: '#F5F4EF',
    pureWhite: '#FFFFFF',
    mutedSlate: '#5B6470',
    borderHairline: '#E5E3DB',
  },
  typography: {
    display: 'Barlow Condensed (700/800, uppercase, tight tracking)',
    body: 'Manrope (400/600/700)',
    editorialAccent: 'Fraunces Italic',
  },
  voiceAndTone:
    'Warm, disciplined, parent-trustworthy, youth-empowering, and grounded in European-inspired sports science. Never boastful, never clickbait, never pressuring young children.',
  approvedClaims: [
    'Structured youth football coaching for boys and girls aged 3 to 16 in Kathmandu Valley, Nepal.',
    '5 active Kathmandu Valley training branches: Sinamangal (Orchid Futsal), Shantinagar (Shantinagar Futsal), Sirutar (Countryside Recreation Center), Nikoshera (Dreams Sindhu Futsal), and Budhanilkantha (Pasikot).',
    'Signature B.U.S.T. (Breathing, Warm-Up, Stretching, Training) sports mental wellbeing and injury-prevention model.',
    'Dedicated Girls Development Programme (Ages 6–16); Aurium x Rato Bangala U14 Girls reached the 2025 Dana Cup European Quarter-Finals in Denmark.',
    'Aurium SportsEd turnkey school PE and football ECA partnerships across Kathmandu Valley.',
    'NextSportz TPR Digital Player Cards integrated across Foundation, Youth Development, Elite squads, and Aurium Mini League.',
    'International tournament pathways including Dana Cup (Denmark), Norway Cup (Norway), Yangshuo Cup (China), and Gothia Cup (Sweden).',
  ],
  restrictedClaims: [
    'Never guarantee professional contracts, national team selection, or overseas scholarships.',
    'Never fabricate player counts, win percentages, Google review counts, or fake parent testimonials.',
    'Never conflate Aurium Sports (The Aurium Academy Pvt. Ltd.) with Aurium Football Club or NextSportz as the same legal entity.',
    'Never publish personal phone numbers, home addresses, or identifying medical info of minors.',
  ],
} as const;

export const DEFAULT_AME_SETTINGS = {
  autonomousEnabled: false,
  emergencyPaused: false,
  aiMode: 'LOCAL_FIRST',
  monthlyAiBudgetUsd: 0,
  monthlyAiSpendUsd: 0,
  timezone: 'Asia/Kathmandu',
  minQueueDepth: 14,
  weeklyFrequency: {
    facebook: 5,
    instagram: 5,
    tiktok: 4,
    youtube: 3,
    linkedin: 3,
    google_business: 2,
  },
  pillarAllocation: {
    youth_development: 30,
    mental_health_bust: 20,
    girls_football: 20,
    school_sportsed: 15,
    tournaments_global: 15,
  },
  postingWindows: {
    facebook: ['07:30', '17:30', '20:00'],
    instagram: ['08:00', '18:00', '20:30'],
    tiktok: ['16:30', '19:30', '21:00'],
    youtube: ['17:00', '19:00'],
    linkedin: ['09:00', '13:00', '17:30'],
    google_business: ['10:00', '16:00'],
  },
  safetyRules: {
    approvedClaims: AURIUM_BRAND_GUIDELINES.approvedClaims,
    restrictedClaims: AURIUM_BRAND_GUIDELINES.restrictedClaims,
    requireQaScoreMin: 80,
    blockPii: true,
    requireUtmTracking: true,
  },
  brandGuidelines: AURIUM_BRAND_GUIDELINES,
};

export interface CrawledPageSnapshot {
  path: string;
  url: string;
  title: string;
  description: string;
  category: string;
  valueProps: string[];
  faqs: Array<{ question: string; answer: string }>;
  contentHash: string;
}

export function buildPublicSiteMapSnapshots(): CrawledPageSnapshot[] {
  const snapshots: Array<Omit<CrawledPageSnapshot, 'contentHash'>> = [
    {
      path: '/',
      url: site.url,
      title: 'Football Academy in Kathmandu, Nepal | Aurium Sports',
      description: site.description,
      category: 'core',
      valueProps: [...AURIUM_BRAND_GUIDELINES.approvedClaims.slice(0, 4)],
      faqs: [],
    },
    {
      path: '/programs',
      url: `${site.url}/programs`,
      title: 'Youth Football Programmes (Ages 3–16) | The Aurium Academy',
      description:
        '7 structured youth football cohorts from Little Ballers (3–5) to Youth Development (13–16), Goalkeeper Academy, Girls Development, and Invite-Only Elite.',
      category: 'program',
      valueProps: playerProgrammes.map((p) => `${p.name} (${p.ageBadge}): ${p.tagline}`),
      faqs: [],
    },
    {
      path: '/schedule',
      url: `${site.url}/schedule`,
      title: 'Kathmandu Valley Training Schedule & 5 Verified Grounds',
      description:
        'Find morning, afternoon, and weekend football cohorts across Sinamangal, Shantinagar, Sirutar, Nikoshera, and Budhanilkantha.',
      category: 'location',
      valueProps: trainingLocations.map((l) => `${l.name} (${l.city})`),
      faqs: [],
    },
    {
      path: '/mental-health',
      url: `${site.url}/mental-health`,
      title: 'Sports for Mental Health & B.U.S.T. Wellbeing Framework',
      description:
        'How Aurium Sports integrates Breathing, Warm-Up, Stretching, and Training drills to build emotional composure and resilience in kids.',
      category: 'wellbeing',
      valueProps: [
        'B — Mindful Nasal Breathing before high-tempo play',
        'U — Dynamic Warm-Up & neuromuscular readiness',
        'S — Growth-plate-safe Stretching & ACL protection',
        'T — Constructive Training & post-session reflection circles',
      ],
      faqs: [],
    },
    {
      path: '/tournaments',
      url: `${site.url}/tournaments`,
      title: 'Youth Football Tournaments in Nepal | Aurium Mini League & AIC',
      description:
        'Aurium Mini League (U-8 to U-16), Aurium International Cup, and corporate AIC Titans Cup with NextSportz match statistics.',
      category: 'tournament',
      valueProps: [
        'Aurium Mini League (U-8, U-10, U-12, U-14, U-16)',
        'Aurium International Cup cross-border invitational',
        'AIC Titans Cup corporate banking championship',
      ],
      faqs: [],
    },
    {
      path: '/camps',
      url: `${site.url}/camps`,
      title: 'Holiday Football & Sports Camps in Kathmandu | Aurium Sports',
      description:
        'Seasonal Winter, Spring, Summer, and Dashain multi-sport holiday camps across Kathmandu Valley.',
      category: 'camp',
      valueProps: ['Winter, Spring, Summer & Dashain Holiday Camps for Ages 3–16'],
      faqs: [],
    },
    {
      path: '/aurium-arena',
      url: `${site.url}/aurium-arena`,
      title: 'Aurium Arena — 7v7 Turf Football & Spectator Infrastructure in Pasikot',
      description:
        'Commercial 7v7 artificial turf arena, ~260 spectator grandstand seats, and elevated glass restaurant overlooking the pitch in Pasikot, Kathmandu.',
      category: 'infrastructure',
      valueProps: [
        '130 ft × 95 ft FIFA-grade 50mm monofilament artificial turf',
        '260-seat North & East 3-tier grandstands',
        'Elevated glass restaurant & 6-camera broadcast pre-wiring',
      ],
      faqs: [],
    },
  ];

  // Add all 6 Local SEO landing pages
  for (const lp of localLandingList) {
    snapshots.push({
      path: lp.route,
      url: `${site.url}${lp.route}`,
      title: lp.seoTitle,
      description: lp.seoDescription,
      category: 'local_seo',
      valueProps: lp.highlights.map((h) => h.title),
      faqs: lp.faqs,
    });
  }

  // Add all 7 programme detail pages
  for (const prog of playerProgrammes) {
    snapshots.push({
      path: `/programs/${prog.id}`,
      url: `${site.url}/programs/${prog.id}`,
      title: prog.seoTitle,
      description: prog.seoDescription,
      category: 'program',
      valueProps: prog.outcomes,
      faqs: prog.faqs,
    });
  }

  // Add all 3 parent guide pages
  for (const guide of parentGuides) {
    snapshots.push({
      path: `/guides/${guide.slug}`,
      url: `${site.url}/guides/${guide.slug}`,
      title: guide.seoTitle,
      description: guide.seoDescription,
      category: 'guide',
      valueProps: guide.sections.map((s) => s.heading),
      faqs: guide.faqs,
    });
  }

  // Add key services
  for (const svc of services.slice(0, 6)) {
    snapshots.push({
      path: `/services/${svc.slug}`,
      url: `${site.url}/services/${svc.slug}`,
      title: svc.seoTitle || `${svc.name} | Aurium Sports`,
      description: svc.seoDescription || svc.summary,
      category: 'service',
      valueProps: svc.highlights.map((h) => h.title),
      faqs: [],
    });
  }

  return snapshots.map((item) => ({
    ...item,
    contentHash: sha256Hex(
      JSON.stringify({
        path: item.path,
        title: item.title,
        description: item.description,
        valueProps: item.valueProps,
      })
    ),
  }));
}

export const INITIAL_AME_TOPICS = [
  {
    slug: 'elite-squads-enrollment',
    title: 'Elite Squads Enrollment: Invite-Only High-Performance & International Tour Preparation',
    topicType: 'GEO_ENTITY',
    pillar: 'elite_squads',
    landingPath: '/programs/elite-invite-only?enquire=register&service=academy&option=Elite+%E2%80%94+Invite+Only',
    targetAudience: 'High-potential players (Ages 7–16) & parents across Sinamangal, Shantinagar, Sirutar, Nikoshera & Budhanilkantha',
    keywords: ['Elite football academy Nepal', 'Aurium Elite squad enrollment', 'Dana Cup trials Nepal'],
    priorityScore: 97,
  },
  {
    slug: 'little-ballers-ages-3-5-kathmandu',
    title: 'Why Ages 3–5 Should Focus on ABCs (Agility, Balance, Coordination) Before Rigid Drills',
    topicType: 'AEO_QUESTION',
    pillar: 'youth_development',
    landingPath: '/programs/little-ballers?enquire=register&service=academy&option=Little+Ballers+%28Ages+3%E2%80%935%29',
    targetAudience: 'Parents of toddlers (Ages 3–5) in Sinamangal & Budhanilkantha',
    keywords: ['Little Ballers Kathmandu', 'football classes 4 year old Nepal', 'kids sports Sinamangal Budhanilkantha'],
    priorityScore: 92,
  },
  {
    slug: 'bust-mental-health-kids-nepal',
    title: 'How the B.U.S.T. Breathing Routine Helps Young Footballers Stay Calm Under Exam & Match Pressure',
    topicType: 'AEO_QUESTION',
    pillar: 'mental_health_bust',
    landingPath: '/mental-health?enquire=register&service=academy&option=B.U.S.T.+Trial+Session',
    targetAudience: 'Parents & school counselors across Kathmandu & Bhaktapur',
    keywords: ['sports mental health kids Nepal', 'B.U.S.T. framework Aurium', 'screen free activities Kathmandu'],
    priorityScore: 90,
  },
  {
    slug: 'girls-football-dana-cup-pathway',
    title: 'Girls’ Football in Nepal: From Shantinagar & Valley Grounds to the Dana Cup European Quarter-Finals',
    topicType: 'GEO_ENTITY',
    pillar: 'girls_football',
    landingPath: '/girls-football-academy-nepal?enquire=register&service=academy&option=Girls+Development+%28Ages+6%E2%80%9316%29',
    targetAudience: 'Parents of girls aged 6–16 in Kathmandu & Bhaktapur',
    keywords: ['girls football academy Nepal', 'Dana Cup Nepal girls', 'Shantinagar girls football'],
    priorityScore: 95,
  },
  {
    slug: 'school-sportsed-pe-eca-partnerships',
    title: 'How Aurium SportsEd Turns School PE & Football ECA Into Structured Character Development',
    topicType: 'SEO_CLUSTER',
    pillar: 'school_sportsed',
    landingPath: '/school-sports-partnerships-nepal?enquire=partner&service=school-programs&option=Aurium+SportsEd',
    targetAudience: 'School principals & ECA coordinators across Nepal',
    keywords: ['school sports partnerships Nepal', 'Aurium SportsEd', 'school football coaching Kathmandu'],
    priorityScore: 88,
  },
  {
    slug: 'five-kathmandu-valley-hubs',
    title: 'Find Your Nearest Aurium Sports Branch: Sinamangal, Shantinagar, Sirutar, Nikoshera & Budhanilkantha',
    topicType: 'GEO_ENTITY',
    pillar: 'youth_development',
    landingPath: '/schedule?enquire=register&service=academy&option=Trial+Session',
    targetAudience: 'Kathmandu & Bhaktapur parents',
    keywords: ['football academy Sinamangal Shantinagar', 'football academy Sirutar Nikoshera', 'football academy Budhanilkantha'],
    priorityScore: 94,
  },
  {
    slug: 'nextsportz-tpr-player-cards',
    title: 'Transparent Youth Progress: How NextSportz TPR Digital Player Cards Keep Kids Motivated Without Burnout',
    topicType: 'SEO_CLUSTER',
    pillar: 'tournaments_global',
    landingPath: '/youth-football-analytics-nextsportz?enquire=register&service=academy&option=Foundation+%28Ages+9%E2%80%9312%29',
    targetAudience: 'Parents of U-10 to U-16 footballers',
    keywords: ['NextSportz TPR Nepal', 'youth football analytics Nepal', 'Aurium Mini League'],
    priorityScore: 86,
  },
  {
    slug: 'goalkeeper-lab-sinamangal-kathmandu',
    title: 'Inside Sinamangal’s Specialist Goalkeeper Lab: Safe Diving, 1v1 Angles & Sweeper-Keeper Footwork',
    topicType: 'SEO_CLUSTER',
    pillar: 'youth_development',
    landingPath: '/programs/goalkeeper-academy?enquire=register&service=academy&option=Goalkeeper+%28Ages+7%E2%80%9316%29',
    targetAudience: 'Youth goalkeepers aged 7–16 in Kathmandu Valley',
    keywords: ['goalkeeper training Kathmandu', 'GK academy Nepal', 'Sinamangal football'],
    priorityScore: 85,
  },
  {
    slug: 'international-tournaments-dana-norway-cup',
    title: '2027 Denmark Tour Trials & Camps: Roadmap for Nepalese Youth Players Heading to Dana Cup & Norway Cup',
    topicType: 'AEO_QUESTION',
    pillar: 'tournaments_global',
    landingPath: '/camps?enquire=register&service=training-camps&option=2027+Denmark+Tour+Selection+Trials',
    targetAudience: 'Competitive youth players & parents across Nepal',
    keywords: ['Dana Cup Nepal', 'Norway Cup Nepal youth football', 'Aurium Denmark trials'],
    priorityScore: 93,
  },
];

export const PLATFORM_CAPABILITY_MATRIX: Array<{
  platform: SocialPlatform;
  supportsImage: boolean;
  supportsCarousel: boolean;
  supportsShortVideo: boolean;
  supportsDirectPost: boolean;
  supportsLinkInCaption: boolean;
  maxCaptionChars: number;
  maxHashtags: number;
  placements: string[];
  notes: string;
}> = [
  {
    platform: 'facebook',
    supportsImage: true,
    supportsCarousel: true,
    supportsShortVideo: true,
    supportsDirectPost: true,
    supportsLinkInCaption: true,
    maxCaptionChars: 2000,
    maxHashtags: 8,
    placements: ['facebook_square', 'facebook_landscape', 'instagram_reel_story'],
    notes: 'Requires business_management + pages_manage_posts + rasterized PNG/JPG URL.',
  },
  {
    platform: 'instagram',
    supportsImage: true,
    supportsCarousel: true,
    supportsShortVideo: true,
    supportsDirectPost: true,
    supportsLinkInCaption: false,
    maxCaptionChars: 2200,
    maxHashtags: 15,
    placements: ['instagram_square', 'instagram_portrait', 'instagram_reel_story'],
    notes: 'Requires IG Business linked to FB Page + rasterized HTTPS PNG/JPG or MP4.',
  },
  {
    platform: 'tiktok',
    supportsImage: false,
    supportsCarousel: true,
    supportsShortVideo: true,
    supportsDirectPost: false,
    supportsLinkInCaption: false,
    maxCaptionChars: 2200,
    maxHashtags: 8,
    placements: ['tiktok_vertical'],
    notes: 'Defaults to Inbox/Draft upload until TikTok Content Posting API audit approves Direct Post.',
  },
  {
    platform: 'youtube',
    supportsImage: false,
    supportsCarousel: false,
    supportsShortVideo: true,
    supportsDirectPost: true,
    supportsLinkInCaption: true,
    maxCaptionChars: 5000,
    maxHashtags: 10,
    placements: ['youtube_short', 'youtube_thumbnail'],
    notes: 'Resumable MP4 upload for 9:16 Shorts via shared Google OAuth refresh token.',
  },
  {
    platform: 'linkedin',
    supportsImage: true,
    supportsCarousel: true,
    supportsShortVideo: true,
    supportsDirectPost: true,
    supportsLinkInCaption: true,
    maxCaptionChars: 3000,
    maxHashtags: 5,
    placements: ['linkedin_square', 'linkedin_portrait', 'linkedin_landscape'],
    notes: 'Supports member posting (w_member_social) immediately; org posting once Community Management API is approved.',
  },
  {
    platform: 'google_business',
    supportsImage: true,
    supportsCarousel: false,
    supportsShortVideo: false,
    supportsDirectPost: true,
    supportsLinkInCaption: true,
    maxCaptionChars: 1500,
    maxHashtags: 0,
    placements: ['gbp_update', 'gbp_cover'],
    notes: 'Local Updates & Offers with CTA button (LEARN_MORE / BOOK) via shared Google OAuth.',
  },
  {
    platform: 'google_drive',
    supportsImage: true,
    supportsCarousel: false,
    supportsShortVideo: true,
    supportsDirectPost: false,
    supportsLinkInCaption: false,
    maxCaptionChars: 0,
    maxHashtags: 0,
    placements: [],
    notes: '10-folder Asset Vault using supportsAllDrives=true&includeItemsFromAllDrives=true.',
  },
];

export function buildUtmUrl(params: {
  landingPath: string;
  utmSource: string;
  utmCampaign: string;
  utmContent?: string;
}): string {
  const base = params.landingPath.startsWith('http')
    ? params.landingPath
    : `${site.url}${params.landingPath}`;
  const url = new URL(base);
  url.searchParams.set('utm_source', params.utmSource);
  url.searchParams.set('utm_medium', 'social');
  url.searchParams.set('utm_campaign', params.utmCampaign);
  if (params.utmContent) url.searchParams.set('utm_content', params.utmContent);
  return url.toString();
}

export async function syncBrandIntelligenceToDb() {
  const prisma = getPrisma();

  // 1. Upsert singleton AME Settings
  await prisma.ameSettings.upsert({
    where: { id: 'singleton' },
    create: {
      id: 'singleton',
      ...DEFAULT_AME_SETTINGS,
    },
    update: {
      brandGuidelines: AURIUM_BRAND_GUIDELINES,
      safetyRules: DEFAULT_AME_SETTINGS.safetyRules,
    },
  });

  // 2. Crawl & upsert all public pages with SHA-256 delta detection
  const snapshots = buildPublicSiteMapSnapshots();
  let changedPages = 0;

  for (const snap of snapshots) {
    const existing = await prisma.ameBrandKnowledge.findUnique({
      where: { path: snap.path },
      select: { contentHash: true },
    });
    if (!existing || existing.contentHash !== snap.contentHash) {
      changedPages++;
    }
    await prisma.ameBrandKnowledge.upsert({
      where: { path: snap.path },
      create: {
        path: snap.path,
        url: snap.url,
        title: snap.title,
        description: snap.description,
        category: snap.category,
        valueProps: snap.valueProps,
        faqs: snap.faqs,
        contentHash: snap.contentHash,
        lastCrawled: new Date(),
      },
      update: {
        url: snap.url,
        title: snap.title,
        description: snap.description,
        category: snap.category,
        valueProps: snap.valueProps,
        faqs: snap.faqs,
        contentHash: snap.contentHash,
        lastCrawled: new Date(),
      },
    });
  }

  // 3. Upsert SEO / AEO / GEO Topics & deactivate stale topics
  const validSlugs = INITIAL_AME_TOPICS.map((t) => t.slug);
  await prisma.ameTopic.updateMany({
    where: { slug: { notIn: validSlugs }, isActive: true },
    data: { isActive: false },
  });

  for (const topic of INITIAL_AME_TOPICS) {
    await prisma.ameTopic.upsert({
      where: { slug: topic.slug },
      create: topic,
      update: {
        title: topic.title,
        topicType: topic.topicType,
        pillar: topic.pillar,
        landingPath: topic.landingPath,
        targetAudience: topic.targetAudience,
        keywords: topic.keywords,
        priorityScore: topic.priorityScore,
      },
    });
  }

  // 4. Upsert Platform Capabilities Matrix
  for (const cap of PLATFORM_CAPABILITY_MATRIX) {
    await prisma.amePlatformCapability.upsert({
      where: { platform: cap.platform },
      create: cap,
      update: {
        supportsImage: cap.supportsImage,
        supportsCarousel: cap.supportsCarousel,
        supportsShortVideo: cap.supportsShortVideo,
        supportsDirectPost: cap.supportsDirectPost,
        supportsLinkInCaption: cap.supportsLinkInCaption,
        maxCaptionChars: cap.maxCaptionChars,
        maxHashtags: cap.maxHashtags,
        placements: cap.placements,
        notes: cap.notes,
      },
    });
  }

  // 5. Ensure starter evergreen campaigns exist & keep branch copy current
  const existingCampaignCount = await prisma.ameCampaign.count();
  if (existingCampaignCount === 0) {
    await prisma.ameCampaign.createMany({
      data: [
        {
          name: 'Kathmandu Valley Youth Academy Enrollment (Ages 3–16)',
          objective: 'Free Trial Bookings across Sinamangal, Shantinagar, Sirutar, Nikoshera & Budhanilkantha',
          audience: 'Parents in Kathmandu & Bhaktapur',
          landingPath: '/schedule?enquire=register&service=academy&option=Trial+Session',
          ctaText: 'Book a Free Trial',
          primaryKpi: 'trial_bookings',
          utmCampaign: 'valley_academy_enrollment',
        },
        {
          name: 'Girls’ Football Development & Global Pathway',
          objective: 'Girls Cohort Growth (Ages 6–16)',
          audience: 'Parents of girls in Kathmandu & Bhaktapur',
          landingPath: '/girls-football-academy-nepal?enquire=register&service=academy&option=Girls+Development+%28Ages+6%E2%80%9316%29',
          ctaText: 'Join Girls’ Football',
          primaryKpi: 'girls_trials',
          utmCampaign: 'girls_football_nepal',
        },
        {
          name: 'Aurium SportsEd — School PE & ECA Partnerships',
          objective: 'School Principal & Coordinator Leads',
          audience: 'Schools across Kathmandu Valley & Nepal',
          landingPath: '/school-sports-partnerships-nepal?enquire=partner&service=school-programs&option=Aurium+SportsEd',
          ctaText: 'Request School Proposal',
          primaryKpi: 'school_leads',
          utmCampaign: 'aurium_sportsed_schools',
        },
      ],
    });
  } else {
    await prisma.ameCampaign.updateMany({
      where: { utmCampaign: 'valley_academy_enrollment' },
      data: {
        objective: 'Free Trial Bookings across Sinamangal, Shantinagar, Sirutar, Nikoshera & Budhanilkantha',
        audience: 'Parents in Kathmandu & Bhaktapur',
        landingPath: '/schedule?enquire=register&service=academy&option=Trial+Session',
      },
    });
  }

  await prisma.ameAgentLog.create({
    data: {
      jobName: 'brand-crawl',
      level: 'info',
      status: 'ok',
      message: `Synced ${snapshots.length} public pages (${changedPages} changed), ${INITIAL_AME_TOPICS.length} SEO/AEO/GEO topics, and ${PLATFORM_CAPABILITY_MATRIX.length} platform capability profiles.`,
      details: { totalPages: snapshots.length, changedPages },
    },
  });

  return {
    totalPages: snapshots.length,
    changedPages,
    topicsCount: INITIAL_AME_TOPICS.length,
    capabilitiesCount: PLATFORM_CAPABILITY_MATRIX.length,
  };
}
