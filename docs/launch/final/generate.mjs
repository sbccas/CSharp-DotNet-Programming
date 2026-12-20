// Draws every launch and website image from the sources in this file, so that how each was made is recorded.
//   node docs/launch/final/generate.mjs            (run `npm ci` in website/ first; PW_CHROME_PATH selects a Chrome)
// Fonts: Inter and JetBrains Mono from the locked npm packages (SIL OFL 1.1). The artwork is original and programmatic;
// it uses no third-party logo and no institutional or university emblem. Nothing here is uploaded anywhere.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(out, '../../..');
const require = createRequire(path.join(root, 'website/package.json'));
const { chromium } = require('@playwright/test');
const QRCode = require('qrcode');

const URL_LIVE = 'https://sbccas.github.io/CSharp-DotNet-Programming/';
// Advertise only what the intended student release contains. Change these if the release scope changes.
const STATS = [['64', 'official topics'], ['10', 'interactive labs'], ['131', 'solved practicals'], ['470', 'practice MCQs'], ['3', 'mini projects'], ['1', 'capstone']];
const TITLE = 'C# .NET Learning Lab';
const TAGLINE = 'Learn. Visualize. Code. Master.';
const COURSE = 'Course 403 · B.Sc. IT · Semester IV';
const COLLEGE = 'Sutex Bank College of Computer Applications &amp; Science';
const CREDIT = 'Academic Development and Coordination: Asst. Prof. Hitesh P. Patel';

const font = (file) => readFileSync(require.resolve(file)).toString('base64');
const FONTS = `@font-face{font-family:Inter;font-weight:100 900;src:url(data:font/woff2;base64,${font('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')})}
@font-face{font-family:Mono;font-weight:100 800;src:url(data:font/woff2;base64,${font('@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2')})}`;

