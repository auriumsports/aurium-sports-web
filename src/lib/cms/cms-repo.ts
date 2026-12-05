import fs from "fs";
import path from "path";

export type CmsPublishStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "SCHEDULED"
  | "PUBLISHED"
  | "PAUSED"
  | "EXPIRED"
  | "ARCHIVED";

export type CmsPriority = "CRITICAL" | "HIGH" | "NORMAL" | "LOW";
export type PopupFrequency = "ONCE_PER_SESSION" | "ONCE_PER_DAY" | "ONCE_PER_CAMPAIGN" | "EVERY_VISIT";
export type PopupStyle = "IMAGE_ONLY" | "IMAGE_WITH_TEXT" | "IMAGE_WITH_CTA" | "TEXT_FIRST" | "FULL_WIDTH" | "COMPACT_MODAL";

export interface PlacementDefinition {
  code: string;
  name: string;
  websiteLocation: string;
  recommendedRatio: string;
  recommendedDims: string;
  supportsDesktop: boolean;
  supportsMobile: boolean;
  supportsRotation: boolean;
  maxConcurrentActive: number;
  description: string;
}

export interface MediaAssetItem {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  kind: "IMAGE" | "VIDEO" | "LOGO" | "DOCUMENT" | "BANNER_TEMPLATE";
  sizeBytes: number;
  category: string;
  tags: string[];
  altText: string;
  caption: string;
  uploadedBy: string;
  createdAt: string;
}

