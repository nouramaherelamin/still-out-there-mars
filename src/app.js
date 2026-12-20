/**
 * Main interactive engine for Still Out There — ملف Oppy
 * © 2026 Noura Maher Elamin. All rights reserved.
 */
import {
  IM, BG, LY, LD, FH, REG, SCENES as SC,
  SCENE_DESC, GO_LABELS, SRC_LABELS, SOURCE_URLS as L,
  PZO, PZL, PZS,
} from './scenes.js';

// Build-time hashed asset manifest (injected via esbuild `define`; empty in unbundled dev)
const ASSET_MAP = typeof __ASSET_MAP__ !== 'undefined' ? __ASSET_MAP__ : {};
const assetUrl = (p) => {
  const mapped = ASSET_MAP[p] || p;
  return mapped.startsWith('/') ? mapped : '/' + mapped;
};

const st = document.getElementById('stage');
const bg = document.getElementById('bg');
const tt = document.getElementById('toast');
let cur = -1, lock = false, picked = false, pendingScene = null;
const FLAT = true;

function hsLabel(a, idx) {
  if (a === 'next') return 'الانتقال إلى المشهد التالي';
  if (a === 'share') return 'مشاركة رابط القصة';
  if (a === 'pick') return 'تأكيد الإجابة والانتقال للمشهد التالي';
  if (a === 'z') return 'تكبير وفحص الحبيبات بالعدسة المكبّرة';
  if (a === 'cert') return 'اختبر معلوماتك واحصل على شهادة المحقق';
  const [k, ...rest] = a.split(':');
  const r = rest.join(':');
  if (k === 'go') return GO_LABELS[+r] || 'الانتقال إلى المشهد التالي';
  if (k === 't') { const txt = r.split('|')[0].trim(); return 'عرض معلومة: ' + txt; }
  if (k === 'a' || k === 'q') return 'اختيار الإجابة رقم ' + (idx + 1);
  if (k === 'c') { const i = r.indexOf(':'); const m = r.slice(i + 1); return 'فحص الأداة: ' + m.split(':')[0].trim(); }
  if (k === 'o') return 'اختيار طبقة ' + (PZL[r] || r);
  if (k === 'l') { const li = L.findIndex((u) => r.includes(u)); return li >= 0 ? SRC_LABELS[li] : 'فتح مصدر علمي من NASA في نافذة جديدة'; }
  return 'زر تفاعلي';
}

const RM = matchMedia('(prefers-reduced-motion: reduce)');
let AC, MS = true, mg, WN, wg, wf, AMB = 0, AQ;
try { const sv = localStorage.getItem('oppy_sound'); if (sv === '0') MS = false; } catch (e) {}

let orientTried = false;
function tryLockLandscape() {
  if (orientTried) return;
  orientTried = true;
  try {
    if (screen.orientation && typeof screen.orientation.lock === 'function' && document.fullscreenElement) {
      screen.orientation.lock('landscape').catch(() => {});
    }
  } catch (e) {}
}

function au() {
  tryLockLandscape();
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    mg = AC.createGain();
    mg.gain.value = MS ? 1 : 0;
    mg.connect(AC.destination);
    const n = AC.sampleRate * 3;
    const B = AC.createBuffer(1, n, AC.sampleRate), d = B.getChannelData(0);
    const W = AC.createBuffer(1, n, AC.sampleRate), w = W.getChannelData(0);
    let l = 0;
    for (let i = 0; i < n; i++) {
      const r = Math.random() * 2 - 1;
      w[i] = r;
      l = (l + 0.02 * r) / 1.02;
      d[i] = l * 3.5;
    }
    WN = W;
    const s = AC.createBufferSource();
    s.buffer = B;
    s.loop = true;
    wf = AC.createBiquadFilter();
    wf.type = 'lowpass';
    wf.frequency.value = 420;
    wg = AC.createGain();
    wg.gain.value = 0;
    s.connect(wf); wf.connect(wg); wg.connect(mg); s.start();
    const lf = AC.createOscillator(), lg = AC.createGain();
    lf.frequency.value = 0.09; lg.gain.value = 140;
    lf.connect(lg); lg.connect(wf.frequency); lf.start();
    [110, 164.8, 220].forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      const q = AC.createOscillator(), qg = AC.createGain();
      o.frequency.value = f; g.gain.value = 0.011;
      q.frequency.value = 0.12 + i * 0.05; qg.gain.value = 0.006;
      q.connect(qg); qg.connect(g.gain);
      o.connect(g); g.connect(mg); o.start(); q.start();
    });
    amb(AMB, AQ);
    mk();
    const h = document.getElementById('sh');
    if (h) h.remove();
    layer(cur);
    setTimeout(() => EN[cur] && sfx(EN[cur]), 60);
  }
  if (AC.state === 'suspended') AC.resume();
}

function amb(s, q) {
  AMB = s; AQ = q;
  if (!AC) return;
  const t = AC.currentTime;
  wg.gain.linearRampToValueAtTime(q ?? (s ? 0.42 : 0.16), t + 1.5);
  wf.frequency.linearRampToValueAtTime(s ? 900 : 420, t + 1.5);
}

function T(f, d, ty = 'sine', v = 0.12, f2, dl = 0) {
  const t = AC.currentTime + dl, o = AC.createOscillator(), g = AC.createGain();
  o.type = ty; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(g); g.connect(mg); o.start(t); o.stop(t + d + 0.05);
}

function N(d, f, q, v, f2, dl = 0) {
  const t = AC.currentTime + dl, s = AC.createBufferSource();
  s.buffer = WN;
  const fl = AC.createBiquadFilter();
  fl.type = 'bandpass'; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
  const g = AC.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + d * 0.3);
  g.gain.linearRampToValueAtTime(0, t + d);
  s.connect(fl); fl.connect(g); g.connect(mg);
  s.start(t, Math.random() * 1.5); s.stop(t + d + 0.05);
}

const SF = {
  tap: () => T(540, 0.09, 'sine', 0.1, 820),
  card: () => { N(0.16, 1800, 0.8, 0.3, 3200); T(880, 0.4, 'sine', 0.06, 0, 0.08); T(1320, 0.5, 'sine', 0.045, 0, 0.15); },
  ok: () => [523, 659, 784, 1047].forEach((f, i) => T(f, 0.4, 'triangle', 0.11, 0, i * 0.09)),
  no: () => T(220, 0.4, 'triangle', 0.12, 140),
  whoosh: () => { N(1.1, 300, 0.9, 0.55, 2600); T(70, 1, 'sawtooth', 0.03, 38); },
  zin: () => { [1175, 1568, 1976, 2349].forEach((f, i) => T(f, 0.3, 'sine', 0.07, 0, i * 0.06)); N(0.35, 2500, 1.5, 0.3, 6000); },
  zout: () => [2349, 1568, 1175].forEach((f, i) => T(f, 0.2, 'sine', 0.06, 0, i * 0.05)),
  chip: (n) => T(600 + n * 140, 0.22, 'sine', 0.12, 900 + n * 140),
  win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => T(f, 0.5, 'triangle', 0.1, 0, i * 0.08)),
  radio: () => { [1000, 900, 780].forEach((f, i) => T(f, 0.14, 'square', 0.035, 0, i * 0.9)); N(2, 3200, 0.4, 0.25, 1500, 2.7); },
};

const sfx = (k, a) => { if (!AC || !MS) return; try { (SK && SFI[k] || SF[k])(a); } catch (e) {} };

