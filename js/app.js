// KMeans × KV cache — 단계 진행, k 조절, 캔버스 클러스터링 애니메이션.
'use strict';

const TOKENS = ['KV', '캐', '시', '를', 'K', 'Means', '로', '줄', '입', '니', '다', '.'];
// 2차원 투영 좌표 (0..1). 네 덩어리로 흩어져 있어 클러스터링이 눈에 보인다.
const POINTS = [
  [0.17, 0.22], [0.26, 0.14], [0.12, 0.32],
  [0.62, 0.17], [0.73, 0.25], [0.66, 0.32],
  [0.21, 0.72], [0.31, 0.80], [0.15, 0.86],
  [0.70, 0.69], [0.81, 0.78], [0.63, 0.87],
];
function themeColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n) => cs.getPropertyValue(n).trim();
  return { paper: v('--paper'), card: v('--card'), ink: v('--ink'), muted: v('--muted'), rule: v('--rule'), accent: v('--accent') };
}
function clusterInk(c) {
  return [c.accent, c.ink, c.muted, c.accent + 'cc', c.ink + 'aa', c.muted + 'bb'];
}

const el = {
  tokens: document.getElementById('tokens'),
  vectors: document.getElementById('vectors'),
  cache: document.getElementById('cache'),
  logits: document.getElementById('logits'),
  plot: document.getElementById('plot'),
  iter: document.getElementById('iter'),
  centroids: document.getElementById('centroids'),
  k: document.getElementById('k'),
  kval: document.getElementById('kval'),
  play: document.getElementById('play'),
  stepBtn: document.getElementById('step'),
  note: document.getElementById('stageNote'),
  steps: [...document.querySelectorAll('.pipe .step')],
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ctx = el.plot.getContext('2d');
const state = { k: 4, step: 0, playing: false, iter: 0, timer: null, raf: null };
let centers = [];
let assign = [];
let history = [];

/* ── 데이터 ──────────────────────────────────────────────────────────── */
function initCenters(k) {
  // 결정적 초기화: 점들을 고르게 훑어 k개를 고른다.
  const idx = [];
  for (let i = 0; i < k; i++) idx.push(Math.round((i * (POINTS.length - 1)) / Math.max(k - 1, 1)));
  return idx.map((i) => POINTS[i].slice());
}

function assignPoints() {
  return POINTS.map(([x, y]) => {
    let best = 0;
    let bestD = Infinity;
    centers.forEach(([cx, cy], ci) => {
      const d = (x - cx) ** 2 + (y - cy) ** 2;
      if (d < bestD) { bestD = d; best = ci; }
    });
    return best;
  });
}

function moveCenters() {
  const sums = centers.map(() => [0, 0, 0]);
  assign.forEach((ci, i) => {
    sums[ci][0] += POINTS[i][0];
    sums[ci][1] += POINTS[i][1];
    sums[ci][2] += 1;
  });
  return centers.map(([cx, cy], ci) => {
    const [sx, sy, n] = sums[ci];
    return n ? [sx / n, sy / n] : [cx, cy];
  });
}

function kmeansIteration() {
  assign = assignPoints();
  centers = moveCenters();
  state.iter += 1;
  history.push({ centers: centers.map((c) => c.slice()), assign: assign.slice() });
  el.iter.textContent = state.iter;
  el.centroids.textContent = centers.length;
}

/* ── 그리기 ──────────────────────────────────────────────────────────── */
const PAD = 28;

function toPx([x, y]) {
  const w = el.plot.width;
  const h = el.plot.height;
  return [PAD + x * (w - PAD * 2), PAD + y * (h - PAD * 2)];
}

function draw(fade = 1) {
  const w = el.plot.width;
  const h = el.plot.height;
  const c = themeColors();
  const CLUSTER_INK = clusterInk(c);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = c.card;
  ctx.fillRect(0, 0, w, h);

  // 옅은 격자
  ctx.strokeStyle = c.rule;
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const x = PAD + (i * (w - PAD * 2)) / 6;
    const y = PAD + (i * (h - PAD * 2)) / 6;
    ctx.beginPath(); ctx.moveTo(x, PAD); ctx.lineTo(x, h - PAD); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(PAD, y); ctx.lineTo(w - PAD, y); ctx.stroke();
  }

  const showCenters = state.step >= 4;

  if (showCenters) {
    // 점 → 중심 연결선
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = c.muted + '66';
    POINTS.forEach((p, i) => {
      const c = centers[assign[i] || 0];
      if (!c) return;
      const [x1, y1] = toPx(p);
      const [x2, y2] = toPx(c);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  // 점
  POINTS.forEach((p, i) => {
    const [x, y] = toPx(p);
    const ci = showCenters ? (assign[i] || 0) : 0;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = showCenters ? CLUSTER_INK[ci % CLUSTER_INK.length] : c.muted;
    ctx.globalAlpha = showCenters && !isKept(i) ? 0.45 : 1;
    ctx.fill();
    ctx.globalAlpha = 1 * fade;
    ctx.strokeStyle = c.card;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = c.muted;
    ctx.font = '11px ui-monospace, Consolas, monospace';
    ctx.fillText(TOKENS[i], x + 9, y - 8);
  });

  // 중심
  if (showCenters) {
    centers.forEach((c, ci) => {
      const [x, y] = toPx(c);
      ctx.strokeStyle = CLUSTER_INK[ci % CLUSTER_INK.length];
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y);
      ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6);
      ctx.stroke();
    });
  }
}

/* ── 각 단계 렌더 ────────────────────────────────────────────────────── */
let kept = new Set();

function isKept(i) {
  return kept.has(i);
}

function nearestToCenters() {
  const best = new Map();
  POINTS.forEach((p, i) => {
    const ci = assign[i] || 0;
    const c = centers[ci];
    if (!c) return;
    const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2;
    if (!best.has(ci) || d < best.get(ci).d) best.set(ci, { i, d });
  });
  return new Set([...best.values()].map((v) => v.i));
}

function renderTokens() {
  el.tokens.replaceChildren(...TOKENS.map((t, i) => {
    const span = document.createElement('span');
    span.className = 'tok';
    if (state.step >= 5 && kept.has(i)) span.classList.add('kept');
    else if (state.step >= 1) span.classList.add('on');
    span.textContent = t;
    return span;
  }));
}

function renderVectors() {
  const bars = TOKENS.map((_, i) => {
    const b = document.createElement('div');
    b.className = 'vec';
    const h = state.step >= 2 ? 18 + ((i * 37) % 42) : 6;
    b.style.height = h + 'px';
    b.style.background = state.step >= 5 && kept.has(i) ? 'var(--accent)' : 'var(--track)';
    b.style.opacity = state.step >= 5 && !kept.has(i) ? '.35' : '1';
    return b;
  });
  el.vectors.replaceChildren(...bars);
}

function renderCache() {
  if (state.step < 4) {
    el.cache.innerHTML = '<span class="count">아직 비어 있음</span>';
    return;
  }
  const slots = TOKENS.map((_, i) => {
    const d = document.createElement('div');
    d.className = 'slot';
    if (state.step >= 5) d.classList.add(kept.has(i) ? 'keep' : 'drop');
    return d;
  });
  const count = document.createElement('span');
  count.className = 'count';
  count.textContent = state.step >= 5 ? `${TOKENS.length} → ${kept.size}` : `${centers.length}개 중심`;
  el.cache.replaceChildren(...slots, count);
}

function renderLogits() {
  const vals = [12, 26, 18, 44, 9, 31, 14, 22];
  const win = 3;
  el.logits.replaceChildren(...vals.map((v, i) => {
    const b = document.createElement('div');
    b.className = 'lg';
    b.style.height = (state.step >= 6 ? v + 6 : 6) + 'px';
    if (state.step >= 6 && i === win) b.classList.add('win');
    return b;
  }));
}

function highlight(step) {
  el.steps.forEach((s) => s.classList.toggle('active', Number(s.dataset.step) === step));
}

/* ── 진행 ────────────────────────────────────────────────────────────── */
function reset(k = state.k) {
  state.k = k;
  state.step = 0;
  state.iter = 0;
  state.playing = false;
  centers = initCenters(k);
  assign = assignPoints();
  history = [];
  kept = new Set();
  el.iter.textContent = '0';
  el.centroids.textContent = String(k);
  el.kval.textContent = String(k);
  el.k.value = String(k);
  el.play.setAttribute('aria-pressed', 'false');
  el.play.textContent = '재생';
  clearInterval(state.timer);
  render();
}

function render() {
  renderTokens();
  renderVectors();
  renderCache();
  renderLogits();
  highlight(state.step);
  draw();
}

function advance() {
  if (state.step >= 6) {
    state.playing = false;
    el.play.setAttribute('aria-pressed', 'false');
    el.play.textContent = '다시 재생';
    clearInterval(state.timer);
    return;
  }
  state.step += 1;
  if (state.step === 4) {
    state.iter = 0;
    centers = initCenters(state.k);
    assign = assignPoints();
  }
  if (state.step === 5) {
    for (let i = 0; i < 4; i++) kmeansIteration();
    kept = nearestToCenters();
  }
  render();
  if (state.step >= 5) {
    el.note.textContent = `클러스터 ${state.k}개로 묶고, 중심에 가장 가까운 토큰 ${kept.size}개만 캐시에 남겼습니다.`;
  } else {
    el.note.textContent = `${state.step}단계 · ${['토큰으로 쪼개기', '토큰별 벡터', '2차원 투영', '클러스터링', '대표만 남기기', '다음 토큰 고르기'][state.step - 1] || ''}`;
  }
}

function play() {
  if (state.playing) {
    state.playing = false;
    el.play.setAttribute('aria-pressed', 'false');
    el.play.textContent = '재생';
    clearInterval(state.timer);
    return;
  }
  if (state.step >= 6) reset(state.k);
  state.playing = true;
  el.play.setAttribute('aria-pressed', 'true');
  el.play.textContent = '일시정지';
  const tick = reduced ? 900 : 1150;
  state.timer = setInterval(advance, tick);
  advance();
}

/* ── 이벤트 ──────────────────────────────────────────────────────────── */
el.play.addEventListener('click', play);
el.stepBtn.addEventListener('click', () => {
  clearInterval(state.timer);
  state.playing = false;
  el.play.setAttribute('aria-pressed', 'false');
  el.play.textContent = '재생';
  advance();
});
el.k.addEventListener('input', () => {
  const k = Number(el.k.value);
  el.kval.textContent = String(k);
  reset(k);
});

// 단계 카드 클릭 → 그 단계로 이동
el.steps.forEach((s) => s.addEventListener('click', () => {
  const target = Number(s.dataset.step);
  clearInterval(state.timer);
  state.playing = false;
  el.play.setAttribute('aria-pressed', 'false');
  el.play.textContent = '재생';
  state.step = Math.max(0, target - 1);
  if (state.step === 3) { centers = initCenters(state.k); assign = assignPoints(); }
  advance();
}));

// 창 크기 변화 시 캔버스 비율 유지
const resize = () => {
  const cssW = el.plot.clientWidth || 720;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  el.plot.width = Math.round(cssW * dpr);
  el.plot.height = Math.round(cssW * 0.5 * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.scale(1, 1);
  draw();
};
addEventListener('resize', resize);

reset(4);
resize();
render();


/* ── 테마 · 읽기 진행 ───────────────────────────────────────────────── */
const themeBtn = document.getElementById('themeToggle');
const savedTheme = document.documentElement.dataset.theme || 'light';
themeBtn.textContent = savedTheme === 'dark' ? '라이트' : '다크';
themeBtn.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  themeBtn.textContent = next === 'dark' ? '라이트' : '다크';
  try { localStorage.setItem('kv-kmeans-theme', next); } catch {}
  draw();
});

const bar = document.getElementById('readProgress');
const onScroll = () => {
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${h > 0 ? Math.min(scrollY / h, 1) : 0})`;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
