// Builds the 1200 × 630 JPEG share cards that Facebook, LinkedIn, X and WhatsApp show
// when a page is shared (they do not display SVG):
//   images/og/home.jpg, images/og/<slug>.jpg for each project, and images/og/pond.jpg
// plus favicon-48.png and apple-touch-icon.png from favicon.svg
// Needs Chrome or Chromium. Run from tools/:  npm run og
//   CHROME=/path/to/chrome   if Chrome is not at /usr/bin/google-chrome
//   POND_URL=http://localhost:8000/pond/index.html   to also capture the pond (needs a local server)
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'images/og');
const projects = JSON.parse(await readFile(path.join(root, 'data/projects.json'), 'utf8'));
const dataUri = async (file, type) =>
  `data:${type};base64,${(await readFile(path.join(root, file))).toString('base64')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const base = `
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; font-family: system-ui, sans-serif;
         background: radial-gradient(ellipse at 20% 30%, #346b59, #112f29 60%, #0d2621); color: #e6efe9; }
  .eyebrow { color: #b7dfad; font-size: 22px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  h1 { font: 400 64px/1.05 Georgia, serif; color: #fffdf7; }
  .by { color: #c4d6cc; font-size: 24px; }
  .by b { color: #fffdf7; }
`;

function projectCard(p, image, index) {
  return `<style>${base}
    body { display: grid; grid-template-columns: 560px 1fr; gap: 48px; align-items: center; padding: 64px; }
    .copy { display: grid; gap: 26px; }
    .summary { font-size: 26px; line-height: 1.45; color: #e6efe9; }
    .frame { border-radius: 28px; overflow: hidden; border: 2px solid #2f5a4d; box-shadow: 0 30px 60px rgba(0,0,0,.4); }
    .frame img { display: block; width: 100%; }
  </style>
  <div class="copy">
    <p class="eyebrow">Case study ${String(index + 1).padStart(2, '0')}</p>
    <h1>${esc(p.title)}</h1>
    <p class="summary">${esc(p.summary)}</p>
    <p class="by"><b>Anandu Ghosh</b> · Senior Software Developer</p>
  </div>
  <div class="frame"><img src="${image}" /></div>`;
}

function homeCard(portrait) {
  return `<style>${base}
    body { display: grid; grid-template-columns: 470px 1fr; align-items: center; }
    .portrait { height: 630px; background: url(${portrait}) center 18% / cover;
                filter: grayscale(.35) brightness(.9); mask-image: linear-gradient(to right, #000 70%, transparent); }
    .copy { display: grid; gap: 24px; padding-right: 64px; }
    h1 { font-size: 84px; }
    .lead { font-size: 30px; color: #e6efe9; line-height: 1.4; }
    .tags { display: flex; gap: 12px; flex-wrap: wrap; }
    .tags span { padding: 8px 18px; border: 2px solid #4f8a74; border-radius: 40px; font-size: 22px; }
  </style>
  <div class="portrait"></div>
  <div class="copy">
    <p class="eyebrow">Senior Software Developer · 10+ years</p>
    <h1>Anandu Ghosh</h1>
    <p class="lead">Scalable web applications, product configurators and SaaS platforms.</p>
    <div class="tags"><span>PHP</span><span>Laravel</span><span>APIs</span><span>Cloud</span><span>Photography</span></div>
  </div>`;
}

function pondCard(shot) {
  return `<style>${base}
    body { background: #02060c url(${shot}) center / cover; display: flex; align-items: flex-end; padding: 56px; }
    .copy { display: grid; gap: 12px; padding: 28px 36px; border-radius: 24px;
            background: rgba(2, 10, 20, .62); border: 2px solid rgba(58, 168, 216, .6); }
    h1 { color: #bff0ff; font-size: 58px; }
    .by { color: #a9d6ee; }
  </style>
  <div class="copy"><h1>Bioluminescent Pond</h1><p class="by">An interactive 3D pond by <b>Anandu Ghosh</b></p></div>`;
}

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await mkdir(out, { recursive: true });

async function render(html, file) {
  await page.setContent(`<!doctype html><html><body>${html}</body></html>`, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(out, file), type: 'jpeg', quality: 86 });
  console.log(`images/og/${file}`);
}

await render(
  homeCard(await dataUri('images/banner-profile-anandu.webp', 'image/webp')),
  'home.jpg',
);
for (const [i, p] of projects.entries())
  await render(
    projectCard(p, await dataUri(`images/${p.image}`, 'image/svg+xml'), i),
    `${p.slug}.jpg`,
  );

// site icons: Google search favicon (48 px) and phone home-screen icon (180 px), from favicon.svg
const favicon = await dataUri('favicon.svg', 'image/svg+xml');
for (const [size, file] of [
  [48, '../../favicon-48.png'],
  [180, '../../apple-touch-icon.png'],
]) {
  await page.setViewport({ width: size, height: size });
  await page.setContent(
    `<!doctype html><html><body style="margin:0"><img src="${favicon}" width="${size}" height="${size}" style="display:block"></body></html>`,
    { waitUntil: 'load' },
  );
  await page.screenshot({ path: path.join(out, file), omitBackground: true });
  console.log(path.basename(file));
}
await page.setViewport({ width: 1200, height: 630 });

if (process.env.POND_URL) {
  // night-time pond with glowing ripples, controls hidden
  const pond = await browser.newPage();
  await pond.setViewport({ width: 1200, height: 630 });
  await pond.goto(`${process.env.POND_URL}?weather=clear&temp=22`, { waitUntil: 'networkidle2' });
  await pond.evaluate(() => {
    const s = document.getElementById('tm');
    s.value = 21.5;
    s.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await pond.mouse.click(600, 300);
  await new Promise((r) => setTimeout(r, 9000));
  await pond.addStyleTag({
    content: '#wxcard,#panel,#hint,#zm,#fs,#kickme{display:none!important}',
  });
  for (const [x, y] of [
    [520, 380],
    [640, 420],
    [760, 360],
    [600, 330],
  ]) {
    await pond.mouse.click(x, y);
    await new Promise((r) => setTimeout(r, 250));
  }
  await new Promise((r) => setTimeout(r, 700));
  const shot = `data:image/png;base64,${await pond.screenshot({ encoding: 'base64' })}`;
  await render(pondCard(shot), 'pond.jpg');
}
await browser.close();