// Book intro + InSight sound layers
const EN = { 11: 'intro', 12: 'bookopen', 13: 'library', 14: 'insStart', 15: 'archive', 16: 'lander', 17: 'quake', 18: 'inside', 19: 'dim', 20: 'finale' };
let bl, rl, HBP = 0, BK = 0, hbT = 0, twT = 0;
const rampG = (g, v, d) => { const t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + d); };

function mk() {
  const n = AC.sampleRate * 4, Bf = AC.createBuffer(1, n, AC.sampleRate), d = Bf.getChannelData(0);
  let l = 0;
  for (let i = 0; i < n; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; }
  bl = AC.createGain(); bl.gain.value = 0; bl.connect(mg);
  [[220, 0.05], [277.2, 0.04], [329.6, 0.04], [440, 0.025]].forEach(([f, v], i) => {
    const o = AC.createOscillator(), g = AC.createGain(), q = AC.createOscillator(), qg = AC.createGain();
    o.frequency.value = f; g.gain.value = v; q.frequency.value = 0.07 + i * 0.04; qg.gain.value = v * 0.5;
    q.connect(qg); qg.connect(g.gain); o.connect(g); g.connect(bl); o.start(); q.start();
  });
  rl = AC.createGain(); rl.gain.value = 0; rl.connect(mg);
  const s = AC.createBufferSource(); s.buffer = Bf; s.loop = true;
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 170;
  const am = AC.createGain(); am.gain.value = 0.7;
  s.connect(lp); lp.connect(am); am.connect(rl); s.start();
  const lf = AC.createOscillator(), lg = AC.createGain();
  lf.frequency.value = 0.17; lg.gain.value = 0.3; lf.connect(lg); lg.connect(am.gain); lf.start();
  [[48, 0.45], [96, 0.12]].forEach(([f, v]) => {
    const o = AC.createOscillator(), g = AC.createGain();
    o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(rl); o.start();
  });
}

const RL = { 14: 0.5, 15: 0.28, 16: 0.4, 17: 0.85, 18: 0.65, 19: 0.4, 20: 0.12 };
const HB = { 14: 1900, 16: 2600, 17: 1300, 18: 1700, 19: 3200 };
function layer(n) { if (!AC || !bl) return; BK = n >= 11 && n <= 13; rampG(bl, BK ? 1 : 0, 2.2); rampG(rl, RL[n] || 0, 2.2); HBP = HB[n] || 0; }
function hbLoop() { if (document.hidden) { hbT = 0; return; } if (AC && MS && HBP) { const v = HBP < 1500 ? 1 : 0.7; T(56, 0.34, 'sine', 0.28 * v, 34); T(48, 0.3, 'sine', 0.18 * v, 30, 0.24); } hbT = setTimeout(hbLoop, HBP || 800); }
function twLoop() { if (document.hidden) { twT = 0; return; } if (AC && MS && BK) T(1300 + Math.random() * 2400, 1, 'sine', 0.028); twT = setTimeout(twLoop, 700 + Math.random() * 1500); }
function startSoundLoops() { if (!hbT && !document.hidden) hbLoop(); if (!twT && !document.hidden) twLoop(); }
function stopSoundLoops() { if (hbT) { clearTimeout(hbT); hbT = 0; } if (twT) { clearTimeout(twT); twT = 0; } }
startSoundLoops();

const RUM = (d, v = 0.9) => { N(d, 60, 0.8, v, 35); N(d, 120, 1, v * 0.45, 70, 0.05); };
const SCR = (n = 10, v = 0.22) => { for (let i = 0; i < n; i++) N(0.07, 250 + Math.random() * 1100, 3, v, 0, i * 0.075); };
const TH = (v = 0.3, dl = 0) => { T(56, 0.34, 'sine', v, 34, dl); T(48, 0.3, 'sine', v * 0.65, 30, dl + 0.24); };

Object.assign(SF, {
  intro: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 1.3, 'sine', 0.05, 0, i * 0.13)); N(1.6, 5000, 1, 0.1, 9000); T(110, 2.2, 'sine', 0.05); },
  bookopen: () => { N(0.2, 3000, 0.7, 0.35, 6500); N(0.16, 2200, 0.8, 0.28, 5200, 0.14); [784, 988, 1319, 1568, 1976].forEach((f, i) => T(f, 0.7, 'triangle', 0.07, 0, 0.22 + i * 0.07)); },
  library: () => [392, 494, 587, 784].forEach((f, i) => T(f, 1, 'sine', 0.07, 0, i * 0.1)),
  mars: () => { T(300, 0.7, 'triangle', 0.1, 900); N(0.9, 400, 0.9, 0.4, 2400); },
  insgo: () => { TH(0.4); [330, 440, 554, 659, 880].forEach((f, i) => T(f, 0.45, 'triangle', 0.09, 0, 0.2 + i * 0.07)); },
  soon: () => { T(660, 0.12, 'sine', 0.08); T(520, 0.2, 'sine', 0.08, 0, 0.1); },
  ping: () => T(2200, 1.2, 'sine', 0.06, 1800),
  sad: () => { T(900, 0.14, 'square', 0.04); T(700, 0.2, 'square', 0.04, 0, 0.2); },
  insStart: () => { TH(0.4); T(2200, 1.6, 'sine', 0.05, 1800, 0.6); RUM(2, 0.6); },
  archive: () => { T(1800, 0.03, 'square', 0.05); N(0.6, 2500, 0.4, 0.16, 1200, 0.08); T(900, 0.14, 'square', 0.04, 0, 0.8); T(700, 0.2, 'square', 0.04, 0, 1.2); },
  file: () => { T(1200, 0.05, 'square', 0.06, 600); N(0.3, 1500, 0.8, 0.25, 3000, 0.04); T(660, 0.2, 'triangle', 0.08, 990, 0.12); },
  lander: () => { T(180, 0.9, 'sawtooth', 0.03, 330); T(240, 0.9, 'sawtooth', 0.02, 440, 0.1); N(0.9, 900, 2, 0.1, 1500); [0, 0.3, 0.6].forEach((d) => T(1500, 0.04, 'square', 0.03, 0, d + 0.2)); },
  seis: () => { RUM(1.4, 0.8); SCR(10, 0.2); },
  rise: () => { T(300, 1.1, 'sine', 0.1, 640); T(640, 1.1, 'sine', 0.07, 300, 1.1); T(1200, 0.5, 'sine', 0.03, 0, 0.4); },
  mole: () => { for (let i = 0; i < 6; i++) { T(190 - i * 9, 0.08, 'square', 0.07, 95, i * 0.13); N(0.05, 900, 2, 0.22, 0, i * 0.13); } N(0.6, 500, 3, 0.2, 1800, 0.85); },
  quake: () => { RUM(2.4, 0.95); SCR(14, 0.2); TH(0.35, 1.2); },
  inside: () => { T(220, 2.6, 'sine', 0.08, 70); T(330, 2.6, 'sine', 0.04, 110, 0.1); N(2, 200, 1.5, 0.15, 80); },
  crust: () => { for (let i = 0; i < 5; i++) N(0.05, 800 + Math.random() * 1500, 4, 0.3, 0, i * 0.06); },
  mantle: () => { T(90, 0.4, 'sine', 0.2, 60); T(70, 0.5, 'sine', 0.2, 50, 0.25); N(0.7, 300, 2, 0.2, 200); },
  core: () => { T(55, 2.2, 'sine', 0.3, 45); T(110, 1.8, 'triangle', 0.08); T(165, 1.2, 'sine', 0.05); },
  waves: () => { SCR(12, 0.18); T(1000, 0.8, 'sine', 0.04, 500); },
  dim: () => { T(900, 1.6, 'sawtooth', 0.04, 90); T(1350, 1.4, 'sine', 0.03, 120, 0.1); N(2.6, 500, 0.5, 0.4, 1500); },
  dust: () => N(1, 1200, 0.6, 0.35, 400),
  finale: () => { [392, 494, 587, 784].forEach((f, i) => T(f, 2, 'sine', 0.07, 0, i * 0.15)); [1000, 900, 800].forEach((f, i) => T(f, 0.1, 'square', 0.025, 0, 1.3 + i * 0.5)); },
  cheer: () => { SF.win(); [1568, 1976, 2349, 2637].forEach((f, i) => T(f, 0.35, 'sine', 0.05, 0, 0.5 + i * 0.07)); },
});

