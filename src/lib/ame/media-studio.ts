import { AURIUM_BRAND_GUIDELINES } from './brand-intelligence';

export interface PlacementSpec {
  key: string;
  platform: string;
  label: string;
  width: number;
  height: number;
  aspect: string;
  mediaType: 'image' | 'video';
  safeMarginPx: { top: number; bottom: number; left: number; right: number };
}

export const PLATFORM_PLACEMENTS: Record<string, PlacementSpec> = {
  instagram_square: {
    key: 'instagram_square',
    platform: 'instagram',
    label: 'Instagram Feed Square',
    width: 1080,
    height: 1080,
    aspect: '1:1',
    mediaType: 'image',
    safeMarginPx: { top: 72, bottom: 72, left: 72, right: 72 },
  },
  instagram_portrait: {
    key: 'instagram_portrait',
    platform: 'instagram',
    label: 'Instagram Feed Portrait (4:5)',
    width: 1080,
    height: 1350,
    aspect: '4:5',
    mediaType: 'image',
    safeMarginPx: { top: 90, bottom: 90, left: 72, right: 72 },
  },
  instagram_reel_story: {
    key: 'instagram_reel_story',
    platform: 'instagram',
    label: 'Instagram Reel / Story (9:16)',
    width: 1080,
    height: 1920,
    aspect: '9:16',
    mediaType: 'video',
    safeMarginPx: { top: 250, bottom: 340, left: 80, right: 120 },
  },
  facebook_square: {
    key: 'facebook_square',
    platform: 'facebook',
    label: 'Facebook Feed Square',
    width: 1080,
    height: 1080,
    aspect: '1:1',
    mediaType: 'image',
    safeMarginPx: { top: 72, bottom: 72, left: 72, right: 72 },
  },
  facebook_landscape: {
    key: 'facebook_landscape',
    platform: 'facebook',
    label: 'Facebook Link / Feed Landscape',
    width: 1200,
    height: 630,
    aspect: '1.91:1',
    mediaType: 'image',
    safeMarginPx: { top: 48, bottom: 48, left: 64, right: 64 },
  },
  tiktok_vertical: {
    key: 'tiktok_vertical',
    platform: 'tiktok',
    label: 'TikTok Vertical Video (9:16)',
    width: 1080,
    height: 1920,
    aspect: '9:16',
    mediaType: 'video',
    safeMarginPx: { top: 220, bottom: 380, left: 80, right: 140 },
  },
  youtube_short: {
    key: 'youtube_short',
    platform: 'youtube',
    label: 'YouTube Short (9:16)',
    width: 1080,
    height: 1920,
    aspect: '9:16',
    mediaType: 'video',
    safeMarginPx: { top: 220, bottom: 360, left: 80, right: 140 },
  },
  youtube_thumbnail: {
    key: 'youtube_thumbnail',
    platform: 'youtube',
    label: 'YouTube Thumbnail (16:9)',
    width: 1280,
    height: 720,
    aspect: '16:9',
    mediaType: 'image',
    safeMarginPx: { top: 56, bottom: 56, left: 64, right: 64 },
  },
  linkedin_square: {
    key: 'linkedin_square',
    platform: 'linkedin',
    label: 'LinkedIn Feed Square',
    width: 1080,
    height: 1080,
    aspect: '1:1',
    mediaType: 'image',
    safeMarginPx: { top: 72, bottom: 72, left: 72, right: 72 },
  },
  linkedin_portrait: {
    key: 'linkedin_portrait',
    platform: 'linkedin',
    label: 'LinkedIn Portrait (4:5)',
    width: 1080,
    height: 1350,
    aspect: '4:5',
    mediaType: 'image',
    safeMarginPx: { top: 90, bottom: 90, left: 72, right: 72 },
  },
  linkedin_landscape: {
    key: 'linkedin_landscape',
    platform: 'linkedin',
    label: 'LinkedIn Landscape',
    width: 1200,
    height: 627,
    aspect: '1.91:1',
    mediaType: 'image',
    safeMarginPx: { top: 48, bottom: 48, left: 64, right: 64 },
  },
  gbp_update: {
    key: 'gbp_update',
    platform: 'google_business',
    label: 'Google Business Profile Update',
    width: 1200,
    height: 900,
    aspect: '4:3',
    mediaType: 'image',
    safeMarginPx: { top: 64, bottom: 64, left: 64, right: 64 },
  },
  gbp_cover: {
    key: 'gbp_cover',
    platform: 'google_business',
    label: 'Google Business Profile Cover',
    width: 1024,
    height: 576,
    aspect: '16:9',
    mediaType: 'image',
    safeMarginPx: { top: 48, bottom: 48, left: 56, right: 56 },
  },
};

export const BRAND_TEMPLATES = [
  'editorial_card',
  'aeo_qa_card',
  'feature_spotlight',
  'infographic_steps',
  'announcement_banner',
] as const;

export type BrandTemplateKey = (typeof BRAND_TEMPLATES)[number];

