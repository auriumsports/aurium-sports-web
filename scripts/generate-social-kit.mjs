import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const ROOT = process.cwd();
const LOGO_PATH = path.join(ROOT, 'public', 'images', 'logo-512.png');
const OUT_DIR = path.join(ROOT, 'public', 'brand', 'social-kit');

fs.mkdirSync(OUT_DIR, { recursive: true });

const logoBase64 = fs.readFileSync(LOGO_PATH).toString('base64');
const logoHref = `data:image/png;base64,${logoBase64}`;

function renderSvgToPng(svg, outFile, width, height) {
  const tmpSvg = path.join('/tmp', `aurium-kit-${path.basename(outFile)}.svg`);
  fs.writeFileSync(tmpSvg, svg, 'utf8');
  execFileSync('rsvg-convert', ['-w', String(width), '-h', String(height), tmpSvg, '-o', outFile]);
  fs.unlinkSync(tmpSvg);
  const stat = fs.statSync(outFile);
  console.log(`✓ ${path.basename(outFile)} (${width}×${height}, ${(stat.size / 1024).toFixed(1)} KB)`);
}

function makeAvatarSvg(size) {
  // Logo strictly centered inside 72% circle safe zone
  const logoSize = Math.round(size * 0.56);
  const offset = Math.round((size - logoSize) / 2);
  const ringR = Math.round(size * 0.43);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs>
      <radialGradient id="bg" cx="50%" cy="45%" r="65%">
        <stop offset="0%" stop-color="#16221E"/>
        <stop offset="100%" stop-color="#0B1210"/>
      </radialGradient>
    </defs>
    <rect width="${size}" height="${size}" fill="url(#bg)"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${ringR}" fill="none" stroke="#FBC108" stroke-width="${Math.max(4, Math.round(size * 0.012))}" stroke-opacity="0.35"/>
    <image href="${logoHref}" x="${offset}" y="${offset}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>
  </svg>`;
}

function makeFacebookCoverSvg() {
  // 820x312 — key content inside center 640x312 mobile safe zone (x: 90..730)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="312" viewBox="0 0 820 312">
    <defs>
      <linearGradient id="fbBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0B1210"/>
        <stop offset="100%" stop-color="#15231F"/>
      </linearGradient>
    </defs>
    <rect width="820" height="312" fill="url(#fbBg)"/>
    <rect x="0" y="0" width="820" height="6" fill="#FBC108"/>
    <circle cx="740" cy="40" r="140" fill="#FBC108" fill-opacity="0.08"/>
    <image href="${logoHref}" x="108" y="86" width="136" height="136"/>
    <text x="270" y="118" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="3">THE AURIUM ACADEMY · NEPAL</text>
    <text x="270" y="164" fill="#FFFFFF" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="800" letter-spacing="1">AURIUM SPORTS</text>
    <text x="270" y="196" fill="#F5F4EF" font-family="Helvetica, Arial, sans-serif" font-size="16" font-weight="500">Building More Than Footballers · Ages 3–16</text>
    <text x="270" y="228" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="13" font-weight="700">Kathmandu · Lalitpur · Bhaktapur   |   auriumsports.com</text>
  </svg>`;
}