let SK = 0;
const SFI = {
  tap: () => { T(110, 0.14, 'sine', 0.2, 70); T(1400, 0.05, 'sine', 0.04); },
  card: () => { T(1800, 0.9, 'sine', 0.07, 1500); T(900, 0.5, 'sine', 0.03, 0, 0.08); N(0.12, 3000, 1, 0.06, 5000); },
  ok: () => { TH(0.25); [392, 523, 659, 784].forEach((f, i) => T(f, 0.5, 'sine', 0.1, 0, 0.12 + i * 0.09)); },
  no: () => { T(160, 0.35, 'sawtooth', 0.06, 90); T(120, 0.3, 'square', 0.03, 0, 0.12); },
  whoosh: () => { N(1.1, 120, 0.9, 0.7, 900); T(55, 1, 'sine', 0.25, 35); },
  chip: (n) => { T(300 + n * 110, 0.28, 'triangle', 0.12, 420 + n * 110); T(2000, 0.3, 'sine', 0.03, 0, 0.05); },
  win: () => { TH(0.35); [392, 523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.6, 'sine', 0.09, 0, 0.15 + i * 0.09)); T(2400, 1, 'sine', 0.04, 1800, 0.6); },
  zin: () => { T(220, 0.35, 'sine', 0.12, 440); T(1800, 0.8, 'sine', 0.05, 1500, 0.2); },
  zout: () => { T(440, 0.3, 'sine', 0.1, 220); T(110, 0.3, 'sine', 0.12, 70, 0.1); },
};
[1175, 1047, 880, 784, 659, 587, 494, 440].forEach((f, i) => { SF['pl' + i] = () => { T(f, 0.8, 'sine', 0.11); T(f * 2, 0.5, 'sine', 0.035, 0, 0.02); }; });

addEventListener('pointerdown', au);
addEventListener('keydown', au);

const snd = document.getElementById('snd');
snd.classList.toggle('m', !MS);
snd.setAttribute('aria-pressed', String(!MS));
snd.onclick = (e) => {
  e.stopPropagation();
  au();
  MS = !MS;
  mg.gain.value = MS ? 1 : 0;
  snd.classList.toggle('m', !MS);
  snd.setAttribute('aria-pressed', String(!MS));
  try { localStorage.setItem('oppy_sound', MS ? '1' : '0'); } catch (err) {}
  sfx('tap');
};

let ck = '', toastPrevFocus = null;
function hideCard() {
  const wasIn = tt.contains(document.activeElement);
  tt.classList.remove('on');
  ck = '';
  if (wasIn && toastPrevFocus && toastPrevFocus.isConnected) {
    try { toastPrevFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  toastPrevFocus = null;
}

function toast(m, ty, o = {}) {
  let ti = '', b = m;
  const i = m.indexOf(':');
  if (i > 0 && i <= 14 && !/\s/.test(m.slice(0, i))) { ti = m.slice(0, i); b = m.slice(i + 1).trim(); }
  if (!tt.contains(document.activeElement)) toastPrevFocus = document.activeElement;
  const ic = ty === 'ok' ? '✅' : ty === 'no' ? '🤔' : ti ? '🔎' : '💡';
  tt.className = ty || '';
  tt.innerHTML = `<button class=cx aria-label="إغلاق">✕</button><span class=ic aria-hidden="true">${ic}</span><div>${ti ? `<b>${ti}</b>` : ''}<p>${b}</p>${o.next ? '<button class=cn>كمّل ◀</button>' : ''}</div>`;
  tt.querySelector('.cx').onclick = hideCard;
  const cn = tt.querySelector('.cn');
  if (cn) cn.onclick = () => { hideCard(); go(NX(cur)); };
  const sr = st.getBoundingClientRect();
  tt.style.visibility = 'hidden';
  tt.classList.add('on');
  const cw = tt.offsetWidth, ch = tt.offsetHeight;
  let left, top, ar = '';
  if (o.el) {
    const e = o.el.getBoundingClientRect(), cx = e.left + e.width / 2 - sr.left;
    left = Math.max(10, Math.min(cx - cw / 2, sr.width - cw - 10));
    if (e.top - sr.top - ch - 24 > 8) { top = e.top - sr.top - ch - 18; ar = 'dn'; }
    else { top = e.bottom - sr.top + 18; ar = 'up'; }
    tt.style.setProperty('--ax', (cx - left) + 'px');
  } else {
    left = (sr.width - cw) / 2;
    top = sr.height - ch - 40;
  }
  tt.style.left = left + 'px';
  tt.style.top = top + 'px';
  if (ar) tt.classList.add(ar);
  tt.style.visibility = '';
  ck = o.key || '';
  const ft = tt.querySelector('.cx');
  if (ft) try { ft.focus({ preventScroll: true }); } catch (e) {}
  sfx(ty === 'ok' ? 'ok' : ty === 'no' ? 'no' : 'card');
}

document.addEventListener('pointerdown', (e) => {
  if (tt.classList.contains('on') && !tt.contains(e.target) && !e.target.closest('.hs')) hideCard();
});

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (hintEl && hintEl.classList.contains('on')) { dismissHint(true); return; }
    hideCard();
    const z = document.querySelector('.zx');
    if (z) z.click();
  }
  if ((e.code === 'KeyM' || e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) {
    e.preventDefault();
    snd.click();
  }
});

const CL = {};
let PZ = 0;

function act(a, el, sx) {
  sfx('tap');
  if ((a.startsWith('t:') || a.startsWith('a:') || a.startsWith('c:') || a.startsWith('q:')) && tt.classList.contains('on') && ck === a) { hideCard(); return; }
  if (sx) sfx(sx);
  if (a === 'next') return go(NX(cur));
  if (a === 'share') {
    const u = location.href;
    (navigator.share ? navigator.share({ title: 'Still Out There', url: u }) : navigator.clipboard.writeText(u).then(() => toast('تم نسخ الرابط'))).catch(() => {});
    return;
  }
  if (a === 'pick') return picked ? go(7) : toast('اختار إجابة الأول 🙂', 0, { el });
  const [k, ...rest] = a.split(':');
  const r = rest.join(':');
  if (k === 'go') go(+r);
  else if (k === 'z') zoom();
  else if (k === 'l') window.open(r, '_blank', 'noopener');
  else if (k === 'a') { picked = true; toast(r.slice(r.indexOf(':') + 1), r.split(':')[0], { el, key: a }); }
  else if (k === 't') { const [m, n] = r.split('|'); toast(m, 0, { el, key: a, next: !!n }); }
  else if (k === 'q') { const ty = r.split(':')[0]; picked = true; toast(r.slice(r.indexOf(':') + 1), ty, { el, key: a, next: ty === 'ok' }); }
  else if (k === 'c') {
    const i = r.indexOf(':'), tg = r.slice(0, i), m = r.slice(i + 1);
    const cs = CL[cur] = CL[cur] || new Set();
    cs.add(tg);
    const dn = cs.size >= (SC[cur].need || 99);
    toast(m, 0, { el, key: a, next: dn });
    if (dn && !cs.f) { cs.f = 1; setTimeout(() => sfx('win'), 400); }
  }
  else if (k === 'o') pz(r, el);
  else if (k === 'cert') qz();
}

