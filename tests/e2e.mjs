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

// 원본 장면 도해(SVG)
await page.locator('#original img').scrollIntoViewIfNeeded();
await page.waitForFunction(() => {
  const i = document.querySelector('#original img');
  return i && i.complete && i.naturalWidth > 0;
}, null, { timeout: 15000 });
const fig = await page.evaluate(() => {
  const i = document.querySelector('#original img');
  return { w: i.naturalWidth, h: i.naturalHeight };
});
ok('figure svg loaded', fig.w === 1200 && fig.h === 1200, `${fig.w}x${fig.h}`);
// 애니메이션 여부: 같은 영역을 시간차로 캡처해 다른지 확인
const animBox = await page.locator('#original img').boundingBox();
const frames = new Set();
for (let i = 0; i < 3; i++) {
  const shot = await page.screenshot({ clip: animBox });
  frames.add(shot.length + ':' + require('crypto').createHash('md5').update(shot).digest('hex'));
  await page.waitForTimeout(700);
}
ok('svg is animated', frames.size >= 2, `${frames.size} distinct frames`);

const svgResp = await page.request.get(new URL('assets/original-scene.svg', page.url()).href);
ok('svg served', svgResp.status() === 200 && (await svgResp.body()).length > 5000);

// 원본 움직이는 장면(video)
const vid = await page.evaluate(async () => {
  const v = document.querySelector('#original video');
  if (!v) return { ok: false };
  v.muted = true;
  try { await v.play(); } catch {}
  await new Promise((r) => setTimeout(r, 400));
  return {
    ok: true,
    loop: v.loop, muted: v.muted, autoplay: v.autoplay, inline: v.playsInline,
    ready: v.readyState, dur: Number(v.duration.toFixed(2)), w: v.videoWidth,
    paused: v.paused, poster: !!v.poster,
  };
});
ok('original video present', vid.ok === true);
ok('video attributes (loop/muted/autoplay)', vid.loop && vid.muted && vid.autoplay);
ok('video metadata', vid.ready >= 2 && Math.abs(vid.dur - 0.3) < 0.06 && vid.w === 1210, `ready=${vid.ready} dur=${vid.dur} w=${vid.w}`);
ok('video plays', vid.paused === false);
ok('video poster', vid.poster === true);
const mp4 = await page.request.get(new URL('assets/tweet-original.mp4', page.url()).href);
ok('mp4 served', mp4.status() === 200 && (await mp4.body()).length > 50000);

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

// 다국어: 모든 키가 채워지는지 + 전환·저장 확인
const missing = await page.evaluate(() => {
  const els = [...document.querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-attr]')];
  return els.filter((el) => {
    const k = el.getAttribute('data-i18n') || el.getAttribute('data-i18n-html') ||
      (el.getAttribute('data-i18n-attr') || '').split(':').pop();
    const d = window.KV_I18N[document.documentElement.dataset.lang] || {};
    return !Object.prototype.hasOwnProperty.call(d, k);
  }).length;
});
ok('i18n keys complete (ko)', missing === 0, `missing=${missing}`);

await page.click('.languages button[data-lang="en"]');
await page.waitForTimeout(250);
ok('switch to EN', (await page.locator('h1').innerText()).includes('KV cache'));
ok('html lang en', (await page.getAttribute('html', 'lang')) === 'en');
ok('title translated', (await page.title()).includes('KMeans'));
ok('nav labels EN', (await page.locator('nav a').first().innerText()) === 'Demo');
ok('EN no missing keys', await page.evaluate(() => {
  const d = window.KV_I18N.en;
  return [...document.querySelectorAll('[data-i18n]')].every((el) => Object.prototype.hasOwnProperty.call(d, el.getAttribute('data-i18n')));
}));

await page.reload({ waitUntil: 'load', timeout: 60000 });
ok('language persists', (await page.getAttribute('html', 'lang')) === 'en');
ok('pressed state restored', await page.getAttribute('.languages button[data-lang="en"]', 'aria-pressed') === 'true');

for (const code of ['cn', 'jp']) {
  await page.click(`.languages button[data-lang="${code}"]`);
  await page.waitForTimeout(200);
  const lang = await page.getAttribute('html', 'lang');
  ok(`switch to ${code}`, code === 'cn' ? lang === 'zh-CN' : lang === 'ja', lang);
  const h1 = await page.locator('h1').innerText();
  ok(`${code} h1 has no leftover EN`, !h1.includes('with KMeans') && !h1.includes('Shrinking'), h1.slice(0, 40));
}

await page.click('.languages button[data-lang="ko"]');
await page.waitForTimeout(200);

ok('no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
await browser.close();

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length) { console.log('FAILED:', failed.map((f) => f.name).join(', ')); process.exit(1); }
