import { PLATFORM_PLACEMENTS } from './media-studio';

export interface QaDimensionResult {
  name: string;
  score: number; // 0-100
  passed: boolean;
  notes: string;
}

export interface QaEvaluationReport {
  overallScore: number;
  passed: boolean;
  dimensions: QaDimensionResult[];
  blockers: string[];
}

const RESTRICTED_CLAIM_PATTERNS = [
  /guarantee[ds]?\s+(pro|professional|national team|scholarship|contract)/i,
  /100%\s+guaranteed/i,
  /best in the world/i,
  /fake review/i,
];

const STALE_BRANCH_PATTERNS = [
  /Patan Dhoka/i,
  /Khumaltar/i,
  /Gairidhara/i,
  /Ace Sports Hub/i,
  /Baneshwor Height Hub/i,
  /Sirutar Sports Complex/i,
];

/**
 * Strip URLs and ISO dates (YYYY-MM-DD) BEFORE running phone-number PII regex
 * so valid UTM tracking links and event dates never cause false-positive rejections.
 */
function stripUrlsAndIsoDates(text: string): string {
  return text
    .replace(/https?:\/\/[^\s)]+/gi, ' ')
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, ' ');
}

function detectUnapprovedPii(text: string): string[] {
  const findings: string[] = [];
  const cleaned = stripUrlsAndIsoDates(text);
  // Allow official Aurium business phone (+977-9828978044 / 9828978044)
  const withoutOfficialPhone = cleaned
    .replace(/\+?977[-\s]?9828978044/g, ' ')
    .replace(/\b9828978044\b/g, ' ');

  const personalPhoneMatch = withoutOfficialPhone.match(
    /(?:\+?\d{1,3}[-\s]?)?\b\d{9,11}\b/
  );
  if (personalPhoneMatch) {
    findings.push(`Potential personal phone number detected: ${personalPhoneMatch[0]}`);
  }
  return findings;
}

export function evaluatePostQa(params: {
  platform: string;
  placement: string;
  format: string;
  hookText: string;
  caption: string;
  hashtags: string[];
  landingUrl: string;
  assetUrl?: string | null;
  assetMimeType?: string | null;
}): QaEvaluationReport {
  const blockers: string[] = [];
  const spec = PLATFORM_PLACEMENTS[params.placement];

  // 1. Visual Quality
  const hasAsset = Boolean(params.assetUrl);
  const isRawSvg =
    Boolean(params.assetUrl?.toLowerCase().endsWith('.svg')) ||
    params.assetMimeType === 'image/svg+xml';
  if (isRawSvg && (params.platform === 'instagram' || params.platform === 'facebook')) {
    blockers.push('Raw SVG URL rejected for Meta/Instagram — must be rasterized PNG/JPG.');
  }
  const visualScore = !hasAsset ? 65 : isRawSvg ? 40 : 95;

  // 2. Brand Consistency
  const mentionsBrand = /aurium|b\.u\.s\.t\.|sportsed|mini league/i.test(
    `${params.hookText} ${params.caption}`
  );
  const brandScore = mentionsBrand ? 96 : 80;

  // 3. Message Clarity
  const hookLen = params.hookText.trim().length;
  const captionLen = params.caption.trim().length;
  const clarityScore =
    hookLen >= 18 && hookLen <= 160 && captionLen >= 60 ? 94 : 76;

  // 4. Platform Suitability
  const suitablePlacement = Boolean(spec);
  const hashtagOk =
    params.platform === 'google_business'
      ? params.hashtags.length === 0
      : params.hashtags.length <= 15;
  const platformScore = suitablePlacement && hashtagOk ? 95 : 75;

  // 5. Technical Quality (UTM + HTTPS canonical)
  const hasHttps = params.landingUrl.startsWith('https://www.auriumsports.com');
  const hasUtm =
    params.landingUrl.includes('utm_source=') &&
    params.landingUrl.includes('utm_campaign=');
  const technicalScore = hasHttps && hasUtm ? 98 : hasHttps ? 82 : 60;
  if (!hasHttps) blockers.push('Landing URL must use canonical https://www.auriumsports.com.');

  // 6. Accessibility (clean readable copy, no excessive all-caps spam)
  const upperRatio =
    params.caption.replace(/[^a-zA-Z]/g, '').length > 0
      ? params.caption.replace(/[^A-Z]/g, '').length /
        params.caption.replace(/[^a-zA-Z]/g, '').length
      : 0;
  const accessibilityScore = upperRatio < 0.45 ? 92 : 70;

  // 7. Campaign & Policy Safety (Restricted Claims + Stale Branch Guard + PII Hygiene)
  const fullText = `${params.hookText}\n${params.caption}`;
  for (const rx of RESTRICTED_CLAIM_PATTERNS) {
    if (rx.test(fullText)) {
      blockers.push(`Restricted claim matched: ${rx.source}`);
    }
  }
  for (const rx of STALE_BRANCH_PATTERNS) {
    if (rx.test(fullText)) {
      blockers.push(`Outdated branch name detected (${rx.source}) — must use Sinamangal, Shantinagar, Sirutar, Nikoshera, or Budhanilkantha.`);
    }
  }
  const piiIssues = detectUnapprovedPii(fullText);
  for (const pii of piiIssues) blockers.push(pii);
  const safetyScore = blockers.length === 0 ? 100 : 25;

  const dimensions: QaDimensionResult[] = [
    {
      name: 'Visual Quality',
      score: visualScore,
      passed: visualScore >= 75,
      notes: isRawSvg
        ? 'Raw SVG must be rasterized to PNG'
        : hasAsset
        ? 'Brand-locked raster asset verified'
        : 'Pending asset render',
    },
    {
      name: 'Brand Consistency',
      score: brandScore,
      passed: brandScore >= 75,
      notes: mentionsBrand ? 'Aligned with Aurium Sports voice' : 'Add explicit Aurium brand anchor',
    },
    {
      name: 'Message Clarity',
      score: clarityScore,
      passed: clarityScore >= 75,
      notes: `Hook ${hookLen} chars · Caption ${captionLen} chars`,
    },
    {
      name: 'Platform Suitability',
      score: platformScore,
      passed: platformScore >= 75,
      notes: suitablePlacement
        ? `${spec.label} (${spec.width}×${spec.height})`
        : 'Unknown placement key',
    },
    {
      name: 'Technical Quality',
      score: technicalScore,
      passed: technicalScore >= 75,
      notes: hasUtm ? 'Canonical HTTPS + UTM tracking verified' : 'Missing UTM parameters',
    },
    {
      name: 'Accessibility',
      score: accessibilityScore,
      passed: accessibilityScore >= 75,
      notes: 'Readable typography & balanced casing',
    },
    {
      name: 'Campaign & Policy Safety',
      score: safetyScore,
      passed: blockers.length === 0,
      notes: blockers.length === 0 ? 'Zero restricted claims or unapproved PII' : blockers.join('; '),
    },
  ];

  const overallScore = Math.round(
    dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length
  );
  const passed = blockers.length === 0 && overallScore >= 80;

  return { overallScore, passed, dimensions, blockers };
}