function pz(k, el) {
  const i = PZO.indexOf(k);
  if (i < PZ) return toast('الطبقة دي اتحطّت خلاص ✅', 0, { el, key: 'pz' + k });
  if (i > PZ) return toast('جرّب تاني 🤔 — ابدأ من الطبقة الخارجية، اللي بنمشي عليها.', 'no', { el, key: 'pzx' });
  const K = 1672 / 1600, [cx, cy] = PZS[i], w = 170 * K, h = 52 * K;
  el.parentNode.insertAdjacentHTML('beforeend', `<b class=pl style="left:${(cx * K - w / 2) / 16.72}%;top:${(cy * K - h / 2) / 9.41}%;width:${w / 16.72}%;height:${h / 9.41}%">${PZL[k]}</b>`);
  sfx('chip', i);
  PZ++;
  if (PZ === 3) {
    setTimeout(() => {
      toast('برافو! القشرة ← الوشاح ← اللب 🎉 كده عرفنا طبقات المريخ من الخارج للداخل.', 'ok', { el, key: 'pzd', next: true });
      sfx('win');
    }, 350);
  }
}

function qz() {
  if (document.querySelector('.zm')) return;
  sfx('zin');
  const prevFocus = document.activeElement;
  const Q = [
    ['أي جهاز في InSight كان بيسمع اهتزازات المريخ؟', ['SEIS', 'RISE', 'HP³'], 0],
    ['InSight سجّلت كام حدث زلزالي؟', ['13', '319', '1,319'], 2],
    ['ليه InSight سكتت في الآخر؟', ['الغبار غطّى ألواحها الشمسية', 'نيزك ضربها', 'وقودها خلص'], 0],
  ];
  let qi = 0;
  const z = document.createElement('div');
  z.className = 'zm'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-label', 'اختبر معلوماتك');
  z.innerHTML = '<div class=zc style="width:48%"></div>';
  const c = z.firstChild;
  const cl = () => {
    sfx('zout'); z.classList.add('o');
    setTimeout(() => { z.remove(); if (prevFocus && prevFocus.isConnected) try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }, RM.matches ? 0 : 400);
  };
  z.onclick = (e) => { if (e.target === z) cl(); };
  const show = () => {
    if (qi >= Q.length) {
      sfx('cheer');
      c.innerHTML = '<button class=zx aria-label="إغلاق">✕</button><h3>🏅 مبروك يا محقق!</h3><p>أنهيت قضية InSight، وبقيت:</p><div class=bdg>Junior Mars Investigator</div><button class=zn>رجوع للمكتبة ◀</button>';
      c.querySelector('.zx').onclick = cl;
      c.querySelector('.zn').onclick = () => { cl(); setTimeout(() => go(13), 350); };
      c.querySelector('.zn').focus({ preventScroll: true });
      return;
    }
    const [q, o, a] = Q[qi];
    c.innerHTML = `<button class=zx aria-label="إغلاق">✕</button><h3>🏆 اختبر معلوماتك (${qi + 1}/${Q.length})</h3><p>${q}</p><div class=ch>${o.map((x) => `<b role="button" tabindex="0">${x}</b>`).join('')}</div><p class=zm2 aria-live="polite"></p>`;
    c.querySelector('.zx').onclick = cl;
    const msg = c.querySelector('.zm2');
    c.querySelectorAll('.ch b').forEach((b, i) => {
      const pick = () => {
        if (i === a) { b.classList.add('on'); sfx('ok'); msg.textContent = 'إجابة صحيحة ✅'; qi++; setTimeout(show, 800); }
        else { b.style.background = '#f3c4b0'; b.style.borderColor = '#d98a4e'; sfx('no'); msg.textContent = 'جرّب تاني 🤔'; }
      };
      b.onclick = pick;
      b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
    });
    const first = c.querySelector('.ch b');
    if (first) try { first.focus({ preventScroll: true }); } catch (e) {}
  };
  show();
  st.appendChild(z);
}

const PS = (x, y, w) => `left:${x / 16.72}%;top:${y / 9.41}%;width:${w / 16.72}%`;
const TB = (n) => {
  let d = '';
  for (let i = 1; i <= 8; i++) d += `<i class="${i < n ? 'dn' : i === n ? 'cu' : ''}">${i < n ? `<img src="${assetUrl(LY.ck)}" alt="">` : ''}</i>`;
  return `<div class="ly pg" style="--d:3;${PS(630, 14, 440)}"><div>${d}</div><b>0${n} / 08</b></div><div class=ly data-a="go:8" style="--d:3;${PS(1188, -2, 286)}"><img src="${assetUrl(LY.pill)}" alt="ملف القضية"></div><div class=ly data-a="go:10" style="--d:3;${PS(1488, 14, 72)}"><img src="${assetUrl(LY.bk)}" alt="المصادر"></div><div class=ly data-a="t:الإعدادات قريبًا ⚙️" style="--d:3;${PS(1580, 14, 72)}"><img src="${assetUrl(LY.gr)}" alt="الإعدادات"></div>`;
};

function zoom() {
  if (document.querySelector('.zm')) return;
  sfx('zin');
  const prevFocus = document.activeElement;
  const z = document.createElement('div');
  z.className = 'zm'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-label', 'افحص الحبيبات');
  let got = 0;
  z.innerHTML = `<div class=lens><img src="${assetUrl(LY.mg)}" decoding="async" alt="صورة مكبّرة لحبيبات المريخ الكروية الصغيرة المتجمّعة الغنية بالهيماتيت"><i class=scan aria-hidden="true"></i></div><div class=zc><button class=zx aria-label="إغلاق">✕</button><h3>🔍 افحص الحبيبات</h3><p>اضغط على كل ملاحظة تشوفها بعينك:</p><div class=ch><b role="button" tabindex="0">مستديرة</b><b role="button" tabindex="0">صغيرة</b><b role="button" tabindex="0">متجمّعة</b></div><p class=zm2 aria-live="polite"></p><button class=zn hidden>كمّل التحقيق ◀</button></div>`;
  const cl = () => {
    sfx('zout'); z.classList.add('o');
    setTimeout(() => { z.remove(); if (prevFocus && prevFocus.isConnected) try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }, RM.matches ? 0 : 400);
  };
  z.querySelector('.zx').onclick = cl;
  z.onclick = (e) => { if (e.target === z) cl(); };
  z.querySelectorAll('.ch b').forEach((c) => {
    const pick = () => {
      if (c.classList.contains('on')) return;
      c.classList.add('on');
      sfx('chip', got++);
      if (got === 3) {
        setTimeout(() => sfx('win'), 250);
        z.querySelector('.zm2').textContent = 'أحسنت يا محقق! لاحظت الشكل بدقة 🎉';
        const zn = z.querySelector('.zn');
        zn.hidden = false;
        try { zn.focus({ preventScroll: true }); } catch (e) {}
      }
    };
    c.onclick = pick;
    c.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
  });
  z.querySelector('.zn').onclick = () => { cl(); setTimeout(() => go(Math.min(cur + 1, 9)), 350); };
  const LEl = z.querySelector('.lens');
  z.onpointermove = (e) => {
    const r = z.getBoundingClientRect();
    LEl.firstChild.style.transform = `scale(1.22) translate(${((e.clientX - r.left) / r.width - 0.5) * -10}px,${((e.clientY - r.top) / r.height - 0.5) * -8}px)`;
  };
  st.appendChild(z);
  const first = z.querySelector('.ch b');
  if (first) try { first.focus({ preventScroll: true }); } catch (e) {}
}

