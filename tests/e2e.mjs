// E2E: 렌더·재생·k 조절·캔버스·반응형 확인. NODE_PATH=$(npm root -g) node tests/e2e.mjs [url]
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://127.0.0.1:8250/';
const results = [];
const ok = (name, cond, extra = '') => {
  results.push({ name, pass: !!cond });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  [' + extra + ']' : ''}`);
};

const browser = await chromium.launch();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));

await page.goto(BASE, { waitUntil: 'load', timeout: 60000 });

ok('title', (await page.title()).includes('KV 캐시'));
ok('h1', (await page.locator('h1').innerText()).includes('KV'));
ok('tokens rendered', (await page.locator('.tok').count()) === 12);
ok('steps rendered', (await page.locator('.pipe .step').count()) === 6);

// 캔버스가 실제로 그려졌는지(픽셀 다양성)
const canvasPainted = await page.evaluate(() => {
  const c = document.getElementById('plot');
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  const seen = new Set();
  for (let i = 0; i < d.length; i += 4 * 97) seen.add(`${d[i]},${d[i + 1]},${d[i + 2]}`);
  return seen.size;
});
ok('canvas painted', canvasPainted > 3, `${canvasPainted} colors`);

// 재생 → 단계 진행
await page.click('#play');
await page.waitForTimeout(2600);
const active = await page.locator('.pipe .step.active').count();
ok('play advances steps', active === 1, `active=${active}`);

// 끝까지 진행 후 캐시 축소 확인
for (let i = 0; i < 5; i++) { await page.click('#step'); await page.waitForTimeout(120); }
const cacheText = await page.locator('#cache .count').innerText();
ok('cache shrinks 12 -> k', /12 → 4/.test(cacheText), cacheText);

// k 변경
await page.locator('#k').fill('2');
await page.locator('#k').dispatchEvent('input');
await page.waitForTimeout(200);
ok('k reflected', (await page.locator('#kval').innerText()) === '2');

// k=2로 다시 끝까지
for (let i = 0; i < 6; i++) { await page.click('#step'); await page.waitForTimeout(100); }
const cacheText2 = await page.locator('#cache .count').innerText();
ok('cache follows k=2', /12 → 2/.test(cacheText2), cacheText2);

// 로짓 승자 표시
ok('argmax highlighted', (await page.locator('.lg.win').count()) === 1);

// 링크·표
ok('sources table', (await page.locator('#spec table tr').count()) >= 6);
ok('source link', await page.locator('footer a[href*="x.com"]').count() === 1);

// 넘침 없음
const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
ok('no horizontal overflow', ov <= 1, `overflow=${ov}`);
await page.screenshot({ path: 'tests/shot-desktop.png', fullPage: false });

// 모바일
const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
await m.goto(BASE, { waitUntil: 'load', timeout: 60000 });
const ovm = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
ok('mobile no overflow', ovm <= 1, `overflow=${ovm}`);
ok('mobile canvas visible', await m.locator('#plot').isVisible());
await m.screenshot({ path: 'tests/shot-mobile.png', fullPage: false });

ok('no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
await browser.close();

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length) { console.log('FAILED:', failed.map((f) => f.name).join(', ')); process.exit(1); }
