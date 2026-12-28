// Renders public/og-image.png (1200×630) from an HTML card with Playwright: `npm run og-image`.
// Playwright is not a project dependency. The script uses an installed copy (`npx playwright install chromium`
// or a preinstalled one); set PLAYWRIGHT_MODULE / CHROMIUM_PATH to point at a specific install.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { site } from '../src/lib/site.mjs';

const require = createRequire(import.meta.url);
const candidates = [process.env.PLAYWRIGHT_MODULE, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean);
let chromium;
for (const name of candidates) { try { ({ chromium } = require(name)); break; } catch {} }
if (!chromium) throw new Error('Playwright not found. Install it (npx playwright install chromium) or set PLAYWRIGHT_MODULE.');
const executablePath = process.env.CHROMIUM_PATH;

const read = path => fs.readFileSync(new URL(path, import.meta.url));
const font = name => `url(data:font/woff2;base64,${read(`../public/fonts/${name}`).toString('base64')})`;
const chart = id => `<div class="chart ${['chemistry', 'spreadsheets', 'reading'].includes(id) ? 'wide' : ''}"><i></i><div class="sheet">${read(`../src/assets/charts/${id}.svg`)}</div><b></b></div>`;
const order = ['chemistry', 'physics', 'biology', 'earth', 'geometry', 'astronomy', 'kids', 'reading'];

// The wall from the home page: the headline above, a row of charts below, running off both edges.
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:'Sofia Sans';src:${font('sofia-sans-latin-wght-normal.woff2')};font-weight:1 1000}
  @font-face{font-family:'Sofia Sans Extra Condensed';src:${font('sofia-sans-extra-condensed-latin-wght-normal.woff2')};font-weight:1 1000}
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;background:#c6dbd5;color:#0b2a24;font-family:'Sofia Sans';overflow:hidden}
  header{height:268px;padding:42px 56px 0}
  h1{font:800 92px/.95 'Sofia Sans Extra Condensed'}
  p{margin-top:16px;font-size:29px;font-weight:500}
  .rail{height:18px;background:linear-gradient(#a9743f 0 13px,#7c5128 13px)}
  .charts{display:flex;gap:30px;margin-left:-60px;width:1700px}
  .chart{flex:none;width:226px}.chart.wide{width:430px}
  i{display:block;height:15px;margin:0 -8px;background:linear-gradient(#5b6b67,#20302d 45%,#0d1b18);border-radius:2px;position:relative;z-index:1}
  .sheet{height:272px;padding:9px;background:#fff;box-shadow:3px 7px 12px rgba(0,25,20,.3)}
  .sheet svg{display:block;width:100%;height:100%}
  b{display:block;height:11px;margin:0 -14px;background:linear-gradient(#3a4a46,#0d1b18);border-radius:2px}
</style></head><body>
<header><h1>${site.name}</h1><p>Free interactive labs for science, math, spreadsheets,<br>coding and reading. No sign-up.</p></header>
<div class="rail"></div><div class="charts">${order.map(chart).join('')}</div>
</body></html>`;

const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'networkidle' }).catch(() => page.setContent(html));
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: new URL('../public/og-image.png', import.meta.url).pathname });
await browser.close();
console.log('Wrote public/og-image.png (1200×630).');