const LD2 = (a, n) => a.map(([k, x, y, w, d, c, ac, h]) => `<div class="ly${k ? '' : ' hz'}" style="--d:${d};${PS(x, y, w)}${h ? `;height:${h / 9.41}%` : ''}"${ac ? ` data-a="${ac}"` : ''}>${k ? `<img class="${c}" src="${assetUrl(LY[k])}" alt="">` : ''}</div>`).join('') + TB(n);
function LH() {
  return `<div class=ly style="--d:6;inset:0"><img class=bgL src="${assetUrl(LY.bg)}" alt=""></div>
<div class=nv><div><img src="${assetUrl(LY.i5)}" alt="" style="width:2em"><b style="font-size:1.25em;font-style:italic">Still Out There</b></div><div><a class=on data-g=0>Home</a><a data-g=1><img src="${assetUrl(LY.i5)}" alt="">The Story</a><a data-g=8><img src="${assetUrl(LY.i1)}" alt="">The Case File</a><a data-g=9><img src="${assetUrl(LY.i2)}" alt="">Facts</a><a data-g=10><img src="${assetUrl(LY.i6)}" alt="">Sources</a></div></div>
<div class=ly style="--d:14;${PS(25, 150, 445)}"><img class=ch src="${assetUrl(LY.ch)}" alt=""></div>
<div class=ly style="--d:22;${PS(400, 335, 460)}"><img class=op src="${assetUrl(LY.op)}" alt=""></div>
<div class=ly style="--d:10;${PS(770, 112, 845)}"><img class=ti src="${assetUrl(LY.ti)}" alt=""></div>
<div class="ly tx" style="--d:8;${PS(905, 452, 570)}">انضم إلى مغامرة تحقيق على المريخ، واكتشف كيف ساعدت Oppy (Opportunity) العلماء على فهم ماضي الماء على الكوكب الأحمر.</div>
<div class=ly style="--d:8;${PS(998, 572, 400)}"><img class=btn data-g=1 src="${assetUrl(LY.bt)}" alt="ابدأ التحقيق"></div>
<div class=ly style="--d:3;left:0;bottom:0;width:100%"><img class=bar src="${assetUrl(LY.bar)}" alt=""></div>`;
}

const RG = ([x, y, w, h, c]) => {
  const e = 0.14, X = Math.max(0, x - w * e), Y = Math.max(0, y - h * e);
  const W = Math.min(1672 - X, w * (1 + 2 * e)), H = Math.min(941 - Y, h * (1 + 2 * e));
  return `<div class="rg ${c}" aria-hidden="true" style="left:${X / 16.72}%;top:${Y / 9.41}%;width:${W / 16.72}%;height:${H / 9.41}%;background-size:${167200 / W}% auto;background-position:${(X / (1672 - W)) * 100}% ${(Y / (941 - H)) * 100}%"></div>`;
};

const FOOTER_HTML = '<footer class="site-ft" aria-label="حقوق الملكية والروابط"><div class="ft-copy"><span>© 2026</span> <strong class="ft-name">Noura Maher Elamin.</strong> <span class="ft-muted">All rights reserved.</span></div><div class="ft-links"><a href="https://www.linkedin.com/in/nouramaherelamin/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn — Noura Maher Elamin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg></a><a href="https://github.com/nouramaherelamin" target="_blank" rel="noopener noreferrer" aria-label="GitHub — Noura Maher Elamin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg></a></div></footer>';

const FLATH = (s, n) => {
  const u = sceneUrl(s.i);
  const fb = assetUrl(IM[s.i]);
  return `<div class=kbw style="--im:url('${u}')"><img alt="${SCENE_DESC[n] || ''}" src="${u}" width="1600" height="900" decoding="async" data-fallback="${fb}"${n === initScene ? ' fetchpriority="high"' : ''}>${(REG[n] || []).map(RG).join('')}</div>`;
};

function build(n) {
  const s0 = SC[n];
  const s = (FLAT && (s0.LD || s0.L)) ? { i: s0.i, h: FH[n] } : s0;
  const d = document.createElement('div');
  d.className = 'sc' + (s.storm ? ' storm' : '') + (s.L || s.LD ? ' L' : '');
  d.innerHTML = (s.LD ? LD2(LD[s.LD], n) : s.L ? LH() : FLATH(s, n)) + (SCENE_DESC[n] ? `<p class="sr-only">${SCENE_DESC[n]}</p>` : '');
  if (s.storm) d.insertAdjacentHTML('beforeend', '<div class="card"><h2>العاصفة 🌪️</h2><p>واصلت Oppy رحلتها سنوات طويلة حتى وصلت إلى Perseverance Valley.</p><p>في يونيو 2018 اجتاحت عاصفة ترابية هائلة مكانها، وحجبت ضوء الشمس عن ألواحها.</p><p>في 10 يونيو وصل آخر اتصال منها، وحاول الفريق إعادة الاتصال أكثر من ألف مرة… لكن Oppy لم ترد.</p><button>كمّل</button></div>');
  if (n === 18) PZ = 0;
  let qIdx = 0;
  (s.h || []).forEach(([x, y, w, h, a, p, sx]) => {
    const b = document.createElement('button');
    b.className = 'hs' + (p ? ' p' : '');
    b.style.cssText = `left:${(x - w / 2) / 16.72}%;top:${(y - h / 2) / 9.41}%;width:${w / 16.72}%;height:${h / 9.41}%`;
    const isQ = a.startsWith('a:') || a.startsWith('q:');
    b.setAttribute('aria-label', hsLabel(a, isQ ? qIdx++ : 0));
    b.onclick = () => act(a, b, sx);
    (d.querySelector('.kbw') || d).appendChild(b);
  });
  if (s.ov) d.insertAdjacentHTML('beforeend', s.ov);
  if (n === 11) {
    const saved = getSavedScene();
    if (saved !== null) {
      const cb = document.createElement('div');
      cb.className = 'cont-bar';
      cb.innerHTML = '<button type="button" class="cont-go">كمّل من حيث وقفت ▶</button><button type="button" class="cont-rst">ابدأ من الأول</button>';
      cb.querySelector('.cont-go').onclick = (e) => { e.stopPropagation(); sfx('tap'); go(saved); };
      cb.querySelector('.cont-rst').onclick = (e) => { e.stopPropagation(); sfx('tap'); clearSavedScene(); cb.remove(); go(12); };
      d.appendChild(cb);
    }
  }
  if (n === 9 || n === 10) d.insertAdjacentHTML('beforeend', FOOTER_HTML);
  if (s.storm) d.querySelector('button').onclick = () => go(8);
  d.querySelectorAll('[data-a]').forEach((e) => { e.onclick = () => act(e.dataset.a); });
  d.querySelectorAll('[data-g]').forEach((e) => { e.onclick = () => go(+e.dataset.g); });
  const mainImg = d.querySelector('.kbw > img');
  if (mainImg) attachImgErrorHandler(mainImg, d);
  return d;
}