export interface CampaignItem {
  id: string;
  name: string;
  referenceCode: string;
  category: string;
  objective: string;
  shortDescription: string;
  headline: string;
  subheadline: string;
  supportingText: string;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText: string;
  secondaryCtaUrl: string;
  disclaimer: string;
  targetAudience: string;
  priority: CmsPriority;
  status: CmsPublishStatus;
  startAt: string | null;
  endAt: string | null;
  timezone: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  popupImageUrl: string;
  placements: string[]; // Placement codes e.g. ["PLACEMENT_A", "PLACEMENT_B"]
  targetPages: string[]; // e.g. ["/", "/programs", "/tournaments"]
  popupStyle: PopupStyle;
  popupDelaySec: number;
  popupFrequency: PopupFrequency;
  badgeText: string;
  ownerEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoticeItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: string;
  coverImageUrl: string;
  attachmentUrl: string;
  ctaText: string;
  ctaUrl: string;
  priority: CmsPriority;
  isUrgent: boolean;
  isFeatured: boolean;
  showInPopup: boolean;
  showInStrip: boolean;
  showInBanner: boolean;
  showOnBoard: boolean;
  targetPages: string[];
  status: CmsPublishStatus;
  publishAt: string | null;
  expireAt: string | null;
  timezone: string;
  authorEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsBucket {
  key: string; // campaignId|placementCode|date|device
  campaignId: string;
  campaignName: string;
  placementCode: string;
  date: string; // YYYY-MM-DD
  device: "desktop" | "mobile";
  impressions: number;
  clicks: number;
  ctaClicks: number;
  popupDismissals: number;
  attributedLeads: number;
}

export interface CmsContentStore {
  campaigns: CampaignItem[];
  notices: NoticeItem[];
  media: MediaAssetItem[];
  analytics: AnalyticsBucket[];
  campaignCategories: string[];
  noticeCategories: string[];
  updatedAt: string;
}

export const WEBSITE_PLACEMENTS: PlacementDefinition[] = [
  {
    code: "PLACEMENT_A",
    name: "Homepage Hero Promotional Banner",
    websiteLocation: "Homepage (/) — Immediately below Hero",
    recommendedRatio: "16:9 or 2.2:1",
    recommendedDims: "1600×720px (Desktop) / 1080×1350px (Mobile)",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 4,
    description: "High-priority banner for international tours, flagship programs, camps & major partnerships.",
  },
  {
    code: "PLACEMENT_B",
    name: "Homepage Announcement Popup",
    websiteLocation: "Homepage (/) — Delayed Modal Overlay",
    recommendedRatio: "4:5 or 3:4",
    recommendedDims: "1080×1350px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: false,
    maxConcurrentActive: 1,
    description: "Configurable delayed popup with frequency cap (default: once/day). Never shows two popups at once.",
  },
  {
    code: "PLACEMENT_C",
    name: "Homepage Promotional Cards",
    websiteLocation: "Homepage (/) — Dynamic Promo Grid",
    recommendedRatio: "4:3",
    recommendedDims: "1200×900px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 6,
    description: "Dynamic promotional cards for admissions, international tours, girls' football & camps.",
  },
  {
    code: "PLACEMENT_D",
    name: "Mid-Page Promotional Banner",
    websiteLocation: "Homepage (/) — Mid-Page Band",
    recommendedRatio: "16:5",
    recommendedDims: "1600×500px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 2,
    description: "Wide editorial promotional banner positioned between homepage storytelling sections.",
  },
  {
    code: "PLACEMENT_E",
    name: "Website Notice Strip",
    websiteLocation: "Global Header — Slim Top Announcement Strip",
    recommendedRatio: "5:1 (Text + CTA)",
    recommendedDims: "Text-first bar (max 110 chars)",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: false,
    maxConcurrentActive: 1,
    description: "Dismissible top announcement strip for urgent deadlines, camp registrations & branch openings.",
  },
  {
    code: "PLACEMENT_F",
    name: "Tournament Calendar Promotional Banner",
    websiteLocation: "Tournament Page (/tournaments)",
    recommendedRatio: "16:5",
    recommendedDims: "1400×440px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 2,
    description: "Clearly labeled Aurium promotional slot on the tournaments directory.",
  },
  {
    code: "PLACEMENT_G",
    name: "Tournament Detail Contextual CTA",
    websiteLocation: "Tournament Detail Pages",
    recommendedRatio: "16:5",
    recommendedDims: "1200×400px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: false,
    maxConcurrentActive: 1,
    description: "Contextual Aurium international tour assistance block.",
  },
  {
    code: "PLACEMENT_H",
    name: "Programs & Academy Targeted Banner",
    websiteLocation: "Programs, Camps & Services Pages",
    recommendedRatio: "16:5",
    recommendedDims: "1400×440px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 2,
    description: "Page-targeted promotional banners for Academy, Girls' Football, Futsal & Camps.",
  },
  {
    code: "PLACEMENT_I",
    name: "Pre-Footer Promotional Block",
    websiteLocation: "Global Pre-Footer Band",
    recommendedRatio: "4:3",
    recommendedDims: "1200×900px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: false,
    maxConcurrentActive: 1,
    description: "Configurable high-conversion CTA block above the footer.",
  },
  {
    code: "PLACEMENT_J",
    name: "Dedicated Announcements Board",
    websiteLocation: "Announcements Page (/announcements)",
    recommendedRatio: "16:9",
    recommendedDims: "1280×720px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 50,
    description: "Primary official bulletin board displaying categorized notices & deadlines.",
  },
];

export const DEFAULT_CAMPAIGN_CATEGORIES = [
  "New Programs",
  "International Tours",
  "International Tournaments",
  "Football Academy Admissions",
  "Futsal Programs",
  "Holiday Camps",
  "Summer Camps",
  "Winter Camps",
  "Girls' Football",
  "School Partnerships",
  "Events & Competitions",
  "Special Announcements",
  "Sponsorship & Partnerships",
  "Other",
];

export const DEFAULT_NOTICE_CATEGORIES = [
  "General Announcement",
  "Academy Admission",
  "Registration Notice",
  "Tournament Announcement",
  "International Tour",
  "Camp Announcement",
  "Branch Opening",
  "Schedule Update",
  "Important Deadline",
  "Partnership Announcement",
  "Event Announcement",
  "Emergency Notice",
];

const PRIORITY_WEIGHT: Record<CmsPriority, number> = {
  CRITICAL: 4,
  HIGH: 3,
  NORMAL: 2,
  LOW: 1,
};

const STORE_FILE = path.join(process.cwd(), "data", "cms-content-store.json");
const TMP_STORE_FILE = "/tmp/cms-content-store.json";

function emptyStore(): CmsContentStore {
  return {
    campaigns: [],
    notices: [],
    media: [],
    analytics: [],
    campaignCategories: [...DEFAULT_CAMPAIGN_CATEGORIES],
    noticeCategories: [...DEFAULT_NOTICE_CATEGORIES],
    updatedAt: new Date().toISOString(),
  };
}

export function readCmsStore(): CmsContentStore {
  for (const candidate of [STORE_FILE, TMP_STORE_FILE]) {
    try {
      if (fs.existsSync(/*turbopackIgnore: true*/ candidate)) {
        const raw = fs.readFileSync(/*turbopackIgnore: true*/ candidate, "utf-8");
        const parsed = JSON.parse(raw) as Partial<CmsContentStore>;
        return {
          campaigns: parsed.campaigns || [],
          notices: parsed.notices || [],
          media: parsed.media || [],
          analytics: parsed.analytics || [],
          campaignCategories: parsed.campaignCategories || [...DEFAULT_CAMPAIGN_CATEGORIES],
          noticeCategories: parsed.noticeCategories || [...DEFAULT_NOTICE_CATEGORIES],
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    } catch {
      // try fallback
    }
  }
  return emptyStore();
}

export function writeCmsStore(store: CmsContentStore): CmsContentStore {
  store.updatedAt = new Date().toISOString();
  const serialized = JSON.stringify(store, null, 2);
  try {
    const dir = path.dirname(STORE_FILE);
    if (!fs.existsSync(/*turbopackIgnore: true*/ dir)) {
      fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
    }
    fs.writeFileSync(/*turbopackIgnore: true*/ STORE_FILE, serialized, "utf-8");
    return store;
  } catch {
    try {
      fs.writeFileSync(/*turbopackIgnore: true*/ TMP_STORE_FILE, serialized, "utf-8");
    } catch (e) {
      console.warn("Unable to persist CMS content store:", e);
    }
  }
  return store;
}

export function isLiveAt(
  status: CmsPublishStatus,
  startAt: string | null,
  endAt: string | null,
  now = new Date()
): boolean {
  if (status !== "PUBLISHED" && status !== "SCHEDULED") return false;
  if (startAt && new Date(startAt) > now) return false;
  if (endAt && new Date(endAt) < now) return false;
  return true;
}

export function effectiveStatus(
  status: CmsPublishStatus,
  startAt: string | null,
  endAt: string | null,
  now = new Date()
): CmsPublishStatus {
  if (status === "DRAFT" || status === "PAUSED" || status === "ARCHIVED" || status === "PENDING_APPROVAL") {
    return status;
  }
  if (endAt && new Date(endAt) < now) return "EXPIRED";
  if (startAt && new Date(startAt) > now) return "SCHEDULED";
  return "PUBLISHED";
}

export function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Single Global Placement Resolver — enforces:
 *  - Zero expired/paused content ever shown
 *  - At most ONE active Popup at any time (highest priority wins across campaigns + notices)
 *  - At most ONE active Top Notice Strip at any time
 */
export function resolveActivePublicPlacements(pagePath: string) {
  const store = readCmsStore();
  const now = new Date();

  const liveCampaigns = store.campaigns
    .filter((c) => isLiveAt(c.status, c.startAt, c.endAt, now))
    .filter((c) => c.targetPages.length === 0 || c.targetPages.includes("*") || c.targetPages.includes(pagePath))
    .sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]);

  const liveNotices = store.notices
    .filter((n) => isLiveAt(n.status, n.publishAt, n.expireAt, now))
    .filter((n) => n.targetPages.length === 0 || n.targetPages.includes("*") || n.targetPages.includes(pagePath))
    .sort((a, b) => Number(b.isUrgent) - Number(a.isUrgent) || PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]);

