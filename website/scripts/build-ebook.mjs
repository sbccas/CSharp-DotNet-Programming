// Prints the course book page of the LOCAL REVIEW build to PDF with page numbers.
// Usage: npm run build:review && npm run ebook   (PW_CHROME_PATH selects an installed Chrome)
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { pdfDestinations } from './lib/pdf-destinations.mjs';

const PORT = 4329;
const BASE = `http://127.0.0.1:${PORT}/CSharp-DotNet-Programming/`;
const OUT_DIR = path.resolve('..', '6_eBooks_ExtraResources', 'eBook', 'output');
const OUT = path.join(OUT_DIR, 'CSharp-DotNet-403-course-book-DRAFT.pdf');

const server = spawn(process.execPath, ['scripts/serve-dist.mjs', '--review', String(PORT)], { stdio: 'ignore' });
let browser;
try {
  browser = await chromium.launch(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : {});
  const page = await browser.newPage();
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await page.goto(`${BASE}resources/ebook/`, { waitUntil: 'load', timeout: 120_000 });
      if (res?.status() !== 200) throw new Error(`eBook page answered ${res?.status()}; run "npm run build:review" first`);
      break;
    } catch (e) {
      if (attempt >= 20 || !String(e).includes('ERR_CONNECTION_REFUSED')) throw e;
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  await page.emulateMedia({ media: 'print', colorScheme: 'light' });
  // Inter and JetBrains Mono lack some symbols. Noto Sans Math (OFL-1.1) supplies them, so that no system font is
  // embedded in the book. It is added here only, so the website does not deliver it.
  const symbols = readFileSync('node_modules/@fontsource/noto-sans-math/files/noto-sans-math-latin-400-normal.woff2');
  await page.addStyleTag({
    content: `@font-face { font-family: 'Noto Sans Math'; src: url(data:font/woff2;base64,${symbols.toString('base64')}) format('woff2'); }`,
  });
  const stats = await page.evaluate(async () => {
    const book = document.querySelector('.ebook');
    // Links into the website become links inside the book where the lesson is in the book, otherwise plain text,
    // so that no local server address is written into the PDF.
    // Long names such as Microsoft.Extensions.Configuration may wrap after a dot inside a table cell. Without this a
    // table can grow wider than the page, and Chrome then shrinks every page of the book to fit it.
    for (const code of book.querySelectorAll('td code, th code')) {
      const parts = code.textContent.split(/(?<=\w\.)(?=[A-Za-z])/);
      if (parts.length > 1) code.replaceChildren(...parts.flatMap((part, i) => (i ? [document.createElement('wbr'), part] : [part])));
    }
    const SANS = "'Inter Variable', 'Noto Sans Math', sans-serif";
    const MONO = "'JetBrains Mono Variable', 'Noto Sans Math', monospace";
    const elements = [document.documentElement, document.body, ...document.body.querySelectorAll('*')];
    const families = elements.map((el) => (/mono|consolas/i.test(getComputedStyle(el).fontFamily) ? MONO : SANS));
    elements.forEach((el, i) => el.style.setProperty('font-family', families[i], 'important'));
    await document.fonts.load("10px 'Noto Sans Math'", '\u2192\u2260\u2265\u2282');
    const titles = new Map();
    for (const a of book.querySelectorAll('[data-ebook-lesson]')) titles.set(a.querySelector('h1')?.textContent?.split(' ')[0], a.id);
    for (const link of document.querySelectorAll('a[href]')) {
      const href = link.getAttribute('href');
      if (href.startsWith('#') || /^https?:/.test(href)) continue;
      const code = /\/unit-\d\/(\d+)-(\d+)-/.exec(href);
      const target = code && titles.get(`${code[1]}.${Number(code[2])}`);
      if (target) link.setAttribute('href', `#${target}`);
      else link.removeAttribute('href');
    }
    for (const d of book.querySelectorAll('details')) d.open = true;
    // A short program stays on one page. A long one may continue on the next, so that no page is left half empty.
    for (const pre of book.querySelectorAll('pre')) pre.style.breakInside = pre.offsetHeight < 260 ? 'avoid' : 'auto';
    const images = [...book.querySelectorAll('img')];
    for (const img of images) img.loading = 'eager';
    await Promise.all(images.map((img) => img.decode().catch(() => {})));
    return {
      lessons: book.querySelectorAll('[data-ebook-lesson]').length,
      images: images.length,
      broken: images.filter((i) => !i.naturalWidth).map((i) => i.alt),
    };
  });
  if (stats.lessons !== 64) throw new Error(`Expected 64 lessons, found ${stats.lessons}`);
  if (stats.broken.length) throw new Error(`Images that did not load: ${stats.broken.join('; ')}`);
  mkdirSync(OUT_DIR, { recursive: true });
  const options = {
    format: 'A4',
    printBackground: true,
    margin: { top: '18mm', bottom: '18mm', left: '15mm', right: '15mm' },
    outline: true,
    tagged: true,
    timeout: 600_000,
  };
  // Print once to learn where each part starts, write those page numbers into the contents, print again, and
  // check that the second print still puts every part on the page the contents names.
  const first = pdfDestinations(await page.pdf(options));
  const wanted = await page.evaluate((pages) => {
    const cells = [...document.querySelectorAll('[data-page-for]')];
    for (const cell of cells) cell.textContent = String(pages[cell.dataset.pageFor] ?? '?');
    return cells.map((cell) => cell.dataset.pageFor);
  }, Object.fromEntries(first.destinations));
  const pdf = await page.pdf(options);
  const second = pdfDestinations(pdf);
  const moved = wanted.filter((id) => !first.destinations.get(id) || first.destinations.get(id) !== second.destinations.get(id));
  if (wanted.length === 0 || moved.length) throw new Error(`Contents page numbers are not reliable for: ${moved.join(', ')}`);
  writeFileSync(OUT, pdf);
  console.log(
    `eBook written: ${path.relative(path.resolve('..'), OUT)} (${stats.lessons} lessons, ${stats.images} images, ` +
      `${second.pages} pages, ${wanted.length} contents page numbers, ${(statSync(OUT).size / 1e6).toFixed(1)} MB)`,
  );
} finally {
  await browser?.close();
  server.kill();
}