function makeYouTubeBannerSvg() {
  // 2560x1440 — key text & logo strictly inside center 1546x423 safe zone (x: 507..2053, y: 508..931)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1440" viewBox="0 0 2560 1440">
    <defs>
      <linearGradient id="ytBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0B1210"/>
        <stop offset="55%" stop-color="#13211C"/>
        <stop offset="100%" stop-color="#0B1210"/>
      </linearGradient>
    </defs>
    <rect width="2560" height="1440" fill="url(#ytBg)"/>
    <line x1="0" y1="508" x2="2560" y2="508" stroke="#FBC108" stroke-opacity="0.18" stroke-width="2"/>
    <line x1="0" y1="932" x2="2560" y2="932" stroke="#FBC108" stroke-opacity="0.18" stroke-width="2"/>
    <circle cx="2050" cy="720" r="460" fill="#FBC108" fill-opacity="0.06"/>
    <image href="${logoHref}" x="560" y="590" width="260" height="260"/>
    <text x="875" y="645" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="28" font-weight="700" letter-spacing="6">THE AURIUM ACADEMY · KATHMANDU VALLEY, NEPAL</text>
    <text x="875" y="750" fill="#FFFFFF" font-family="Helvetica, Arial, sans-serif" font-size="104" font-weight="800" letter-spacing="3">AURIUM SPORTS</text>
    <text x="875" y="815" fill="#F5F4EF" font-family="Helvetica, Arial, sans-serif" font-size="34" font-weight="500">Youth Football (Ages 3–16) · Girls’ Development · B.U.S.T. Wellbeing · Global Tours</text>
    <text x="875" y="875" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="28" font-weight="700">@auriumsports   ·   www.auriumsports.com</text>
  </svg>`;
}

function makeLinkedInBannerSvg() {
  // 1128x191 — left 25% (x: 0..282) clear for LinkedIn profile logo overlap
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1128" height="191" viewBox="0 0 1128 191">
    <rect width="1128" height="191" fill="#0B1210"/>
    <rect x="0" y="185" width="1128" height="6" fill="#FBC108"/>
    <circle cx="1040" cy="95" r="140" fill="#FBC108" fill-opacity="0.09"/>
    <text x="320" y="62" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="3">AURIUM SPORTS · THE AURIUM ACADEMY · NEPAL</text>
    <text x="320" y="108" fill="#FFFFFF" font-family="Helvetica, Arial, sans-serif" font-size="36" font-weight="800">BUILDING MORE THAN FOOTBALLERS.</text>
    <text x="320" y="146" fill="#F5F4EF" font-family="Helvetica, Arial, sans-serif" font-size="15">Youth Academy (Ages 3–16) · School SportsEd Partnerships · International Pathways · Aurium Arena</text>
    <image href="${logoHref}" x="975" y="38" width="110" height="110"/>
  </svg>`;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function makeIgHighlightSvg(title, subtitle) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
    <rect width="1080" height="1920" fill="#0B1210"/>
    <circle cx="540" cy="960" r="360" fill="#13211C" stroke="#FBC108" stroke-width="14"/>
    <image href="${logoHref}" x="415" y="700" width="250" height="250"/>
    <text x="540" y="1045" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica, Arial, sans-serif" font-size="68" font-weight="800" letter-spacing="3">${esc(title)}</text>
    <text x="540" y="1115" text-anchor="middle" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="700" letter-spacing="4">${esc(subtitle)}</text>
  </svg>`;
}

function makeGbpGraphicSvg(width, height, eyebrow, headline, subline, footer) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="gbpBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0B1210"/>
        <stop offset="100%" stop-color="#172822"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#gbpBg)"/>
    <rect x="0" y="0" width="${width}" height="10" fill="#FBC108"/>
    <circle cx="${width - 120}" cy="${height - 100}" r="260" fill="#FBC108" fill-opacity="0.08"/>
    <image href="${logoHref}" x="64" y="64" width="120" height="120"/>
    <text x="64" y="${Math.round(height * 0.44)}" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="4">${esc(eyebrow)}</text>
    <text x="64" y="${Math.round(height * 0.57)}" fill="#FFFFFF" font-family="Helvetica, Arial, sans-serif" font-size="56" font-weight="800">${esc(headline)}</text>
    <text x="64" y="${Math.round(height * 0.67)}" fill="#F5F4EF" font-family="Helvetica, Arial, sans-serif" font-size="26">${esc(subline)}</text>
    <rect x="64" y="${height - 105}" width="${width - 128}" height="2" fill="#FFFFFF" fill-opacity="0.15"/>
    <text x="64" y="${height - 58}" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700">${esc(footer)}</text>
  </svg>`;
}

// 1. Avatars (1080, 800, 720) + YouTube Watermark (150)
renderSvgToPng(makeAvatarSvg(1080), path.join(OUT_DIR, 'avatar-1080x1080.png'), 1080, 1080);
renderSvgToPng(makeAvatarSvg(800), path.join(OUT_DIR, 'avatar-youtube-800x800.png'), 800, 800);
renderSvgToPng(makeAvatarSvg(720), path.join(OUT_DIR, 'avatar-gbp-720x720.png'), 720, 720);
renderSvgToPng(makeAvatarSvg(150), path.join(OUT_DIR, 'youtube-watermark-150x150.png'), 150, 150);

