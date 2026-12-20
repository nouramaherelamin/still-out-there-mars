/**
 * Procedural Web Audio synthesizer for Still Out There — ملف Oppy
 * © 2026 Noura Maher Elamin. All rights reserved.
 *
 * Generates Mars wind, ambient drones, InSight seismic rumbles, heartbeat/twinkle
 * loops, and mission UI feedback entirely in real time (0 KB audio downloads).
 */

const ENTRY_SOUNDS = {
  11: 'intro',
  12: 'bookopen',
  13: 'library',
  14: 'insStart',
  15: 'archive',
  16: 'lander',
  17: 'quake',
  18: 'inside',
  19: 'dim',
  20: 'finale',
};

const RUMBLE_LEVELS = { 14: 0.5, 15: 0.28, 16: 0.4, 17: 0.85, 18: 0.65, 19: 0.4, 20: 0.12 };
const HEARTBEAT_PERIODS = { 14: 1900, 16: 2600, 17: 1300, 18: 1700, 19: 3200 };

export function createAudioEngine({ getCurrentScene, onUnlock } = {}) {
  let AC = null;
  let MS = true;
  let mg = null;
  let WN = null;
  let wg = null;
  let wf = null;
  let AMB = 0;
  let AQ;
  let bl = null;
  let rl = null;
  let HBP = 0;
  let BK = 0;
  let hbT = 0;
  let twT = 0;
  let SK = 0;

  try {
    const sv = localStorage.getItem('oppy_sound');
    if (sv === '0') MS = false;
  } catch (e) {}

  function rampG(g, v, d) {
    const t = AC.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(v, t + d);
  }

  function T(f, d, ty = 'sine', v = 0.12, f2, dl = 0) {
    const t = AC.currentTime + dl;
    const o = AC.createOscillator();
    const g = AC.createGain();
    o.type = ty;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g);
    g.connect(mg);
    o.start(t);
    o.stop(t + d + 0.05);
  }

  function N(d, f, q, v, f2, dl = 0) {
    const t = AC.currentTime + dl;
    const s = AC.createBufferSource();
    s.buffer = WN;
    const fl = AC.createBiquadFilter();
    fl.type = 'bandpass';
    fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    const g = AC.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + d * 0.3);
    g.gain.linearRampToValueAtTime(0, t + d);
    s.connect(fl);
    fl.connect(g);
    g.connect(mg);
    s.start(t, Math.random() * 1.5);
    s.stop(t + d + 0.05);
  }

  const RUM = (d, v = 0.9) => {
    N(d, 60, 0.8, v, 35);
    N(d, 120, 1, v * 0.45, 70, 0.05);
  };
  const SCR = (n = 10, v = 0.22) => {
    for (let i = 0; i < n; i++) N(0.07, 250 + Math.random() * 1100, 3, v, 0, i * 0.075);
  };
  const TH = (v = 0.3, dl = 0) => {
    T(56, 0.34, 'sine', v, 34, dl);
    T(48, 0.3, 'sine', v * 0.65, 30, dl + 0.24);
  };

  const SF = {
    tap: () => T(540, 0.09, 'sine', 0.1, 820),
    card: () => {
      N(0.16, 1800, 0.8, 0.3, 3200);
      T(880, 0.4, 'sine', 0.06, 0, 0.08);
      T(1320, 0.5, 'sine', 0.045, 0, 0.15);
    },
    ok: () => [523, 659, 784, 1047].forEach((f, i) => T(f, 0.4, 'triangle', 0.11, 0, i * 0.09)),
    no: () => T(220, 0.4, 'triangle', 0.12, 140),
    whoosh: () => {
      N(1.1, 300, 0.9, 0.55, 2600);
      T(70, 1, 'sawtooth', 0.03, 38);
    },
    zin: () => {
      [1175, 1568, 1976, 2349].forEach((f, i) => T(f, 0.3, 'sine', 0.07, 0, i * 0.06));
      N(0.35, 2500, 1.5, 0.3, 6000);
    },
    zout: () => [2349, 1568, 1175].forEach((f, i) => T(f, 0.2, 'sine', 0.06, 0, i * 0.05)),
    chip: (n) => T(600 + n * 140, 0.22, 'sine', 0.12, 900 + n * 140),
    win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => T(f, 0.5, 'triangle', 0.1, 0, i * 0.08)),
    radio: () => {
      [1000, 900, 780].forEach((f, i) => T(f, 0.14, 'square', 0.035, 0, i * 0.9));
      N(2, 3200, 0.4, 0.25, 1500, 2.7);
    },
    intro: () => {
      [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 1.3, 'sine', 0.05, 0, i * 0.13));
      N(1.6, 5000, 1, 0.1, 9000);
      T(110, 2.2, 'sine', 0.05);
    },
    bookopen: () => {
      N(0.2, 3000, 0.7, 0.35, 6500);
      N(0.16, 2200, 0.8, 0.28, 5200, 0.14);
      [784, 988, 1319, 1568, 1976].forEach((f, i) => T(f, 0.7, 'triangle', 0.07, 0, 0.22 + i * 0.07));
    },
    library: () => [392, 494, 587, 784].forEach((f, i) => T(f, 1, 'sine', 0.07, 0, i * 0.1)),
    mars: () => {
      T(300, 0.7, 'triangle', 0.1, 900);
      N(0.9, 400, 0.9, 0.4, 2400);
    },
    insgo: () => {
      TH(0.4);
      [330, 440, 554, 659, 880].forEach((f, i) => T(f, 0.45, 'triangle', 0.09, 0, 0.2 + i * 0.07));
    },
    soon: () => {
      T(660, 0.12, 'sine', 0.08);
      T(520, 0.2, 'sine', 0.08, 0, 0.1);
    },
    ping: () => T(2200, 1.2, 'sine', 0.06, 1800),
    sad: () => {
      T(900, 0.14, 'square', 0.04);
      T(700, 0.2, 'square', 0.04, 0, 0.2);
    },
    insStart: () => {
      TH(0.4);
      T(2200, 1.6, 'sine', 0.05, 1800, 0.6);
      RUM(2, 0.6);
    },
    archive: () => {
      T(1800, 0.03, 'square', 0.05);
      N(0.6, 2500, 0.4, 0.16, 1200, 0.08);
      T(900, 0.14, 'square', 0.04, 0, 0.8);
      T(700, 0.2, 'square', 0.04, 0, 1.2);
    },
    file: () => {
      T(1200, 0.05, 'square', 0.06, 600);
      N(0.3, 1500, 0.8, 0.25, 3000, 0.04);
      T(660, 0.2, 'triangle', 0.08, 990, 0.12);
    },
    lander: () => {
      T(180, 0.9, 'sawtooth', 0.03, 330);
      T(240, 0.9, 'sawtooth', 0.02, 440, 0.1);
      N(0.9, 900, 2, 0.1, 1500);
      [0, 0.3, 0.6].forEach((d) => T(1500, 0.04, 'square', 0.03, 0, d + 0.2));
    },
    seis: () => {
      RUM(1.4, 0.8);
      SCR(10, 0.2);
    },
    rise: () => {
      T(300, 1.1, 'sine', 0.1, 640);
      T(640, 1.1, 'sine', 0.07, 300, 1.1);
      T(1200, 0.5, 'sine', 0.03, 0, 0.4);
    },
    mole: () => {
      for (let i = 0; i < 6; i++) {
        T(190 - i * 9, 0.08, 'square', 0.07, 95, i * 0.13);
        N(0.05, 900, 2, 0.22, 0, i * 0.13);
      }
      N(0.6, 500, 3, 0.2, 1800, 0.85);
    },
    quake: () => {
      RUM(2.4, 0.95);
      SCR(14, 0.2);
      TH(0.35, 1.2);
    },
    inside: () => {
      T(220, 2.6, 'sine', 0.08, 70);
      T(330, 2.6, 'sine', 0.04, 110, 0.1);
      N(2, 200, 1.5, 0.15, 80);
    },
    crust: () => {
      for (let i = 0; i < 5; i++) N(0.05, 800 + Math.random() * 1500, 4, 0.3, 0, i * 0.06);
    },
    mantle: () => {
      T(90, 0.4, 'sine', 0.2, 60);
      T(70, 0.5, 'sine', 0.2, 50, 0.25);
      N(0.7, 300, 2, 0.2, 200);
    },
    core: () => {
      T(55, 2.2, 'sine', 0.3, 45);
      T(110, 1.8, 'triangle', 0.08);
      T(165, 1.2, 'sine', 0.05);
    },
    waves: () => {
      SCR(12, 0.18);
      T(1000, 0.8, 'sine', 0.04, 500);
    },
    dim: () => {
      T(900, 1.6, 'sawtooth', 0.04, 90);
      T(1350, 1.4, 'sine', 0.03, 120, 0.1);
      N(2.6, 500, 0.5, 0.4, 1500);
    },
    dust: () => N(1, 1200, 0.6, 0.35, 400),
    finale: () => {
      [392, 494, 587, 784].forEach((f, i) => T(f, 2, 'sine', 0.07, 0, i * 0.15));
      [1000, 900, 800].forEach((f, i) => T(f, 0.1, 'square', 0.025, 0, 1.3 + i * 0.5));
    },
    cheer: () => {
      SF.win();
      [1568, 1976, 2349, 2637].forEach((f, i) => T(f, 0.35, 'sine', 0.05, 0, 0.5 + i * 0.07));
    },
  };

  [1175, 1047, 880, 784, 659, 587, 494, 440].forEach((f, i) => {
    SF['pl' + i] = () => {
      T(f, 0.8, 'sine', 0.11);
      T(f * 2, 0.5, 'sine', 0.035, 0, 0.02);
    };
  });

  const SFI = {
    tap: () => {
      T(110, 0.14, 'sine', 0.2, 70);
      T(1400, 0.05, 'sine', 0.04);
    },
    card: () => {
      T(1800, 0.9, 'sine', 0.07, 1500);
      T(900, 0.5, 'sine', 0.03, 0, 0.08);
      N(0.12, 3000, 1, 0.06, 5000);
    },
    ok: () => {
      TH(0.25);
      [392, 523, 659, 784].forEach((f, i) => T(f, 0.5, 'sine', 0.1, 0, 0.12 + i * 0.09));
    },
    no: () => {
      T(160, 0.35, 'sawtooth', 0.06, 90);
      T(120, 0.3, 'square', 0.03, 0, 0.12);
    },
    whoosh: () => {
      N(1.1, 120, 0.9, 0.7, 900);
      T(55, 1, 'sine', 0.25, 35);
    },
    chip: (n) => {
      T(300 + n * 110, 0.28, 'triangle', 0.12, 420 + n * 110);
      T(2000, 0.3, 'sine', 0.03, 0, 0.05);
    },
    win: () => {
      TH(0.35);
      [392, 523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.6, 'sine', 0.09, 0, 0.15 + i * 0.09));
      T(2400, 1, 'sine', 0.04, 1800, 0.6);
    },
    zin: () => {
      T(220, 0.35, 'sine', 0.12, 440);
      T(1800, 0.8, 'sine', 0.05, 1500, 0.2);
    },
    zout: () => {
      T(440, 0.3, 'sine', 0.1, 220);
      T(110, 0.3, 'sine', 0.12, 70, 0.1);
    },
  };

  function sfx(k, a) {
    if (!AC || !MS) return;
    try {
      ((SK && SFI[k]) || SF[k])(a);
    } catch (e) {}
  }

  function initLayers() {
    const n = AC.sampleRate * 4;
    const Bf = AC.createBuffer(1, n, AC.sampleRate);
    const d = Bf.getChannelData(0);
    let l = 0;
    for (let i = 0; i < n; i++) {
      l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = l * 3.5;
    }
    bl = AC.createGain();
    bl.gain.value = 0;
    bl.connect(mg);
    [[220, 0.05], [277.2, 0.04], [329.6, 0.04], [440, 0.025]].forEach(([f, v], i) => {
      const o = AC.createOscillator();
      const g = AC.createGain();
      const q = AC.createOscillator();
      const qg = AC.createGain();
      o.frequency.value = f;
      g.gain.value = v;
      q.frequency.value = 0.07 + i * 0.04;
      qg.gain.value = v * 0.5;
      q.connect(qg);
      qg.connect(g.gain);
      o.connect(g);
      g.connect(bl);
      o.start();
      q.start();
    });
    rl = AC.createGain();
    rl.gain.value = 0;
    rl.connect(mg);
    const s = AC.createBufferSource();
    s.buffer = Bf;
    s.loop = true;
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 170;
    const am = AC.createGain();
    am.gain.value = 0.7;
    s.connect(lp);
    lp.connect(am);
    am.connect(rl);
    s.start();
    const lf = AC.createOscillator();
    const lg = AC.createGain();
    lf.frequency.value = 0.17;
    lg.gain.value = 0.3;
    lf.connect(lg);
    lg.connect(am.gain);
    lf.start();
    [[48, 0.45], [96, 0.12]].forEach(([f, v]) => {
      const o = AC.createOscillator();
      const g = AC.createGain();
      o.frequency.value = f;
      g.gain.value = v;
      o.connect(g);
      g.connect(rl);
      o.start();
    });
  }

  function setAmbient(s, q) {
    AMB = s;
    AQ = q;
    if (!AC) return;
    const t = AC.currentTime;
    wg.gain.linearRampToValueAtTime(q ?? (s ? 0.42 : 0.16), t + 1.5);
    wf.frequency.linearRampToValueAtTime(s ? 900 : 420, t + 1.5);
  }

  function setSceneLayer(n) {
    if (!AC || !bl) return;
    BK = n >= 11 && n <= 13;
    rampG(bl, BK ? 1 : 0, 2.2);
    rampG(rl, RUMBLE_LEVELS[n] || 0, 2.2);
    HBP = HEARTBEAT_PERIODS[n] || 0;
  }

  function hbLoop() {
    if (document.hidden) {
      hbT = 0;
      return;
    }
    if (AC && MS && HBP) {
      const v = HBP < 1500 ? 1 : 0.7;
      T(56, 0.34, 'sine', 0.28 * v, 34);
      T(48, 0.3, 'sine', 0.18 * v, 30, 0.24);
    }
    hbT = setTimeout(hbLoop, HBP || 800);
  }

  function twLoop() {
    if (document.hidden) {
      twT = 0;
      return;
    }
    if (AC && MS && BK) T(1300 + Math.random() * 2400, 1, 'sine', 0.028);
    twT = setTimeout(twLoop, 700 + Math.random() * 1500);
  }

  function startLoops() {
    if (!hbT && !document.hidden) hbLoop();
    if (!twT && !document.hidden) twLoop();
  }

  function stopLoops() {
    if (hbT) {
      clearTimeout(hbT);
      hbT = 0;
    }
    if (twT) {
      clearTimeout(twT);
      twT = 0;
    }
  }

  function unlock() {
    if (onUnlock) onUnlock();
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      mg = AC.createGain();
      mg.gain.value = MS ? 1 : 0;
      mg.connect(AC.destination);
      const n = AC.sampleRate * 3;
      const B = AC.createBuffer(1, n, AC.sampleRate);
      const d = B.getChannelData(0);
      const W = AC.createBuffer(1, n, AC.sampleRate);
      const w = W.getChannelData(0);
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
      s.connect(wf);
      wf.connect(wg);
      wg.connect(mg);
      s.start();
      const lf = AC.createOscillator();
      const lg = AC.createGain();
      lf.frequency.value = 0.09;
      lg.gain.value = 140;
      lf.connect(lg);
      lg.connect(wf.frequency);
      lf.start();
      [110, 164.8, 220].forEach((f, i) => {
        const o = AC.createOscillator();
        const g = AC.createGain();
        const q = AC.createOscillator();
        const qg = AC.createGain();
        o.frequency.value = f;
        g.gain.value = 0.011;
        q.frequency.value = 0.12 + i * 0.05;
        qg.gain.value = 0.006;
        q.connect(qg);
        qg.connect(g.gain);
        o.connect(g);
        g.connect(mg);
        o.start();
        q.start();
      });
      setAmbient(AMB, AQ);
      initLayers();
      const h = document.getElementById('sh');
      if (h) h.remove();
      const curScene = getCurrentScene ? getCurrentScene() : -1;
      setSceneLayer(curScene);
      setTimeout(() => ENTRY_SOUNDS[curScene] && sfx(ENTRY_SOUNDS[curScene]), 60);
    }
    if (AC.state === 'suspended') AC.resume();
  }

  function toggleMute() {
    unlock();
    MS = !MS;
    if (mg) mg.gain.value = MS ? 1 : 0;
    try {
      localStorage.setItem('oppy_sound', MS ? '1' : '0');
    } catch (err) {}
    sfx('tap');
    return !MS;
  }

  startLoops();

  return {
    unlock,
    setAmbient,
    setSceneLayer,
    setSoundKit: (kit) => { SK = kit; },
    sfx,
    toggleMute,
    isMuted: () => !MS,
    getEntrySound: (n) => ENTRY_SOUNDS[n],
    startLoops,
    stopLoops,
  };
}