  // 1. Notice Strip (Placement E): Urgent/Highest-priority Notice OR Campaign assigned to PLACEMENT_E
  const stripNotice = liveNotices.find((n) => n.showInStrip);
  const stripCampaign = liveCampaigns.find((c) => c.placements.includes("PLACEMENT_E"));

  const noticeStrip = stripNotice
    ? {
        source: "notice" as const,
        id: stripNotice.id,
        text: stripNotice.title,
        ctaText: stripNotice.ctaText || "Read Notice",
        ctaUrl: stripNotice.ctaUrl || `/announcements/${stripNotice.slug}`,
        isUrgent: stripNotice.isUrgent,
        priority: stripNotice.priority,
      }
    : stripCampaign
    ? {
        source: "campaign" as const,
        id: stripCampaign.id,
        text: stripCampaign.headline,
        ctaText: stripCampaign.ctaText || "Learn More",
        ctaUrl: stripCampaign.ctaUrl || "/programs",
        isUrgent: stripCampaign.priority === "CRITICAL",
        priority: stripCampaign.priority,
      }
    : null;

  // 2. Single Global Popup (Placement B): At most ONE popup across campaigns & notices
  const popupCampaign = liveCampaigns.find((c) => c.placements.includes("PLACEMENT_B"));
  const popupNotice = liveNotices.find((n) => n.showInPopup);