// 2. Banners (Facebook, YouTube, LinkedIn)
renderSvgToPng(makeFacebookCoverSvg(), path.join(OUT_DIR, 'facebook-cover-820x312.png'), 820, 312);
renderSvgToPng(makeYouTubeBannerSvg(), path.join(OUT_DIR, 'youtube-banner-2560x1440.png'), 2560, 1440);
renderSvgToPng(makeLinkedInBannerSvg(), path.join(OUT_DIR, 'linkedin-banner-1128x191.png'), 1128, 191);

// 3. Instagram Story Highlight Covers (5 cohesive 1080x1920 PNGs)
renderSvgToPng(makeIgHighlightSvg('ACADEMY', 'AGES 3–16'), path.join(OUT_DIR, 'ig-highlight-academy.png'), 1080, 1920);
renderSvgToPng(makeIgHighlightSvg('GIRLS HUB', 'DANA CUP PATHWAY'), path.join(OUT_DIR, 'ig-highlight-girls.png'), 1080, 1920);
renderSvgToPng(makeIgHighlightSvg('B.U.S.T.', 'MENTAL WELLBEING'), path.join(OUT_DIR, 'ig-highlight-bust.png'), 1080, 1920);
renderSvgToPng(makeIgHighlightSvg('TOURS', 'MINI LEAGUE & GLOBAL'), path.join(OUT_DIR, 'ig-highlight-tournaments.png'), 1080, 1920);
renderSvgToPng(makeIgHighlightSvg('5 HUBS', 'KATHMANDU VALLEY'), path.join(OUT_DIR, 'ig-highlight-hubs.png'), 1080, 1920);

// 4. Google Business Profile Cover (1024x576) + 3 Showcase Graphics (1200x900)
renderSvgToPng(
  makeGbpGraphicSvg(
    1024,
    576,
    'THE AURIUM ACADEMY · KATHMANDU HQ',
    'AURIUM SPORTS NEPAL',
    'Youth Football (Ages 3–16) · 5 Hubs · B.U.S.T. Sports Wellbeing',
    'Baneshwor Height, Kathmandu  ·  +977-9828978044  ·  auriumsports.com'
  ),
  path.join(OUT_DIR, 'gbp-cover-1024x576.png'),
  1024,
  576
);

renderSvgToPng(
  makeGbpGraphicSvg(
    1200,
    900,
    'YOUTH FOOTBALL ACADEMY · AGES 3–16',
    'LITTLE BALLERS TO ELITE',
    'Baneshwor · Patan Dhoka · Khumaltar · Gairidhara · Sirutar Bhaktapur',
    'Book a Free Trial  ·  WhatsApp +977-9828978044  ·  auriumsports.com/schedule'
  ),
  path.join(OUT_DIR, 'gbp-showcase-1-youth-academy-1200x900.png'),
  1200,
  900
);

renderSvgToPng(
  makeGbpGraphicSvg(
    1200,
    900,
    'GIRLS’ FOOTBALL DEVELOPMENT · AGES 6–16',
    'EMPOWERING GIRLS IN NEPAL',
    'Safe Coaching · ACL Prevention · Dana Cup 2025 European Quarter-Finalists',
    'Patan Dhoka (RBS Hub) & Valley Hubs  ·  auriumsports.com/girls-football-academy-nepal'
  ),
  path.join(OUT_DIR, 'gbp-showcase-2-girls-football-1200x900.png'),
  1200,
  900
);

renderSvgToPng(
  makeGbpGraphicSvg(
    1200,
    900,
    'AURIUM SPORTSED · INSTITUTIONAL PE & ECA',
    'SCHOOL PARTNERSHIPS NEPAL',
    'Certified Coaches · B.U.S.T. Wellbeing · NextSportz TPR Player Cards',
    'Partner With Us  ·  auriumsports@gmail.com  ·  auriumsports.com'
  ),
  path.join(OUT_DIR, 'gbp-showcase-3-school-sportsed-1200x900.png'),
  1200,
  900
);

console.log('✅ All 16 Social Profile Media Kit PNGs generated in public/brand/social-kit/');
