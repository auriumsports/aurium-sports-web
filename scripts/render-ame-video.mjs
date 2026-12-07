import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

/**
 * Tier 3 ($0 Local FFmpeg) Short-Form Vertical 9:16 Video Renderer
 * Renders a 1080x1920 H.264 MP4 Reel / YouTube Short / TikTok clip with kinetic motion
 * and burned-in Aurium brand typography from deterministic slides.
 */
const ROOT = process.cwd();
const LOGO_PATH = path.join(ROOT, 'public', 'images', 'logo-512.png');
const OUT_DIR = path.join(ROOT, 'public', 'brand', 'ame-samples');

fs.mkdirSync(OUT_DIR, { recursive: true });

const logoHref = `data:image/png;base64,${fs.readFileSync(LOGO_PATH).toString('base64')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function renderSlidePng(slidePath, eyebrow, line1, line2, captionBar) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
    <defs>
      <linearGradient id="vbg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0B1210"/>
        <stop offset="100%" stop-color="#172A24"/>
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#vbg)"/>
    <rect x="0" y="0" width="1080" height="16" fill="#FBC108"/>
    <circle cx="920" cy="420" r="320" fill="#FBC108" fill-opacity="0.09"/>
    <image href="${logoHref}" x="90" y="260" width="140" height="140"/>
    <text x="90" y="520" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="800" letter-spacing="5">${esc(eyebrow)}</text>
    <text x="90" y="650" fill="#FFFFFF" font-family="Helvetica, Arial, sans-serif" font-size="82" font-weight="800">${esc(line1)}</text>
    <text x="90" y="755" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="74" font-weight="800">${esc(line2)}</text>
    <rect x="90" y="1380" width="900" height="130" rx="28" fill="#0B1210" stroke="#FBC108" stroke-width="4"/>
    <text x="540" y="1460" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica, Arial, sans-serif" font-size="34" font-weight="700">${esc(captionBar)}</text>
    <text x="540" y="1570" text-anchor="middle" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="28" font-weight="700">www.auriumsports.com  ·  @auriumsports</text>
  </svg>`;
  const tmpSvg = `${slidePath}.svg`;
  fs.writeFileSync(tmpSvg, svg, 'utf8');
  execFileSync('rsvg-convert', ['-w', '1080', '-h', '1920', tmpSvg, '-o', slidePath]);
  fs.unlinkSync(tmpSvg);
}

const slide1 = path.join('/tmp', 'aurium-reel-slide-1.png');
const slide2 = path.join('/tmp', 'aurium-reel-slide-2.png');
const slide3 = path.join('/tmp', 'aurium-reel-slide-3.png');

renderSlidePng(slide1, 'THE AURIUM ACADEMY · NEPAL', 'BUILDING MORE', 'THAN FOOTBALLERS', 'Ages 3–16 · 5 Kathmandu Valley Hubs');
renderSlidePng(slide2, 'B.U.S.T. SPORTS SCIENCE', 'CALM MIND.', 'CONFIDENT PLAY.', 'Breathing · Warm-Up · Stretching · Training');
renderSlidePng(slide3, 'FREE TRIAL SESSIONS', 'JOIN AURIUM', 'SPORTS TODAY', 'WhatsApp +977-9828978044 · auriumsports.com');

const outMp4 = path.join(OUT_DIR, 'sample-vertical-reel-1080x1920.mp4');

// Stitch 3 branded 1080x1920 slides into a smooth 9-second H.264 MP4 (30fps, yuv420p, web-optimized)
execFileSync(
  'ffmpeg',
  [
    '-y',
    '-loop', '1', '-t', '3', '-i', slide1,
    '-loop', '1', '-t', '3', '-i', slide2,
    '-loop', '1', '-t', '3', '-i', slide3,
    '-filter_complex',
    '[0:v]scale=1080:1920,setsar=1[v0];[1:v]scale=1080:1920,setsar=1[v1];[2:v]scale=1080:1920,setsar=1[v2];[v0][v1][v2]concat=n=3:v=1:a=0,format=yuv420p[v]',
    '-map', '[v]',
    '-c:v', 'libx264',
    '-r', '30',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    outMp4,
  ],
  { stdio: 'pipe' }
);

// Also copy a sample 1080x1080 feed card PNG into ame-samples
const sampleFeedPng = path.join(OUT_DIR, 'sample-feed-card-1080x1080.png');
const feedSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <rect width="1080" height="1080" fill="#0B1210"/>
  <rect x="0" y="0" width="1080" height="14" fill="#FBC108"/>
  <image href="${logoHref}" x="72" y="72" width="96" height="96"/>
  <text x="190" y="114" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="3">YOUTH DEVELOPMENT · AGES 3–16</text>
  <text x="190" y="148" fill="#E5E3DB" font-family="Helvetica, Arial, sans-serif" font-size="18" font-weight="600">AURIUM SPORTS · KATHMANDU VALLEY</text>
  <text x="72" y="380" fill="#FFFFFF" font-family="Helvetica, Arial, sans-serif" font-size="64" font-weight="800">5 VERIFIED HUBS.</text>
  <text x="72" y="458" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="64" font-weight="800">1 COMPLETE PATHWAY.</text>
  <text x="72" y="550" fill="#F5F4EF" font-family="Helvetica, Arial, sans-serif" font-size="28">Sinamangal · Shantinagar · Sirutar · Nikoshera · Budhanilkantha</text>
  <text x="72" y="596" fill="#F5F4EF" font-family="Helvetica, Arial, sans-serif" font-size="28">B.U.S.T. Wellbeing · Girls’ Football · NextSportz TPR Cards</text>
  <rect x="72" y="896" width="410" height="62" rx="31" fill="#FBC108"/>
  <text x="108" y="936" fill="#0B1210" font-family="Helvetica, Arial, sans-serif" font-size="24" font-weight="800">BOOK A FREE TRIAL →</text>
  <text x="1008" y="936" text-anchor="end" fill="#FBC108" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700">auriumsports.com</text>
</svg>`;
fs.writeFileSync('/tmp/aurium-sample-feed.svg', feedSvg, 'utf8');
execFileSync('rsvg-convert', ['-w', '1080', '-h', '1080', '/tmp/aurium-sample-feed.svg', '-o', sampleFeedPng]);
fs.unlinkSync('/tmp/aurium-sample-feed.svg');
[slide1, slide2, slide3].forEach((f) => fs.existsSync(f) && fs.unlinkSync(f));

console.log(`✓ Rendered 9:16 vertical MP4: ${outMp4} (${(fs.statSync(outMp4).size / 1024).toFixed(1)} KB)`);
console.log(`✓ Rendered 1:1 feed PNG: ${sampleFeedPng} (${(fs.statSync(sampleFeedPng).size / 1024).toFixed(1)} KB)`);