const ez = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const poly = (p, fw) => {
  const a = [];
  for (let i = 0; i <= 12; i++) {
    const y = (i * 100) / 12;
    const w = 9 * Math.sin(Math.PI * p) * Math.sin(i * 1.3 + p * 9);
    const x = Math.max(0, Math.min(112, p * 112 + w));
    a.push((fw ? x : 100 - x) + '% ' + y + '%');
  }
  return fw ? `polygon(0% 0%,${a.join(',')},0% 100%)` : `polygon(100% 0%,${a.join(',')},100% 100%)`;
};
const TRK = '<svg viewBox="0 0 1672 941" style="position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none"><g fill="none" stroke="#4a2230" stroke-opacity=".6" stroke-width="9" stroke-dasharray="3 14" stroke-linecap="round"><path d="M-60 830C300 700 560 900 860 770S1400 650 1740 520"/><path d="M-60 858C300 728 560 928 860 798S1400 678 1740 548"/></g></svg>';
const ord = (n) => (n >= 11 ? n - 14 : n);
const NX = (n) => ({ 11: 12, 12: 13, 13: 0 })[n] ?? (n >= 14 ? Math.min(n + 1, 20) : Math.min(n + 1, 9));
const PV = (n) => ({ 12: 11, 13: 12, 0: 13, 10: 8 })[n] ?? Math.max(n - 1, 0);

// Responsive image selection (AVIF/WebP + 1280/full), Save-Data & retry
let AVIF_OK = false;
function detectAvif() {
  return new Promise((res) => {
    let done = false;
    const finish = (ok) => { if (done) return; done = true; AVIF_OK = ok; res(ok); };
    const t = setTimeout(() => finish(false), 150);
    const img = new Image();
    img.onload = () => { clearTimeout(t); finish(img.width > 0 && img.height > 0); };
    img.onerror = () => { clearTimeout(t); finish(false); };
    img.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAABAA0ABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=';
  });
}

function getConnection() { return navigator.connection || navigator.mozConnection || navigator.webkitConnection || null; }
function isDataSaver() { const c = getConnection(); return !!(c && (c.saveData || c.effectiveType === '2g' || c.effectiveType === 'slow-2g')); }
function isSlow3G() { const c = getConnection(); return !!(c && c.effectiveType === '3g'); }
function pickSceneSize() {
  if (isDataSaver()) return '1280';
  const effW = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
  return effW <= 1280 ? '1280' : 'full';
}
function sceneUrl(i) {
  const base = IM[i];
  if (!base) return '';
  const ext = AVIF_OK ? '.avif' : '.webp';
  const logical = pickSceneSize() === '1280' ? base.replace(/\.webp$/, '-1280' + ext) : base.replace(/\.webp$/, ext);
  return assetUrl(logical);
}

function showImgError(container, img) {
  if (container.querySelector('.img-err')) return;
  const err = document.createElement('div');
  err.className = 'img-err';
  err.setAttribute('role', 'alert');
  err.innerHTML = '<div class="img-err-box"><h3>تعذّر تحميل صورة هذا المشهد</h3><p>تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى.</p><button type="button">إعادة المحاولة 🔄</button></div>';
  err.querySelector('button').onclick = () => {
    err.remove();
    img.dataset.retried = '';
    const base = img.dataset.fallback || img.getAttribute('src');
    const nextSrc = base + (base.includes('?') ? '&' : '?') + 'r=' + Date.now();
    const kbw = img.closest('.kbw');
    if (kbw) kbw.style.setProperty('--im', `url('${nextSrc}')`);
    img.src = nextSrc;
  };
  container.appendChild(err);
}

function attachImgErrorHandler(img, container) {
  img.onerror = () => {
    if (!img.dataset.retried) {
      img.dataset.retried = '1';
      const fb = img.dataset.fallback;
      const curSrc = img.getAttribute('src') || '';
      const retrySrc = (fb && curSrc !== fb) ? fb : (curSrc + (curSrc.includes('?') ? '&' : '?') + 'r=1');
      const kbw = img.closest('.kbw');
      if (kbw) kbw.style.setProperty('--im', `url('${retrySrc}')`);
      img.src = retrySrc;
      return;
    }
    showImgError(container, img);
  };
}

const imgCache = new Map();
function preloadImg(url, opts = {}) {
  if (!url) return Promise.resolve();
  if (imgCache.has(url)) return imgCache.get(url);
  const p = new Promise((res) => {
    let retried = false;
    function load(u) {
      const img = new Image();
      if (opts.priority && 'fetchPriority' in img) img.fetchPriority = opts.priority;
      const done = () => { if (img.decode) img.decode().catch(() => {}).finally(res); else res(); };
      img.onload = done;
      img.onerror = () => {
        if (!retried) {
          retried = true;
          const retryUrl = (opts.fallback && u !== opts.fallback) ? opts.fallback : (u + (u.includes('?') ? '&' : '?') + 'r=1');
          load(retryUrl);
        } else {
          imgCache.delete(url);
          res();
        }
      };
      img.src = u;
    }
    load(url);
  });
  imgCache.set(url, p);
  return p;
}

function sceneImgs(n) {
  const s = SC[n];
  if (!s) return [];
  const list = [{ url: sceneUrl(s.i), fallback: assetUrl(IM[s.i]) }, { url: assetUrl(BG[s.i]) }];
  if (n === 1) list.push({ url: assetUrl(LY.mg) });
  if (!FLAT && s.L) ['bg', 'ch', 'op', 'ti', 'bt', 'bar', 'i1', 'i2', 'i5', 'i6'].forEach((k) => list.push({ url: assetUrl(LY[k]) }));
  if (!FLAT && s.LD) {
    LD[s.LD].forEach(([k]) => { if (k && LY[k]) list.push({ url: assetUrl(LY[k]) }); });
    ['ck', 'pill', 'bk', 'gr'].forEach((k) => list.push({ url: assetUrl(LY[k]) }));
  }
  return list;
}

function preloadAround(n) {
  const targets = isDataSaver() ? new Set([n]) : new Set([n, NX(n), PV(n)]);
  if (!isDataSaver() && n === 13) { targets.add(0); targets.add(14); }
  targets.forEach((idx) => sceneImgs(idx).forEach((item) => preloadImg(item.url, { fallback: item.fallback })));
}

let idleStarted = false;
function startIdlePreload() {
  if (idleStarted) return;
  idleStarted = true;
  if (isDataSaver()) return;
  const queue = [];
  const maxScenes = isSlow3G() ? 2 : SC.length;
  let addedScenes = 0;
  for (let i = 0; i < SC.length && addedScenes < maxScenes; i++) {
    let hasNew = false;
    sceneImgs(i).forEach((item) => { if (!imgCache.has(item.url)) { queue.push(item); hasNew = true; } });
    if (hasNew) addedScenes++;
  }
  if (!queue.length) return;
  const rIC = window.requestIdleCallback || ((cb) => setTimeout(() => cb({ timeRemaining: () => 10 }), 1500));
  function step(dl) {
    while (queue.length && (dl.timeRemaining() > 4 || dl.didTimeout)) {
      const item = queue.shift();
      if (!imgCache.has(item.url)) { preloadImg(item.url, { fallback: item.fallback }); break; }
    }
    if (queue.length) rIC(step, { timeout: 4000 });
  }
  rIC(step, { timeout: 4000 });
}