  let activePopup: {
    source: "campaign" | "notice";
    id: string;
    headline: string;
    subheadline: string;
    body: string;
    imageUrl: string;
    ctaText: string;
    ctaUrl: string;
    secondaryCtaText: string;
    secondaryCtaUrl: string;
    delaySec: number;
    frequency: PopupFrequency;
    style: PopupStyle;
    isUrgent: boolean;
  } | null = null;

  if (popupNotice && (!popupCampaign || popupNotice.isUrgent || PRIORITY_WEIGHT[popupNotice.priority] > PRIORITY_WEIGHT[popupCampaign.priority])) {
    activePopup = {
      source: "notice",
      id: popupNotice.id,
      headline: popupNotice.title,
      subheadline: popupNotice.category,
      body: popupNotice.summary,
      imageUrl: popupNotice.coverImageUrl,
      ctaText: popupNotice.ctaText || "Read Full Notice",
      ctaUrl: popupNotice.ctaUrl || `/announcements/${popupNotice.slug}`,
      secondaryCtaText: "",
      secondaryCtaUrl: "",
      delaySec: 4,
      frequency: "ONCE_PER_DAY",
      style: popupNotice.coverImageUrl ? "IMAGE_WITH_CTA" : "TEXT_FIRST",
      isUrgent: popupNotice.isUrgent,
    };
  } else if (popupCampaign) {
    activePopup = {
      source: "campaign",
      id: popupCampaign.id,
      headline: popupCampaign.headline,
      subheadline: popupCampaign.subheadline,
      body: popupCampaign.supportingText || popupCampaign.shortDescription,
      imageUrl: popupCampaign.popupImageUrl || popupCampaign.desktopImageUrl,
      ctaText: popupCampaign.ctaText || "Explore Now",
      ctaUrl: popupCampaign.ctaUrl || "/programs",
      secondaryCtaText: popupCampaign.secondaryCtaText,
      secondaryCtaUrl: popupCampaign.secondaryCtaUrl,
      delaySec: popupCampaign.popupDelaySec || 4,
      frequency: popupCampaign.popupFrequency || "ONCE_PER_DAY",
      style: popupCampaign.popupStyle || "IMAGE_WITH_CTA",
      isUrgent: popupCampaign.priority === "CRITICAL",
    };
  }

  return {
    noticeStrip,
    activePopup,
    heroBanners: liveCampaigns.filter((c) => c.placements.includes("PLACEMENT_A")),
    promoCards: liveCampaigns.filter((c) => c.placements.includes("PLACEMENT_C")),
    midBanners: liveCampaigns.filter((c) => c.placements.includes("PLACEMENT_D")),
    tournamentBanners: liveCampaigns.filter((c) => c.placements.includes("PLACEMENT_F")),
    pageBanners: liveCampaigns.filter((c) => c.placements.includes("PLACEMENT_H")),
    footerPromo: liveCampaigns.find((c) => c.placements.includes("PLACEMENT_I")) || null,
    featuredNotices: liveNotices.filter((n) => n.isFeatured),
  };
}