function escXml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const next = current ? `${current} ${w}` : w;
    if (next.length > maxCharsPerLine && current) {
      lines.push(current);
      current = w;
      if (lines.length >= maxLines) break;
    } else {
      current = next;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

/**
 * Generates a brand-locked deterministic SVG for any of the 13 placements.
 * Always rasterized to PNG before publishing to Instagram/Facebook/LinkedIn/GBP.
 */
export function buildDeterministicPostSvg(params: {
  placementKey: string;
  templateKey: BrandTemplateKey;
  eyebrow: string;
  headline: string;
  subline: string;
  ctaText: string;
  logoDataUri?: string;
}): { svg: string; width: number; height: number } {
  const spec =
    PLATFORM_PLACEMENTS[params.placementKey] || PLATFORM_PLACEMENTS.instagram_square;
  const { width, height, safeMarginPx } = spec;
  const isVertical = height > width;
  const isChalkTheme =
    params.templateKey === 'aeo_qa_card' || params.templateKey === 'infographic_steps';

  const bg = isChalkTheme
    ? AURIUM_BRAND_GUIDELINES.palette.warmChalk
    : AURIUM_BRAND_GUIDELINES.palette.deepPitchInk;
  const fg = isChalkTheme
    ? AURIUM_BRAND_GUIDELINES.palette.deepPitchInk
    : '#FFFFFF';
  const subFg = isChalkTheme ? '#4B5563' : '#E5E3DB';
  const accent = isChalkTheme
    ? AURIUM_BRAND_GUIDELINES.palette.deepGold
    : AURIUM_BRAND_GUIDELINES.palette.auriumGold;

  const padX = safeMarginPx.left;
  const topY = safeMarginPx.top;
  const headlineSize = isVertical ? 66 : width >= 1200 && height < 700 ? 46 : 56;
  const headlineLines = wrapLines(params.headline.toUpperCase(), isVertical ? 22 : 26, 4);
  const subLines = wrapLines(params.subline, isVertical ? 40 : 52, 3);

  const headStartY = Math.round(height * (isVertical ? 0.34 : 0.38));
  const subStartY = headStartY + headlineLines.length * (headlineSize + 10) + 24;
  const footerY = height - safeMarginPx.bottom;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${bg}"/>
  <rect x="0" y="0" width="${width}" height="12" fill="#FBC108"/>
  <circle cx="${width - 100}" cy="${Math.round(height * 0.2)}" r="${Math.round(width * 0.25)}" fill="#FBC108" fill-opacity="${isChalkTheme ? '0.12' : '0.08'}"/>
  ${params.logoDataUri ? `<image href="${params.logoDataUri}" x="${padX}" y="${topY}" width="88" height="88"/>` : ''}
  <text x="${padX + (params.logoDataUri ? 108 : 0)}" y="${topY + 40}" fill="${accent}" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="3">${escXml(params.eyebrow.toUpperCase())}</text>
  <text x="${padX + (params.logoDataUri ? 108 : 0)}" y="${topY + 72}" fill="${subFg}" font-family="Helvetica, Arial, sans-serif" font-size="18" font-weight="600">AURIUM SPORTS · THE AURIUM ACADEMY</text>
  ${headlineLines
    .map(
      (line, idx) =>
        `<text x="${padX}" y="${headStartY + idx * (headlineSize + 10)}" fill="${fg}" font-family="Helvetica, Arial, sans-serif" font-size="${headlineSize}" font-weight="800">${escXml(line)}</text>`
    )
    .join('\n  ')}
  ${subLines
    .map(
      (line, idx) =>
        `<text x="${padX}" y="${subStartY + idx * 36}" fill="${subFg}" font-family="Helvetica, Arial, sans-serif" font-size="26" font-weight="500">${escXml(line)}</text>`
    )
    .join('\n  ')}
  <rect x="${padX}" y="${footerY - 64}" width="${Math.min(460, width - padX * 2)}" height="54" rx="27" fill="#FBC108"/>
  <text x="${padX + 28}" y="${footerY - 29}" fill="#0B1210" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="800">${escXml(params.ctaText.toUpperCase())} →</text>
  <text x="${width - safeMarginPx.right}" y="${footerY - 29}" text-anchor="end" fill="${accent}" font-family="Helvetica, Arial, sans-serif" font-size="20" font-weight="700">auriumsports.com</text>
</svg>`;

  return { svg, width, height };
}

export function buildStandardDriveFilename(params: {
  campaignSlug: string;
  platform: string;
  format: string;
  version?: number;
  status?: string;
  ext: string;
}): string {
  const clean = (s: string) =>
    s
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 24);
  const v = `V${String(params.version || 1).padStart(2, '0')}`;
  const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const st = clean(params.status || 'READY');
  return `AURIUM_${clean(params.campaignSlug)}_${clean(params.platform)}_${clean(params.format)}_${v}_${ymd}_${st}.${params.ext}`;
}