// Continue where you left off + Touch target padding + Controls hint + Fullscreen
function getSavedScene() {
  try {
    const raw = localStorage.getItem('oppy_last_scene');
    if (raw === null || raw === '') return null;
    const n = Number(raw);
    if (Number.isInteger(n) && n >= 0 && n < SC.length && n !== 11) return n;
  } catch (e) {}
  return null;
}
function saveLastScene(n) { if (n === 11) return; try { localStorage.setItem('oppy_last_scene', String(n)); } catch (e) {} }
function clearSavedScene() { try { localStorage.removeItem('oppy_last_scene'); } catch (e) {} }

function ensureTouchTargets(scEl) {
  if (!scEl) return;
  const els = [...scEl.querySelectorAll('.hs')];
  if (!els.length) return;
  const rects = els.map((el) => el.getBoundingClientRect());
  els.forEach((el, i) => {
    const r = rects[i];
    if (!r.width || !r.height) return;
    if (r.width >= 44 && r.height >= 44) {
      el.classList.remove('hs-pad');
      el.style.removeProperty('--hw');
      el.style.removeProperty('--hh');
      return;
    }
    let maxW = Math.max(44, r.width), maxH = Math.max(44, r.height);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let j = 0; j < rects.length; j++) {
      if (i === j) continue;
      const o = rects[j];
      if (!o.width || !o.height) continue;
      const ocx = o.left + o.width / 2, ocy = o.top + o.height / 2;
      const dx = Math.abs(cx - ocx), dy = Math.abs(cy - ocy);
      const yOverlap = dy < (Math.max(44, r.height) + o.height) / 2;
      const xOverlap = dx < (Math.max(44, r.width) + o.width) / 2;
      if (yOverlap && dx > 0) { const availW = Math.max(r.width, 2 * (dx - o.width / 2)); if (availW < maxW) maxW = availW; }
      if (xOverlap && dy > 0) { const availH = Math.max(r.height, 2 * (dy - o.height / 2)); if (availH < maxH) maxH = availH; }
    }
    el.classList.add('hs-pad');
    el.style.setProperty('--hw', Math.round(maxW * 10) / 10 + 'px');
    el.style.setProperty('--hh', Math.round(maxH * 10) / 10 + 'px');
  });
}

const canFs = !!(document.fullscreenEnabled && typeof document.documentElement.requestFullscreen === 'function');
const fsBtn = document.getElementById('fs');
if (canFs && fsBtn) {
  fsBtn.classList.add('on');
  const syncFs = () => {
    const on = !!document.fullscreenElement;
    fsBtn.setAttribute('aria-pressed', String(on));
    fsBtn.textContent = on ? '✕' : '⛶';
    fsBtn.setAttribute('aria-label', on ? 'إنهاء ملء الشاشة' : 'ملء الشاشة');
  };
  fsBtn.onclick = (e) => {
    e.stopPropagation();
    sfx('tap');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  };
  document.addEventListener('fullscreenchange', syncFs);
}

const hintEl = document.getElementById('hint');
let hintPrevFocus = null;
function showHintOnce() {
  if (!hintEl) return;
  try { if (localStorage.getItem('oppy_hint_seen') === '1') return; } catch (e) { return; }
  const parts = ['⌨️ الأسهم للتنقّل', 'M للصوت', 'Esc للإغلاق'];
  if (canFs) parts.push('⛶ ملء الشاشة');
  hintEl.querySelector('.ht-txt').textContent = parts.join(' • ');
  hintEl.classList.add('on');
}
function dismissHint(restoreFocus) {
  if (!hintEl || !hintEl.classList.contains('on')) return;
  const wasIn = hintEl.contains(document.activeElement);
  hintEl.classList.remove('on');
  try { localStorage.setItem('oppy_hint_seen', '1'); } catch (e) {}
  if (restoreFocus && wasIn && hintPrevFocus && hintPrevFocus.isConnected) {
    try { hintPrevFocus.focus({ preventScroll: true }); } catch (e) {}
  }
}
if (hintEl) {
  hintEl.addEventListener('focusin', () => { if (!hintPrevFocus) hintPrevFocus = document.activeElement; });
  hintEl.querySelector('.ht-x').onclick = (e) => { e.stopPropagation(); sfx('tap'); dismissHint(true); };
}

