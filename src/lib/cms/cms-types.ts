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
  placements: string[];
  targetPages: string[];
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
  key: string;
  campaignId: string;
  campaignName: string;
  placementCode: string;
  date: string;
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
    recommendedDims: "1600×500px (Desktop) / 1080×1080px (Mobile)",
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