/** The project mark: the same paths as website/public/favicon.svg. */
const mark = (size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><defs><linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d3ef0"/><stop offset="1" stop-color="#3949ab"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#m)"/><path d="M38 22a14 14 0 1 0 0 20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M45 26v12M51 26v12M42 29h12M42 35h12" stroke="#5ee7df" stroke-width="3" stroke-linecap="round"/></svg>`;

/** Decorative motif: how a C# program runs, as linked blocks. */
function motif() {
  const box = (x, y, w, title, sub) =>
    `<g transform="translate(${x} ${y})"><rect width="${w}" height="92" rx="16" fill="#171a3a" stroke="#7c5cff" stroke-width="2"/><text x="22" y="40" font-family="Mono" font-size="24" font-weight="600" fill="#fff">${title}</text><text x="22" y="68" font-family="Inter" font-size="17" fill="#a9b0e0">${sub}</text></g>`;
  const link = (d) => `<path d="${d}" fill="none" stroke="#5ee7df" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 9"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 420" width="520" height="420">
${link('M140 92 V150 H260 V164')}${link('M260 256 V300 H150 V322')}${link('M260 300 H380 V322')}
${box(20, 0, 240, 'Program.cs', 'C# source')}${box(130, 164, 260, 'IL + metadata', 'the assembly')}${box(30, 322, 230, 'JIT', 'native code')}${box(290, 322, 210, 'CLR', 'runs it safely')}
<g fill="#5ee7df"><circle cx="140" cy="92" r="6"/><circle cx="260" cy="164" r="6"/><circle cx="150" cy="322" r="6"/><circle cx="380" cy="322" r="6"/></g></svg>`;
}

const chips = (size) =>
  `<div class="chips" style="font-size:${size}px">${STATS.map(([n, l]) => `<span><b>${n}</b> ${l}</span>`).join('')}</div>`;
const page = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;overflow:hidden;color:#fff;font-family:Inter;position:relative;
background:radial-gradient(circle at 88% 8%,#4b2aa8 0,transparent 46%),linear-gradient(140deg,#10132e 0%,#0b0d17 58%,#1b1450 100%)}
body::before{content:'';position:absolute;inset:0;background-image:linear-gradient(#ffffff0a 1px,transparent 1px),linear-gradient(90deg,#ffffff0a 1px,transparent 1px);background-size:44px 44px}
.abs{position:absolute} h1{font-weight:800;letter-spacing:-.02em;line-height:1.04} .tag{font-weight:600;color:#c9c3ff}
.sub{color:#5ee7df;font-weight:600;letter-spacing:.02em} .who{color:#d7dbf5;line-height:1.5} .who b{color:#fff;font-weight:600}
.chips{display:flex;flex-wrap:wrap;gap:.55em} .chips span{border:1px solid #6d5ae0;background:#1a1c44cc;border-radius:99px;padding:.36em .85em;white-space:nowrap;color:#e6e8ff} .chips b{color:#fff}
.soon{display:inline-block;border:2px solid #ffcf66;color:#ffcf66;border-radius:10px;padding:.2em .7em;font-weight:700}
</style><body>${body}</body>`;
const who = (size) => `<div class="who" style="font-size:${size}px"><b>${COLLEGE}</b><br>${CREDIT}</div>`;
const head = (title, tag, sub) =>
  `<h1 style="font-size:${title}px">C# .NET<br>Learning Lab</h1><p class="tag" style="font-size:${tag}px;margin-top:.7em">${TAGLINE}</p><p class="sub" style="font-size:${sub}px;margin-top:.6em">${COURSE}</p>`;

const banner = page(1600, 500, `<div class="abs" style="left:80px;top:34px;width:920px">
<div style="display:flex;align-items:center;gap:24px">${mark(84)}<h1 style="font-size:66px">${TITLE}</h1></div>
<p class="tag" style="font-size:32px;margin-top:16px">${TAGLINE}</p><p class="sub" style="font-size:24px;margin-top:8px">${COURSE}</p>
<div style="margin-top:18px;width:880px">${chips(18)}</div></div>
<div class="abs" style="left:80px;bottom:22px">${who(19)}</div>
<div class="abs" style="right:60px;top:40px">${motif()}</div>`);

const card = (w, h) => page(w, h, `<div class="abs" style="left:64px;top:40px;width:${w - 128}px">
<div style="display:flex;align-items:center;gap:26px">${mark(96)}<p class="sub" style="font-size:30px">${COURSE}</p></div>
<h1 style="font-size:84px;margin-top:28px">${TITLE}</h1>
<p class="tag" style="font-size:38px;margin-top:18px">${TAGLINE}</p>
<div style="margin-top:28px">${chips(22)}</div></div>
<div class="abs" style="left:64px;bottom:30px">${who(21)}</div>`);

const poster = (w, h, pad, launch, compact = false) => page(w, h, `<div class="abs" style="left:80px;right:80px;top:${pad}px">
${mark(110)}<div style="margin-top:36px">${head(compact ? 84 : h < 1500 ? 100 : 118, compact ? 36 : 42, compact ? 28 : 32)}</div>
${compact ? '' : `<p style="margin-top:36px;font-size:31px;line-height:1.45;color:#e6e8ff;max-width:900px">See how C# and .NET work with step-by-step labs, read solved programs, and practise with quizzes and projects.</p>`}
<div style="margin-top:34px;width:920px">${chips(compact ? 24 : h < 1500 ? 26 : 29)}</div></div>
<div class="abs" style="left:80px;right:80px;bottom:${pad}px">${launch}<div style="margin-top:34px">${who(25)}</div></div>`);

const soon = `<span class="soon" style="font-size:30px">Launching soon</span><p style="font-family:Mono;font-size:25px;margin-top:18px;color:#fff">sbccas.github.io/CSharp-DotNet-Programming/</p>`;
const qr = await QRCode.toString(URL_LIVE, { type: 'svg', margin: 2, errorCorrectionLevel: 'M' });
const withQr = `<div style="display:flex;align-items:center;gap:32px"><div style="width:230px;height:230px;background:#fff;border-radius:14px;overflow:hidden">${qr}</div>
<div><span class="soon" style="font-size:28px">PRE-LAUNCH</span><p style="font-size:24px;margin-top:14px;line-height:1.5;color:#d7dbf5;max-width:620px">The site is not live yet. Test this code after deployment before you share this poster.</p></div></div>`;

const browser = await chromium.launch(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : {});
try {
  const tab = await browser.newPage({ deviceScaleFactor: 1 });
  const shoot = async (file, w, h, html, options = {}) => {
    await tab.setViewportSize({ width: w, height: h });
    await tab.setContent(html);
    await tab.evaluate(() => document.fonts.ready);
    const clipped = await tab.evaluate(() =>
      [...document.querySelectorAll('h1,p,span,div.who')].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
      }).length);
    const overlap = await tab.evaluate(() => {
      const [a, b] = [...document.querySelectorAll('body > .abs')].map((e) => e.getBoundingClientRect());
      return a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    });
    if (overlap) throw new Error(`${file}: the top and bottom blocks overlap`);
    if (clipped) throw new Error(`${file}: ${clipped} element(s) outside the canvas`);
    await tab.screenshot({ path: path.resolve(out, file), ...options });
    console.log(`Wrote ${path.relative(root, path.resolve(out, file))} (${w}x${h})`);
  };
  await shoot('readme-banner.png', 1600, 500, banner);
  await shoot('github-social-preview.png', 1280, 640, card(1280, 640));
  await shoot('../../../website/public/og-image.png', 1200, 630, card(1200, 630));
  await shoot('student-launch-poster.png', 1080, 1350, poster(1080, 1350, 56, soon));
  await shoot('whatsapp-status.png', 1080, 1920, poster(1080, 1920, 220, soon));
  await shoot('student-launch-poster-qr-prelaunch.png', 1080, 1350, poster(1080, 1350, 60, withQr, true));
  await shoot('whatsapp-status-qr-prelaunch.png', 1080, 1920, poster(1080, 1920, 220, withQr));
  const icon = (n) => `<!doctype html><style>*{margin:0;padding:0}svg{display:block}</style>${mark(n)}`;
  for (const n of [32, 180, 192, 512])
    await shoot(n === 180 ? '../../../website/public/apple-touch-icon.png' : `icon-${n}.png`, n, n, icon(n), { omitBackground: true });
} finally {
  await browser.close();
}
writeFileSync(path.join(out, 'project-mark.svg'), mark(64).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ') + '\n');
writeFileSync(path.join(root, 'website/public/hero-art.svg'), motif().replace(/font-family="(Mono|Inter)"/g, (_, f) => `font-family="${f === 'Mono' ? 'ui-monospace, Consolas, monospace' : 'system-ui, sans-serif'}"`) + '\n');
console.log('Wrote project-mark.svg and website/public/hero-art.svg');