// Hash routing
function parseHash() {
  const m = location.hash.match(/^#scene-(\d+)$/);
  if (m) { const n = +m[1]; if (n >= 0 && n < SC.length) return n; }
  return 11;
}
function syncHash(n, replace) {
  const h = '#scene-' + n;
  if (location.hash === h) return;
  try {
    if (replace) history.replaceState({ scene: n }, '', h);
    else history.pushState({ scene: n }, '', h);
  } catch (e) { location.hash = h; }
}

function go(n, fromHash) {
  if (n < 0 || n >= SC.length) n = 11;
  if (lock) { if (fromHash) pendingScene = n; return; }
  if (n === cur) return;
  lock = true;
  SK = n >= 14 ? 1 : 0;
  const old = st.querySelector('.sc'), d = build(n), fw = ord(n) >= ord(cur), D = 1200, S = SC[n];
  tt.classList.remove('on');
  st.insertBefore(d, document.getElementById('dust'));
  bg.style.backgroundImage = `url('${assetUrl(BG[S.i])}')`;
  dens = S.wind ? 120 : 40;
  amb(S.wind ? 1 : 0, n >= 11 ? 0.05 : undefined);
  layer(n);
  if (EN[n]) setTimeout(() => sfx(EN[n]), old ? 450 : 0);
  const finish = () => {
    if (old) old.remove();
    lock = false;
    ensureTouchTargets(d);
    if (pendingScene !== null && pendingScene !== cur) { const next = pendingScene; pendingScene = null; go(next, true); }
  };
  if (old && !RM.matches) {
    sfx('whoosh');
    if (S.wind) setTimeout(() => sfx('radio'), 1500);
    d.animate(Array.from({ length: 19 }, (_, k) => ({ clipPath: poly(ez(k / 18), fw), offset: k / 18 })), { duration: D, easing: 'linear' });
    d.animate([{ transform: `scale(1.18) translateX(${fw ? -4 : 4}%)` }, { transform: 'none' }], { duration: D + 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
    old.animate([{ transform: 'none', filter: 'none', opacity: 1 }, { transform: `scale(1.14) translateX(${fw ? 3 : -3}%)`, filter: 'blur(7px) brightness(.65)', opacity: 0.7 }], { duration: D, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    const k = document.createElement('div'); k.innerHTML = TRK; const sv = k.firstChild;
    if (!fw) sv.style.transform = 'scaleX(-1)';
    st.appendChild(sv);
    sv.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: D, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
    sv.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: D + 900, fill: 'forwards' });
    Object.assign(E, { on: 1, t: performance.now(), d: D, fw, dk: !!S.wind });
    setTimeout(finish, D);
    setTimeout(() => sv.remove(), D + 900);
  } else {
    if (old) { sfx('whoosh'); if (S.wind) setTimeout(() => sfx('radio'), 1500); }
    finish();
  }
  cur = n;
  picked = false;
  hm.classList.toggle('on', n < 11 || n >= 14);
  pv.disabled = n === 11;
  nx.disabled = (n >= 9 && n < 11) || n >= 20;
  saveLastScene(n);
  trackEvent('scene_view', { scene: n });
  requestAnimationFrame(() => ensureTouchTargets(d));
  if (!fromHash) syncHash(n, !old);
  preloadAround(n);
}

addEventListener('hashchange', () => { const t = parseHash(); if (t !== cur) go(t, true); });
addEventListener('popstate', () => { const t = parseHash(); if (t !== cur) go(t, true); });

const pv = document.getElementById('pv'), nx = document.getElementById('nx');
const hm = document.getElementById('hm');
hm.onclick = () => { sfx('tap'); go(13); };
pv.onclick = () => go(PV(cur));
nx.onclick = () => go(NX(cur));
addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(NX(cur)); if (e.key === 'ArrowRight') go(PV(cur)); });

let sx;
addEventListener('touchstart', (e) => { if (e.touches && e.touches[0]) sx = e.touches[0].clientX; }, { passive: true });
addEventListener('touchend', (e) => {
  if (sx === undefined || !e.changedTouches || !e.changedTouches[0]) return;
  const dx = e.changedTouches[0].clientX - sx;
  sx = undefined;
  if (Math.abs(dx) > 70) go(dx > 0 ? NX(cur) : PV(cur));
}, { passive: true });

// Dust canvas (paused when tab is hidden or prefers-reduced-motion: reduce)
const cv = document.getElementById('dust'), cx = cv.getContext('2d');
let dens = 40, P = [], rafId = 0;
function rs() {
  cv.width = st.clientWidth;
  cv.height = st.clientHeight;
  const scs = st.querySelectorAll('.sc');
  if (scs.length) ensureTouchTargets(scs[scs.length - 1]);
}
rs();
addEventListener('resize', rs);
const PF = [], E = { on: 0 };

function drawDust() {
  if (document.hidden || RM.matches) { rafId = 0; if (RM.matches) cx.clearRect(0, 0, cv.width, cv.height); return; }
  const W = cv.width, H = cv.height;
  cx.clearRect(0, 0, W, H);
  while (P.length < dens) P.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.4 + 0.6, v: Math.random() * 0.8 + 0.2 });
  P.length = Math.min(P.length, dens);
  const sm = dens > 100;
  cx.fillStyle = sm ? '#e9b68a99' : '#ffd9a855';
  P.forEach((p) => {
    p.x -= p.v * (sm ? 6 : 1.2);
    p.y += Math.sin(p.x / 60) * 0.3;
    if (p.x < -20) { p.x = W + 5; p.y = Math.random() * H; }
    if (sm) cx.fillRect(p.x, p.y, p.r * 16, p.r * 0.7);
    else { cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); }
  });
  if (E.on) {
    const p = ez(Math.min(1, (performance.now() - E.t) / E.d));
    const x = (E.fw ? p * 1.12 : 1 - p * 1.12) * W;
    for (let i = 0; i < 7; i++) PF.push({ x: x + (Math.random() - 0.5) * 60, y: Math.random() * H, r: 18 + Math.random() * 40, l: 1, vx: (Math.random() - 0.5) * 3 });
    if (p >= 1) E.on = 0;
  }
  for (let i = PF.length - 1; i >= 0; i--) {
    const q = PF[i]; q.l -= 0.022; q.r += 0.7; q.x += q.vx;
    if (q.l <= 0) { PF.splice(i, 1); continue; }
    const c0 = E.dk ? 'rgba(70,40,50,' : 'rgba(255,205,160,';
    const g = cx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
    g.addColorStop(0, c0 + (0.16 * q.l) + ')');
    g.addColorStop(1, c0 + '0)');
    cx.fillStyle = g; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill();
  }
  rafId = requestAnimationFrame(drawDust);
}
function startDust() { if (!rafId && !document.hidden && !RM.matches) rafId = requestAnimationFrame(drawDust); }
function stopDust() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } if (RM.matches) cx.clearRect(0, 0, cv.width, cv.height); }
startDust();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { stopDust(); stopSoundLoops(); }
  else { startDust(); startSoundLoops(); }
});
if (RM.addEventListener) RM.addEventListener('change', () => { if (RM.matches) stopDust(); else startDust(); });

addEventListener('mousemove', (e) => {
  const r = st.getBoundingClientRect();
  st.style.setProperty('--mx', (e.clientX - r.left) / r.width - 0.5);
  st.style.setProperty('--my', (e.clientY - r.top) / r.height - 0.5);
});

// Portrait overlay dismiss
const rt = document.getElementById('rt'), rtSkip = document.getElementById('rt-skip');
rtSkip.onclick = () => { rt.classList.add('off'); tryLockLandscape(); };

// Init: real progress bar for first scene's critical images
document.getElementById('sndi').src = assetUrl(LY.vo);
const initScene = parseHash();
const ld = document.getElementById('ld'), ldb = document.getElementById('ldb'), lbWrap = ld.querySelector('.lb');
let loaded = 0, criticalCount = 1;
function bump() {
  loaded++;
  const pct = Math.min(100, Math.round((loaded / criticalCount) * 100));
  ldb.style.width = pct + '%';
  lbWrap.setAttribute('aria-valuenow', String(pct));
}
let started = false;
function startApp() {
  if (started) return;
  started = true;
  ldb.style.width = '100%';
  lbWrap.setAttribute('aria-valuenow', '100');
  go(initScene, false);
  syncHash(initScene, true);
  ld.classList.add('o');
  setTimeout(() => { ld.remove(); startIdlePreload(); showHintOnce(); }, RM.matches ? 50 : 700);
}
detectAvif().then(() => {
  const seen = new Set();
  const critical = [...sceneImgs(initScene), { url: assetUrl(LY.vo) }].filter((it) => {
    if (!it.url || seen.has(it.url)) return false;
    seen.add(it.url);
    return true;
  });
  criticalCount = critical.length || 1;
  const firstSceneImg = critical[0];
  if (firstSceneImg && firstSceneImg.url) {
    const lnk = document.createElement('link');
    lnk.rel = 'preload'; lnk.as = 'image'; lnk.href = firstSceneImg.url; lnk.setAttribute('fetchpriority', 'high');
    document.head.appendChild(lnk);
  }
  Promise.all(critical.map((it, idx) => preloadImg(it.url, { fallback: it.fallback, priority: idx === 0 ? 'high' : undefined }).finally(bump))).then(startApp);
  setTimeout(startApp, 6000);
});

// Safe Service Worker registration (HTTPS only)
try {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    });
  }
} catch (e) {}

// Privacy-friendly Vercel Web Analytics (no cookies, no PII, same-origin HTTPS only)
// Note: Page views work on all Vercel plans; custom events require Vercel Pro/Enterprise
// (safely ignored on Hobby plan).
const isProdOrigin = location.protocol === 'https:' && !/^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
function trackEvent(name, data) {
  if (!isProdOrigin) return;
  try {
    if (typeof window.va === 'function') window.va('event', { name, data });
  } catch (e) {}
}
if (isProdOrigin) {
  try {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    const vaScript = document.createElement('script');
    vaScript.defer = true;
    vaScript.src = '/_vercel/insights/script.js';
    document.head.appendChild(vaScript);
  } catch (e) {}
}

// Lightweight client error reporting through the same privacy-friendly channel (no PII)
addEventListener('error', (e) => {
  trackEvent('client_error', { type: 'error', msg: String(e.message || 'unknown').slice(0, 120) });
});
addEventListener('unhandledrejection', (e) => {
  const reason = e.reason && e.reason.message ? e.reason.message : String(e.reason || 'rejection');
  trackEvent('client_error', { type: 'rejection', msg: reason.slice(0, 120) });
});
