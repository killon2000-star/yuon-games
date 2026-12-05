'use strict';
(() => {
const $ = s => document.querySelector(s);
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

/* ---------------- save ---------------- */
const SKEY = 'wildrange_save_v1';
const DEF = { coins: 300, lang: 'ko', sound: true, sens: 0.8, weapon: 'w1', owned: ['w1'], up: { zoom: 0, stab: 0, breath: 0, dot: 0 }, lv: {} };
let S;
try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(SKEY) || '{}')); S.up = Object.assign({}, DEF.up, S.up || {}); } catch (e) { S = JSON.parse(JSON.stringify(DEF)); }
if (!S.lang) S.lang = (navigator.language || 'ko').startsWith('ko') ? 'ko' : 'en';
const save = () => { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) { } };
const T = k => (I18N[S.lang] && I18N[S.lang][k]) || I18N.en[k] || k;
const nm = o => S.lang === 'ko' ? o.ko : o.en;
function applyI18n() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = T(el.dataset.t));
  document.querySelectorAll('.cv').forEach(el => el.textContent = S.coins.toLocaleString());
}
const fmtC = n => Math.round(n).toLocaleString();

/* ---------------- canvas ---------------- */
const cv = $('#cv'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  if (G) { clampCam(); if (!G.scoped) { if (!G.markX) { G.markX = W / 2; G.markY = H / 2; } clampMark(); syncLookFromMark(); } else clampLook(); }
}
window.addEventListener('resize', resize);

/* ---------------- assets ---------------- */
const IMG = {};
function loadImg(src) {
  if (IMG[src]) return IMG[src].p;
  const im = new Image(); im.decoding = 'async';
  const p = new Promise((res, rej) => { im.onload = () => res(im); im.onerror = () => rej(new Error('load ' + src)); });
  im.src = src; IMG[src] = { im, p }; return p;
}
const anSrc = s => 'assets/an/' + s + '.webp';
const bgSrc = (b, t) => 'assets/bg/' + b + (t ? '_t' : '') + '.webp';
const MASK = {}; // species alpha masks for hit tests
function buildMask(sp, im) {
  const mw = 220, mh = Math.round(im.height * mw / im.width);
  const c = document.createElement('canvas'); c.width = mw; c.height = mh;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0, mw, mh);
  const d = x.getImageData(0, 0, mw, mh).data, a = new Uint8Array(mw * mh);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  MASK[sp] = { w: mw, h: mh, a };
}
function maskAt(sp, nx, ny) {
  const m = MASK[sp]; if (!m || nx < 0 || ny < 0 || nx >= 1 || ny >= 1) return 0;
  return m.a[(ny * m.h | 0) * m.w + (nx * m.w | 0)];
}

/* ---------------- audio (synthesised) ---------------- */
const AU = { ctx: null };
function audioInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const a = new AC(); AU.ctx = a;
  AU.master = a.createGain(); AU.master.gain.value = S.sound ? 0.9 : 0; AU.master.connect(a.destination);
  AU.ambLP = a.createBiquadFilter(); AU.ambLP.type = 'lowpass'; AU.ambLP.frequency.value = 8000; AU.ambLP.Q.value = 0.7;
  AU.ambBus = a.createGain(); AU.ambBus.gain.value = 1; AU.ambBus.connect(AU.ambLP); AU.ambLP.connect(AU.master);
  const len = a.sampleRate * 2, nb = a.createBuffer(1, len, a.sampleRate), d = nb.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  AU.noise = nb;
  const bb = a.createBuffer(1, len, a.sampleRate), bd = bb.getChannelData(0); let last = 0;
  for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = last * 3.5; }
  AU.brown = bb;
  AU.verb = a.createConvolver(); AU.verbGain = a.createGain(); AU.verbGain.gain.value = 0.38;
  AU.verb.connect(AU.verbGain); AU.verbGain.connect(AU.master);
  setReverb(1);
  AU.echo = a.createDelay(2); AU.echoFb = a.createGain(); AU.echoOut = a.createGain();
  AU.echo.delayTime.value = 0.42; AU.echoFb.gain.value = 0.3; AU.echoOut.gain.value = 0;
  AU.echo.connect(AU.echoFb); AU.echoFb.connect(AU.echo); AU.echo.connect(AU.echoOut); AU.echoOut.connect(AU.master);
}
function setReverb(sec) {
  if (!AU.ctx) return; const a = AU.ctx, n = Math.round(a.sampleRate * sec), b = a.createBuffer(2, n, a.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
  AU.verb.buffer = b;
}
function setSound(on) { S.sound = on; save(); if (AU.master) AU.master.gain.value = on ? 0.9 : 0; }
function nsrc(buf, t, dur) { const s = AU.ctx.createBufferSource(); s.buffer = buf || AU.noise; s.loopStart = 0; s.start(t, Math.random() * 1.2, dur); return s; }
function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
function sfxShot() {
  if (!AU.ctx) return; const a = AU.ctx, t = a.currentTime;
  const crack = nsrc(null, t, 0.25), hp = a.createBiquadFilter(), g1 = a.createGain(); hp.type = 'highpass'; hp.frequency.value = 900;
  crack.connect(hp); hp.connect(g1); env(g1, t, 0.001, 1.0, 0.11); g1.connect(AU.master); g1.connect(AU.verb);
  const boom = nsrc(null, t, 0.9), lp = a.createBiquadFilter(), g2 = a.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(180, t + 0.5);
  boom.connect(lp); lp.connect(g2); env(g2, t, 0.002, 1.1, 0.7); g2.connect(AU.master); g2.connect(AU.verb); g2.connect(AU.echo);
  const o = a.createOscillator(), g3 = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.3);
  o.connect(g3); env(g3, t, 0.003, 0.9, 0.35); g3.connect(AU.master); o.start(t); o.stop(t + 0.5);
}
function sfxClick(t0, f, q, v) {
  const a = AU.ctx, t = t0, s = nsrc(null, t, 0.06), bp = a.createBiquadFilter(), g = a.createGain();
  bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; s.connect(bp); bp.connect(g); env(g, t, 0.001, v, 0.045); g.connect(AU.master);
}
function sfxBolt(delay) {
  if (!AU.ctx) return; const t = AU.ctx.currentTime + delay;
  sfxClick(t, 2600, 6, 0.5); sfxClick(t + 0.09, 1400, 3, 0.35); sfxClick(t + 0.26, 1800, 4, 0.35); sfxClick(t + 0.36, 3000, 7, 0.55);
}
function sfxEmpty() { if (AU.ctx) sfxClick(AU.ctx.currentTime, 3200, 9, 0.5); }
function sfxImpact(delay, hit) {
  if (!AU.ctx) return; const a = AU.ctx, t = a.currentTime + delay;
  const s = nsrc(null, t, 0.3), lp = a.createBiquadFilter(), g = a.createGain(); lp.type = 'lowpass'; lp.frequency.value = hit ? 420 : 900;
  s.connect(lp); lp.connect(g); env(g, t, 0.002, hit ? 0.8 : 0.35, hit ? 0.18 : 0.12); g.connect(AU.master); g.connect(AU.verb);
  if (hit) { const o = a.createOscillator(), g2 = a.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.12); o.connect(g2); env(g2, t, 0.002, 0.6, 0.14); g2.connect(AU.master); o.start(t); o.stop(t + 0.3); }
}
function sfxWhoosh(dur) {
  if (!AU.ctx) return; const a = AU.ctx, t = a.currentTime, s = nsrc(null, t, dur + 0.2), bp = a.createBiquadFilter(), g = a.createGain();
  bp.type = 'bandpass'; bp.Q.value = 1.5; bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(2400, t + dur);
  s.connect(bp); bp.connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15); g.connect(AU.master);
}
function sfxBeat() {
  if (!AU.ctx) return; const a = AU.ctx, t = a.currentTime;
  [0, 0.16].forEach((dt, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 52; o.connect(g); env(g, t + dt, 0.01, i ? 0.32 : 0.5, 0.14); g.connect(AU.master); o.start(t + dt); o.stop(t + dt + 0.25); });
}
function sfxGasp() {
  if (!AU.ctx) return; const a = AU.ctx, t = a.currentTime;
  const s = nsrc(null, t, 0.35), bp = a.createBiquadFilter(), g = a.createGain();
  bp.type = 'bandpass'; bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(400, t + 0.28); bp.Q.value = 1.2;
  s.connect(bp); bp.connect(g); env(g, t, 0.02, 0.45, 0.28); g.connect(AU.master);
  const o = a.createOscillator(), g2 = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(280, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.3);
  o.connect(g2); env(g2, t, 0.015, 0.22, 0.25); g2.connect(AU.master); o.start(t); o.stop(t + 0.4);
}
function setAmbMuffle(on) {
  if (!AU.ambLP || !AU.ctx) return; const t = AU.ctx.currentTime;
  AU.ambLP.frequency.cancelScheduledValues(t);
  AU.ambLP.frequency.setTargetAtTime(on ? 380 : 8000, t, on ? 0.08 : 0.14);
}
function sfxUi() { if (!AU.ctx) return; const a = AU.ctx, t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.frequency.value = 1250; o.type = 'triangle'; o.connect(g); env(g, t, 0.003, 0.12, 0.05); g.connect(AU.master); o.start(t); o.stop(t + 0.1); }
function sfxStar(i) { if (!AU.ctx) return; const a = AU.ctx, t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.frequency.value = [784, 988, 1319][i] || 1319; o.type = 'sine'; o.connect(g); env(g, t, 0.005, 0.25, 0.5); g.connect(AU.master); o.start(t); o.stop(t + 0.7); }
function ambStart(kind, windStrength) {
  ambStop(); if (!AU.ctx) return; const a = AU.ctx;
  const s = a.createBufferSource(); s.buffer = AU.brown; s.loop = true; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420 + windStrength * 60;
  const g = a.createGain(); g.gain.value = 0.05 + windStrength * 0.018; const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 0.13; lg.gain.value = g.gain.value * 0.6;
  lfo.connect(lg); lg.connect(g.gain); s.connect(lp); lp.connect(g); g.connect(AU.ambBus || AU.master); s.start(); lfo.start();
  AU.amb = { s, lfo, kind, next: 2 };
}
function ambStop() { if (AU.amb) { try { AU.amb.s.stop(); AU.amb.lfo.stop(); } catch (e) { } AU.amb = null; } }
function ambTick(dt) {
  if (!AU.amb || !AU.ctx) return; const k = AU.amb.kind; if (k !== 'forest' && k !== 'savanna' && k !== 'plains') return;
  AU.amb.next -= dt; if (AU.amb.next > 0) return; AU.amb.next = rnd(2.5, 7);
  const a = AU.ctx, t = a.currentTime, n = 2 + (Math.random() * 4 | 0), base = rnd(2600, 4200);
  for (let i = 0; i < n; i++) { const o = a.createOscillator(), g = a.createGain(), tt = t + i * rnd(0.09, 0.16); o.type = 'sine';
    o.frequency.setValueAtTime(base, tt); o.frequency.exponentialRampToValueAtTime(base * rnd(1.15, 1.5), tt + 0.06);
    o.connect(g); env(g, tt, 0.005, 0.035, 0.07); g.connect(AU.ambBus || AU.master); g.connect(AU.verb); o.start(tt); o.stop(tt + 0.15); }
}

/* ---------------- game state ---------------- */
let G = null;          // current level runtime
let screen = 'title';
const weapon = () => WEAPONS.find(w => w.id === S.weapon) || WEAPONS[0];
const upv = k => UPGRADES[k].levels[S.up[k]];

// grain texture
const grain = document.createElement('canvas'); grain.width = grain.height = 192;
(() => { const x = grain.getContext('2d'), id = x.createImageData(192, 192); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255 | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 22; } x.putImageData(id, 0, 0); })();
let grainPat = null;
const tmpC = document.createElement('canvas'), tmpX = tmpC.getContext('2d'); tmpX.imageSmoothingQuality = 'high';

function zoneAt(L, nx, ny) {
  for (let i = 0; i < L.zones.length; i++) { const z = L.zones[i]; if (nx >= z.x0 - 0.02 && nx <= z.x1 + 0.02 && ny >= z.y0 - 0.006 && ny <= z.y1 + 0.03) return z; }
  return null;
}
function zoneDist(z, ny) { // interpolate in 1/d
  const t = clamp((ny - z.y0) / (z.y1 - z.y0), -0.3, 1.6); const inv = lerp(1 / z.d0, 1 / z.d1, t); return 1 / Math.max(inv, 1 / 900);
}

/* ---------- animal instance ---------- */
function makeInstance(sp, z, zi, nx, ny) {
  const L = G.L, im = IMG[anSrc(sp)].im, def = SPECIES[sp];
  const d = zoneDist(z, ny);
  const pxH = def.h * z.f * G.bgH / d, pxW = pxH * im.width / im.height;
  const a = { sp, def, zi, z, x: nx * G.bgW, y: ny * G.bgH, d, h: pxH, w: pxW, dir: Math.random() < .5 ? -1 : 1,
    state: 'idle', st: rnd(1.5, 5), vx: 0, alive: true, fled: false, alert: 0, deathT: -1, fade: 1, bob: 0, ph: Math.random() * 6.28, tilt: 0, sink: 0, hitZone: null,
    target: !!G.L.targets[sp], prot: G.L.protect.includes(sp) };
  a.can = gradeInstance(a, im, z.lit ? L.grade.litGrade : L.grade);
  a.mask = makeOccMask(L.grade.occl);
  return a;
}
function gradeInstance(a, im, gr, hiH) {
  const need = hiH || a.h * Math.max(3, (upv('zoom') || 4) * 3);
  const th = Math.max(48, Math.min(im.height, Math.ceil(need)));
  const tw = Math.max(8, Math.round(im.width * th / im.height));
  const c = document.createElement('canvas'); c.width = tw; c.height = th; const x = c.getContext('2d');
  x.drawImage(im, 0, 0, tw, th);
  const id = x.getImageData(0, 0, tw, th), p = id.data;
  // animal mean luminance
  let sl = 0, sa = 0; for (let i = 0; i < p.length; i += 16) { const al = p[i + 3]; if (al > 128) { sl += (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]); sa++; } }
  const aLum = sa ? sl / sa : 100; const gL = G.groundLum[a.zi] || 110;
  const k = clamp(Math.pow(gL * gr.lum / aLum, 0.5) * Math.pow(gr.lum, 0.5), 0.3, 1.7);
  const hz = clamp(gr.hazeK * Math.max(0, a.d - 90) / 500, 0, 0.28), hc = gr.haze, tn = gr.tint, sat = gr.sat;
  const rim = G.L.grade.rim;
  const A = (xx, yy) => (xx < 0 || yy < 0 || xx >= tw || yy >= th) ? 0 : p[(yy * tw + xx) * 4 + 3];
  const rk = Math.max(1, Math.round(th * 0.02));
  const out = new Uint8ClampedArray(p.length);
  for (let yy = 0; yy < th; yy++) for (let xx = 0; xx < tw; xx++) {
    const i = (yy * tw + xx) * 4, al = p[i + 3]; if (!al) continue;
    let r = p[i], g = p[i + 1], b = p[i + 2]; const l = 0.3 * r + 0.59 * g + 0.11 * b;
    r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat;
    r *= k * tn[0]; g *= k * tn[1]; b *= k * tn[2];
    // mild contrast compression to sit in photo
    r = 128 + (r - 128) * 1.04; g = 128 + (g - 128) * 1.04; b = 128 + (b - 128) * 1.04;
    if (rim) { const e = (A(xx, yy - rk) < 90 ? 1 : 0) + (A(xx - rk, yy) < 90 ? 0.6 : 0) + (A(xx + rk, yy) < 90 ? 0.6 : 0); if (e) { const m = Math.min(1, e * 0.55) * (al / 255); r = lerp(r, rim[0], m * 0.75); g = lerp(g, rim[1], m * 0.7); b = lerp(b, rim[2], m * 0.6); } }
    r = lerp(r, hc[0], hz); g = lerp(g, hc[1], hz); b = lerp(b, hc[2], hz);
    // 1px edge feather only (keeps a clean silhouette)
    let ea = al; if (al > 40) { const n = A(xx - 1, yy) + A(xx + 1, yy) + A(xx, yy - 1) + A(xx, yy + 1); if (n < 40) ea = al * 0.35; else if (n < 200) ea = al * 0.7; }
    out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = ea;
  }
  id.data.set(out); x.putImageData(id, 0, 0);
  return c;
}
function makeOccMask(kind) {
  const w = 256, h = 96, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const top = h * 0.55; // 0..top = blades area, top..h solid ground
  x.fillStyle = '#fff'; x.fillRect(0, top, w, h - top);
  if (kind === 'grass') {
    for (let i = 0; i < 180; i++) { const bx = Math.random() * w, bw = rnd(1.2, 3.2), bh = rnd(0.25, 1) * top * 1.05, lean = rnd(-6, 6);
      x.beginPath(); x.moveTo(bx - bw, top + 2); x.quadraticCurveTo(bx + lean * 0.4, top - bh * 0.5, bx + lean, top - bh); x.quadraticCurveTo(bx + lean * 0.5 + bw * 0.3, top - bh * 0.5, bx + bw, top + 2); x.fill(); }
  } else {
    const g = x.createLinearGradient(0, top - h * 0.22, 0, top + 4); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); x.fillStyle = g;
    x.beginPath(); x.moveTo(0, top + 4); for (let i = 0; i <= 16; i++) x.lineTo(i * w / 16, top - h * rnd(0.05, 0.2)); x.lineTo(w, top + 4); x.fill();
  }
  return c;
}

/* ---------- level setup ---------- */
async function startLevel(idx) {
  const L = LEVELS[idx];
  $('#loading').classList.add('on'); $('#loadTxt').textContent = nm(L);
  const sps = Object.keys(L.spawn);
  const [bg] = await Promise.all([loadImg(bgSrc(L.bg)), ...sps.map(s => loadImg(anSrc(s)))]);
  sps.forEach(s => { if (!MASK[s]) buildMask(s, IMG[anSrc(s)].im); });
  G = { idx, L, bg, bgW: bg.width, bgH: bg.height, f: L.zones[0].f, t: 0, timeLeft: L.time, ammo: L.ammo + weapon().ammo,
    shots: 0, hits: 0, vitals: 0, score: 0, kills: {}, killList: [], animals: [], parts: [], pending: [], scoped: false, mag: Math.min(6, upv('zoom')), hintN: 0,
    camX: 0, camY: 0, lookX: 0, lookY: 0, markX: 0, markY: 0, breath: 1, holding: false, exhausted: 0, gaspT: 0, shake: 0, muffleOn: false, cycle: 0, recoil: 0, flash: 0, over: false, endT: -1, kc: null, wind: 0, windBase: 0, windDir: 1, swayT: Math.random() * 10,
    beatT: 0, alertAll: 0, paused: false, toastT: 0 };
  // ground luminance per zone (sample bg)
  const sc = document.createElement('canvas'); sc.width = 160; sc.height = Math.round(160 * G.bgH / G.bgW); const sx = sc.getContext('2d'); sx.drawImage(bg, 0, 0, sc.width, sc.height);
  const sd = sx.getImageData(0, 0, sc.width, sc.height).data; G.groundLum = L.zones.map(z => { let s = 0, n = 0; for (let y = Math.floor(z.y0 * sc.height); y <= Math.ceil(z.y1 * sc.height); y++) for (let x = Math.floor(z.x0 * sc.width); x < z.x1 * sc.width; x++) { const i = (y * sc.width + x) * 4; s += 0.3 * sd[i] + 0.59 * sd[i + 1] + 0.11 * sd[i + 2]; n++; } return n ? s / n : 110; });
  G.sample = { w: sc.width, h: sc.height, d: sd };
  // wind
  G.windBase = rnd(L.wind[0], L.wind[1]); G.windDir = Math.random() < .5 ? -1 : 1;
  // spawn
  const placed = [];
  for (const sp of sps) {
    for (let n = 0; n < L.spawn[sp]; n++) {
      let best = null;
      const pref = (L.prefer && L.prefer[sp]) || L.zones.map((_, i) => i);
      for (let tries = 0; tries < 40; tries++) {
        const zi = pref[Math.random() * pref.length | 0], z = L.zones[zi];
        const nx = rnd(z.x0, z.x1), ny = rnd(z.y0, z.y1);
        const ok = placed.every(p => Math.abs(p.nx - nx) > 0.04 || Math.abs(p.ny - ny) > 0.02);
        best = { zi, z, nx, ny }; if (ok) break;
      }
      placed.push(best);
      G.animals.push(makeInstance(sp, best.z, best.zi, best.nx, best.ny));
    }
  }
  Object.keys(L.targets).forEach(k => G.kills[k] = 0);
  resize();
  G.camX = G.bgW * (L.start || 0.5); G.camY = G.bgH * 0.55; clampCam();
  // aim the opening view at the widest ground band
  const zb = L.zones.reduce((a, z) => (z.x1 - z.x0) > (a.x1 - a.x0) ? z : a);
  G.camY = G.bgH * (zb.y0 + zb.y1) / 2; clampCam();
  G.lookX = G.camX; G.lookY = G.camY;
  G.markX = W / 2; G.markY = H / 2; G.mag = Math.min(G.mag, maxMag());
  setReverb(L.reverb); if (AU.echoOut) AU.echoOut.gain.value = L.id === 'canyon' ? 0.45 : 0.08;
  ambStart(L.amb, G.windBase);
  $('#loading').classList.remove('on');
  show('play'); $('#hud').classList.remove('scoped', 'kill'); buildMissionHud(); hint(T('hintPan'), 5);
}
function fitZoom() { return Math.max(H / G.bgH, W / G.bgW); }
function unsZoom() { return fitZoom() * 1.10; }
function baseZoom() { return (G && G.scoped) ? fitZoom() : unsZoom(); }
function maxMag() { const bz = fitZoom(), cap = Math.max(4, 3.2 / bz); return Math.min(upv('zoom'), cap); }
function curZoom() { return G ? (G.scoped ? fitZoom() * G.mag : unsZoom()) : 1; }
function scopeHome() { const portrait = H > W; return { cx: W / 2, cy: portrait ? H * 0.46 : H * 0.5 }; }
function scopeRadius() { const portrait = H > W; return portrait ? Math.min(W * 0.445, H * 0.38) : Math.min(H * 0.46, W * 0.36); }
function viewCY() { return G && G.scoped ? scopeHome().cy : H / 2; }
function scopeGeom() {
  const { cx: hx, cy: hy } = scopeHome(), r = scopeRadius();
  if (!G || !G.scoped) return { cx: hx, cy: hy, r, hx, hy };
  const Z = curZoom();
  let cx = hx + (G.lookX - G.camX) * Z, cy = hy + (G.lookY - G.camY) * Z;
  const m = 6;
  cx = clamp(cx, r + m, W - r - m); cy = clamp(cy, r + m, H - r - m);
  return { cx, cy, r, hx, hy };
}
function markPad() { return { l: Math.max(18, W * 0.04), r: Math.max(18, W * 0.04), t: Math.max(64, H * 0.10), b: Math.max(96, H * 0.18) }; }
function clampCam() {
  const Z = curZoom(), hw = W / 2 / Z, cyOff = viewCY(), top = cyOff / Z, bot = (H - cyOff) / Z;
  G.camX = clamp(G.camX, Math.min(hw, G.bgW / 2), Math.max(G.bgW - hw, G.bgW / 2));
  G.camY = clamp(G.camY, Math.min(top, G.bgH / 2), Math.max(G.bgH - bot, G.bgH / 2));
}
function lookLead() {
  const Z = curZoom(), r = scopeRadius(), m = 6, h = scopeHome();
  return { x: Math.max(4, h.cx - (r + m)) / Z, y: Math.max(4, Math.min(h.cy, H - h.cy) - (r + m)) / Z };
}
function clampLook() {
  if (!G) return;
  G.lookX = clamp(G.lookX, 0, G.bgW); G.lookY = clamp(G.lookY, 0, G.bgH);
  if (G.scoped) {
    const lead = lookLead();
    G.lookX = clamp(G.lookX, G.camX - lead.x, G.camX + lead.x);
    G.lookY = clamp(G.lookY, G.camY - lead.y, G.camY + lead.y);
  }
}
function markWorld() {
  const Z = curZoom();
  return { x: G.camX + (G.markX - W / 2) / Z, y: G.camY + (G.markY - H / 2) / Z };
}
function syncLookFromMark() { if (!G) return; const w = markWorld(); G.lookX = w.x; G.lookY = w.y; clampLook(); }
function syncMarkFromLook() {
  if (!G || G.scoped) return;
  const Z = curZoom();
  G.markX = W / 2 + (G.lookX - G.camX) * Z;
  G.markY = H / 2 + (G.lookY - G.camY) * Z;
  clampMark();
}
function clampMark() {
  if (!G || G.scoped) return;
  const p = markPad(), Z = curZoom();
  G.markX = clamp(G.markX, p.l, W - p.r);
  G.markY = clamp(G.markY, p.t, H - p.b);
  let wx = G.camX + (G.markX - W / 2) / Z, wy = G.camY + (G.markY - H / 2) / Z;
  wx = clamp(wx, 0, G.bgW); wy = clamp(wy, 0, G.bgH);
  G.markX = clamp((wx - G.camX) * Z + W / 2, p.l, W - p.r);
  G.markY = clamp((wy - G.camY) * Z + H / 2, p.t, H - p.b);
}
function panUnscoped(dx, dy) {
  G.markX += dx; G.markY += dy;
  clampMark();
  syncLookFromMark();
}
function scopeSens() { return S.sens * 0.85 / (1 + Math.max(0, (G.mag || 4) - 4) * 0.08); }
function followCam(dt) {
  if (!G || G.kc || G.paused) return;
  const Z = curZoom();
  if (G.scoped) {
    const k = 1 - Math.exp(-dt * 5.4);
    G.camX += (G.lookX - G.camX) * k;
    G.camY += (G.lookY - G.camY) * k;
    clampCam(); clampLook();
  } else {
    const p = markPad();
    const c = { l: p.l + 40, r: W - p.r - 40, t: p.t + 32, b: H - p.b - 32 };
    const vx = G.markX < c.l ? (G.markX - c.l) / Z : G.markX > c.r ? (G.markX - c.r) / Z : 0;
    const vy = G.markY < c.t ? (G.markY - c.t) / Z : G.markY > c.b ? (G.markY - c.b) / Z : 0;
    if (!vx && !vy) return;
    const k = (1 - Math.exp(-dt * 4.2)) * 5;
    const dragging = ptrs.size >= 1;
    if (dragging) {
      G.camX += vx * k; G.camY += vy * k; clampCam();
      syncLookFromMark();
    } else {
      G.camX += vx * k; G.camY += vy * k; clampCam();
      syncMarkFromLook();
    }
  }
}

/* ---------------- simulation ---------------- */
const pxPerMil = () => G.f * G.bgH / 1000;
const pxPerM = d => G.f * G.bgH / d;
function swayAmpMil() {
  let a = 2.0 * weapon().stab * upv('stab');
  if (G.holding && G.breath > 0) a *= 0.16;
  if (G.exhausted > 0) a *= 1.9;
  return a;
}
function swayOffset() {
  if (G.freeze) return { x: 0, y: -G.recoil * pxPerMil() * 9 };
  const t = G.swayT, A = swayAmpMil() * pxPerMil();
  let x = A * (0.62 * Math.sin(t * 0.83) + 0.3 * Math.sin(t * 1.93 + 1.3) + 0.1 * Math.sin(t * 4.7 + 0.4));
  let y = A * (0.5 * Math.sin(t * 0.61 + 2) + 0.3 * Math.sin(t * 1.47 + 0.2) + 0.1 * Math.sin(t * 4.1 + 1.1));
  if (!(G.holding && G.breath > 0)) y += A * 0.55 * Math.sin(t * 1.25);
  y -= G.recoil * pxPerMil() * 9;
  return { x, y };
}
function aimPoint() {
  const s = swayOffset(), sh = (G.shake || 0) * pxPerMil() * 8;
  const sx = s.x + (sh ? (Math.random() - 0.5) * sh : 0), sy = s.y + (sh ? (Math.random() - 0.5) * sh : 0);
  if (G.scoped) return { x: G.lookX + sx, y: G.lookY + sy };
  const Z = curZoom();
  return { x: G.lookX + sx * 0.25, y: G.lookY + sy * 0.25 };
}
function windNow() { return G.windDir * (G.windBase + Math.sin(G.t * 0.31) * 0.5 + Math.sin(G.t * 0.87 + 1) * 0.25); }
function animalGeom(a) {
  const top = a.y - a.h + a.sink + a.bob, left = a.x - a.w / 2;
  const mir = (a.def.face === 'R') !== (a.dir > 0);
  return { top, left, mir };
}
function hitTestAnimal(a, wx, wy) {
  const g = animalGeom(a); let nx = (wx - g.left) / a.w; const ny = (wy - g.top) / a.h;
  if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return null;
  if (g.mir) nx = 1 - nx;
  const al = maskAt(a.sp, nx, ny); if (al < 110) return null;
  const asp = a.w / a.h, hd = a.def.head, ht = a.def.heart;
  const dh = Math.hypot((nx - hd[0]) * asp, ny - hd[1]), dt = Math.hypot((nx - ht[0]) * asp, ny - ht[1]);
  if (dh <= hd[2]) return 'head'; if (dt <= ht[2]) return 'heart'; return 'body';
}
function probe(wx, wy) { // what is under a point: {a, zone, d}
  const list = G.animals.filter(a => a.alive && !a.fled && a.fade > 0.3).sort((p, q) => p.d - q.d);
  for (const a of list) { const z = hitTestAnimal(a, wx, wy); if (z) return { a, zone: z, d: a.d }; }
  const z = zoneAt(G.L, wx / G.bgW, wy / G.bgH);
  if (z) return { a: null, zone: null, d: zoneDist(z, wy / G.bgH) };
  return { a: null, zone: null, d: null };
}
function ballistics(d) {
  const v = weapon().vel, t = d / v, g = 9.81, z0 = 100 / v;
  const drop = Math.max(0, 0.5 * g * t * t - 0.5 * g * z0 * z0 * (d / 100));
  const drift = windNow() * t * 0.13;
  return { t, drop, drift };
}
function fire() {
  if (!G || G.over || G.kc || G.paused) return;
  if (G.cycle > 0) return;
  if (G.ammo <= 0) { sfxEmpty(); return; }
  audioInit();
  const A = aimPoint();
  G.ammo--; G.shots++; G.cycle = weapon().cycle; G.recoil = 1; G.flash = 1;
  sfxShot(); sfxBolt(0.45); const pr = probe(A.x, A.y); const d = pr.d || 650;
  const b = ballistics(d), ppm = pxPerM(d), disp = 0.22 * pxPerMil();
  const I = { x: A.x + b.drift * ppm + gauss() * disp, y: A.y + b.drop * ppm + gauss() * disp };
  // resolve hit at impact point
  const list = G.animals.filter(a => a.alive && !a.fled && a.fade > 0.3).sort((p, q) => p.d - q.d);
  let res = null; for (const a of list) { const z = hitTestAnimal(a, I.x, I.y); if (z) { res = { a, zone: z }; break; } }
  const dist = res ? res.a.d : d;
  const killcam = res && res.a.target && !res.a.prot && (res.zone !== 'body' || wouldFinish(res.a));
  if (killcam) startKillcam(A, I, res, dist, b.t);
  else G.pending.push({ at: G.t + b.t, I, res, d: dist });
  // the shot itself alerts the herd
  G.alertAll = 6;
  G.animals.forEach(a => { if (a.alive && !a.fled && a.state !== 'flee' && (!res || a !== res.a)) { a.alert = 6; if (a.state === 'walk') { a.state = 'idle'; a.st = 6; } } });
}
function wouldFinish(a) {
  const k = Object.assign({}, G.kills); k[a.sp] = (k[a.sp] || 0) + 1;
  return Object.keys(G.L.targets).every(s => (k[s] || 0) >= G.L.targets[s]);
}
function spook(I, exclude, radiusM) {
  G.animals.forEach(a => {
    if (!a.alive || a.fled || a === exclude || a.state === 'flee') return;
    const r = radiusM * pxPerM(a.d); const dx = a.x - I.x, dy = (a.y - a.h / 2) - I.y;
    if (Math.hypot(dx, dy * 2) < r) startFlee(a, I.x); else if (Math.random() < 0.1) startFlee(a, I.x);
  });
}
function startFlee(a, fromX) { a.state = 'flee'; a.dir = a.x >= fromX ? 1 : -1; if (Math.random() < 0.15) a.dir *= -1; a.fleeT = 0; a.st = 99; }
function applyImpact(p) {
  const { I, res } = p;
  if (res && res.a.alive) {
    const a = res.a; a.alive = false; a.deathT = 0; a.hitZone = res.zone;
    sfxImpact((p.d || 100) / 343 * 0.5, true);
    furPuff(I, a);
    G.hits++;
    if (a.prot) { toast(T('protectedHit'), nm(a.def), true); endLevel(false, 'prot'); return; }
    const vital = res.zone !== 'body'; if (vital) G.vitals++;
    const base = res.zone === 'head' ? 250 : res.zone === 'heart' ? 200 : 100;
    const pts = Math.round(base * (1 + a.d / 400));
    G.score += pts;
    if (a.target) G.kills[a.sp] = (G.kills[a.sp] || 0) + 1;
    G.killList.push({ sp: a.sp, zone: res.zone, d: a.d, pts });
    toast(T(res.zone), '+' + pts + '  ·  ' + Math.round(a.d) + T('m'), false);
    buildMissionHud();
    spook(I, a, 35);
    G.animals.forEach(o => { if (o !== a && o.alive && !o.fled && o.sp === a.sp && o.state !== 'flee' && Math.random() < 0.3) startFlee(o, I.x); });
    if (Object.keys(G.L.targets).every(s => G.kills[s] >= G.L.targets[s])) endLevel(true);
  } else {
    sfxImpact((p.d || 200) / 343 * 0.5, false);
    if (zoneAt(G.L, I.x / G.bgW, I.y / G.bgH) || I.y / G.bgH > G.L.zones[0].y0 - 0.01) dustPuff(I, p.d || 200);
    toast(T('miss'), '', true, 0.9);
    spook(I, null, 45);
  }
}
function sampleBg(wx, wy) { const s = G.sample; const x = clamp(wx / G.bgW * s.w | 0, 0, s.w - 1), y = clamp(wy / G.bgH * s.h | 0, 0, s.h - 1), i = (y * s.w + x) * 4; return [s.d[i], s.d[i + 1], s.d[i + 2]]; }
function dustPuff(I, d) {
  const c = sampleBg(I.x, I.y + 2), s = pxPerM(d);
  const col = [Math.min(255, c[0] * 1.15 + 25), Math.min(255, c[1] * 1.1 + 22), Math.min(255, c[2] * 1.05 + 18)];
  for (let i = 0; i < 16; i++) G.parts.push({ x: I.x + gauss() * 0.15 * s, y: I.y, vx: gauss() * 0.9 * s, vy: -rnd(0.6, 2.4) * s, g: 2.2 * s, r: rnd(0.12, 0.35) * s, gr: rnd(0.6, 1.4) * s, life: 0, max: rnd(0.7, 1.4), col, a: 0.55 });
  for (let i = 0; i < 10; i++) G.parts.push({ x: I.x, y: I.y, vx: gauss() * 2.5 * s, vy: -rnd(2, 5) * s, g: 9 * s, r: 0.035 * s, gr: 0, life: 0, max: rnd(0.4, 0.7), col: [c[0] * 0.6, c[1] * 0.6, c[2] * 0.6], a: 0.9 });
}
function furPuff(I, a) {
  const s = pxPerM(a.d), c = [200, 188, 170];
  for (let i = 0; i < 12; i++) G.parts.push({ x: I.x, y: I.y, vx: gauss() * 0.8 * s, vy: gauss() * 0.6 * s - 0.4 * s, g: 0.6 * s, r: rnd(0.04, 0.12) * s, gr: rnd(0.25, 0.5) * s, life: 0, max: rnd(0.5, 0.9), col: c, a: 0.5 });
}
function groundPuff(a) {
  const s = pxPerM(a.d), c = sampleBg(a.x, a.y + 3);
  const col = [Math.min(255, c[0] * 1.15 + 25), Math.min(255, c[1] * 1.1 + 22), Math.min(255, c[2] * 1.05 + 18)];
  for (let i = 0; i < 14; i++) G.parts.push({ x: a.x + rnd(-0.45, 0.45) * a.w, y: a.y, vx: gauss() * 0.6 * s, vy: -rnd(0.3, 1.3) * s, g: 0.8 * s, r: rnd(0.15, 0.4) * s, gr: rnd(0.5, 1.0) * s, life: 0, max: rnd(0.9, 1.6), col, a: 0.4 });
}

/* ---------------- kill cam ---------------- */
function startKillcam(A, I, res, d, tFlight) {
  const Z0 = curZoom();
  const targetScreenH = H * 0.36, Zt = clamp(targetScreenH / res.a.h, Z0 * 1.3, Z0 * 2.6);
  // sharper sprite for the close-up (graded once, at the kill-cam's on-screen size in device pixels)
  const a0 = res.a; if (!a0.canHi) { const im = IMG[anSrc(a0.sp)].im; a0.canHi = gradeInstance(a0, im, a0.z.lit ? G.L.grade.litGrade : G.L.grade, a0.h * Zt * DPR * 1.1); }
  G.kc = { t: 0, A, I, res, d, Z0, Zt, cam0: { x: G.camX, y: G.camY }, fly: 1.25, hold: 1.5, done: false, impacted: false };
  $('#hud').classList.add('kill');
  sfxWhoosh(1.2);
}
function updateKillcam(dt) {
  const k = G.kc; k.t += dt;
  if (!k.impacted && k.t >= k.fly) {
    k.impacted = true; applyImpact({ I: k.I, res: k.res, d: k.d });
  }
  if (k.t >= k.fly + k.hold) {
    G.kc = null; $('#hud').classList.remove('kill'); G.camX = k.cam0.x; G.camY = k.cam0.y; clampCam();
  }
}
function killcamView() {
  const k = G.kc, p = clamp(k.t / k.fly, 0, 1), e = easeInOut(p);
  // bullet path in world: starts below the aim point
  const startY = k.A.y + (H * 0.38) / k.Z0;
  const bx = lerp(k.A.x, k.I.x, e), by = lerp(startY, k.I.y, e) - Math.sin(e * Math.PI) * 0.15 * (H / k.Z0) * 0.3;
  let Z, cx, cy;
  if (p < 1) { Z = lerp(k.Z0, k.Zt, easeOut(p)); const lag = 0.12; const e2 = easeInOut(clamp(p - lag, 0, 1)); cx = lerp(k.A.x, k.I.x, Math.max(e2, e * 0.9)); cy = lerp(k.A.y, k.I.y, Math.max(e2, e * 0.9)); }
  else { const q = clamp((k.t - k.fly) / k.hold, 0, 1); Z = k.Zt * (1 - 0.12 * easeOut(q)); cx = k.I.x; cy = lerp(k.I.y, k.res.a.y - k.res.a.h * 0.45, easeOut(q)); }
  return { Z, cx, cy, bx, by, p };
}

/* ---------------- update ---------------- */
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (screen !== 'play' || !G) return;
  if (!G.paused) update(dt);
  render();
  hudTick();
}
function update(dt) {
  ambTick(dt);
  let wdt = dt;
  if (G.kc) { updateKillcam(dt); const k = G.kc; wdt = k ? (k.impacted ? dt * 0.35 : dt * 0.05) : dt; }
  G.t += wdt;
  G.swayT += dt * (G.holding && G.breath > 0 ? 0.55 : 1);
  if (!G.over) { G.timeLeft -= wdt; if (G.timeLeft <= 0) { G.timeLeft = 0; endLevel(false, 'time'); } }
  // breath
  const bd = upv('breath');
  if (G.exhausted > 0) { G.exhausted -= dt; G.holding = false; }
  if (G.holding && G.scoped && G.exhausted <= 0) {
    G.breath -= dt / bd; G.beatT -= dt; if (G.beatT <= 0) { G.beatT = 0.72; sfxBeat(); }
    if (G.breath <= 0) { G.breath = 0; G.exhausted = 1.8; G.gaspT = 0.45; G.shake = 1; sfxGasp(); setAmbMuffle(false); G.muffleOn = false; }
  } else G.breath = Math.min(1, G.breath + dt * (G.scoped ? 0.28 : 0.6));
  const muf = !!(G.holding && G.scoped && G.exhausted <= 0 && G.breath > 0);
  if (muf !== G.muffleOn) { G.muffleOn = muf; setAmbMuffle(muf); }
  if (G.gaspT > 0) G.gaspT -= dt; G.shake = Math.max(0, G.shake - dt * 2.4);
  G.cycle = Math.max(0, G.cycle - dt); G.recoil = Math.max(0, G.recoil - dt * 3.2); G.flash = Math.max(0, G.flash - dt * 7);
  if (G.magAnim != null) { G.magAnim = Math.min(1, G.magAnim + dt * 4.5); if (G.magAnim >= 1) G.magAnim = null; }
  // pending impacts
  for (let i = G.pending.length - 1; i >= 0; i--) if (G.t >= G.pending[i].at) { const p = G.pending.splice(i, 1)[0]; applyImpact(p); }
  // animals
  const wind = windNow();
  for (const a of G.animals) {
    a.ph += wdt;
    if (!a.alive) {
      if (a.deathT >= 0) { const pT = a.deathT; a.deathT += wdt;
        if (pT < 0.35 && a.deathT >= 0.35) groundPuff(a);
        a.tilt = (a.dir > 0 ? 1 : -1) * 0.18 * easeOut(clamp(a.deathT / 0.6, 0, 1));
        a.sink = a.h * 0.92 * Math.pow(clamp((a.deathT - 0.12) / 0.95, 0, 1), 1.5);
        a.fade = 1 - clamp((a.deathT - 0.9) / 0.8, 0, 1); }
      continue;
    }
    if (a.fled) { a.back -= wdt; if (a.back <= 0) respawn(a); continue; }
    if (a.alert > 0) a.alert -= wdt;
    if (a.fadeIn) { a.fade = Math.min(1, a.fade + wdt * 0.8); if (a.fade >= 1) a.fadeIn = 0; }
    const ppm = pxPerM(a.d);
    if (a.state === 'flee') {
      a.fleeT += wdt; a.x += a.dir * a.def.run * ppm * wdt * 0.55; a.bob = -Math.abs(Math.sin(a.ph * 9)) * a.h * 0.05; a.tilt = Math.sin(a.ph * 9) * 0.03 * a.dir;
      if (a.fleeT > 4 || a.x < -a.w || a.x > G.bgW + a.w || a.x < (a.z.x0 - 0.12) * G.bgW || a.x > (a.z.x1 + 0.12) * G.bgW) { a.fade -= wdt * 1.8; if (a.fade <= 0) { a.fade = 0; a.fled = true; a.back = rnd(7, 12); } }
      continue;
    }
    a.st -= wdt;
    if (a.state === 'idle') { a.bob = 0; a.tilt = 0;
      if (a.st <= 0 && a.alert <= 0) { a.state = 'walk'; a.st = rnd(2, 5); a.dir = Math.random() < .5 ? -1 : 1; } }
    else if (a.state === 'walk') {
      a.x += a.dir * a.def.speed * ppm * wdt; a.bob = -Math.abs(Math.sin(a.ph * 4.2)) * a.h * 0.012; a.tilt = 0;
      if (a.x < a.z.x0 * G.bgW) { a.x = a.z.x0 * G.bgW; a.dir = 1; } if (a.x > a.z.x1 * G.bgW) { a.x = a.z.x1 * G.bgW; a.dir = -1; }
      if (a.st <= 0) { a.state = 'idle'; a.st = rnd(2.5, 7); }
    }
  }
  // particles
  for (let i = G.parts.length - 1; i >= 0; i--) { const p = G.parts[i]; p.life += wdt; if (p.life >= p.max) { G.parts.splice(i, 1); continue; }
    p.vx += wind * 0.02 * pxPerMil() * wdt * 10; p.x += p.vx * wdt; p.y += p.vy * wdt; p.vy += p.g * wdt; p.r += p.gr * wdt; p.vx *= 0.985; }
  // fail: out of ammo
  if (!G.over && G.ammo <= 0 && !G.pending.length && !G.kc && G.cycle <= 0) { G.noAmmoT = (G.noAmmoT || 0) + dt; if (G.noAmmoT > 0.8) endLevel(false, 'ammo'); }
  if (G.over && !G.kc) { G.endT -= dt; if (G.endT <= 0 && !G.shown) { G.shown = true; showResult(); } }
  if (!G.over) followCam(dt);
}
function respawn(a) { // fled animals wander back in somewhere else after a while
  const pref = (G.L.prefer && G.L.prefer[a.sp]) || G.L.zones.map((_, i) => i);
  for (let t = 0; t < 30; t++) {
    const zi = pref[Math.random() * pref.length | 0], z = G.L.zones[zi], nx = rnd(z.x0, z.x1), ny = rnd(z.y0, z.y1);
    if (Math.abs(nx * G.bgW - G.camX) < (W / 2) / curZoom() && t < 25) continue; // prefer off-screen
    const n = makeInstance(a.sp, z, zi, nx, ny); Object.assign(a, n, { alert: 8, state: 'idle', st: rnd(4, 8), fade: 0, fadeIn: 1 }); return;
  }
}
function onFled(a) {
  if (G.over || !a.target) return;
  for (const s of Object.keys(G.L.targets)) {
    const avail = G.animals.filter(o => o.sp === s && o.alive && !o.fled).length;
    if (G.kills[s] + avail < G.L.targets[s]) { endLevel(false, 'fled'); return; }
  }
}
function endLevel(win, reason) {
  if (G.over) return; G.over = true; G.win = win; G.reason = reason; G.endT = win ? 1.8 : 1.6; G.holding = false;
}

/* ---------------- render ---------------- */
const occC = document.createElement('canvas'), occX = occC.getContext('2d');
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  let Z, cx, cy, vcx = W / 2, vcy, kv = null;
  if (G.kc) { kv = killcamView(); Z = kv.Z; cx = kv.cx; cy = kv.cy; vcy = H / 2; }
  else {
    Z = curZoom(); vcy = viewCY();
    if (G.magAnim != null) { const e = easeOut(G.magAnim); Z = baseZoom() * lerp(Math.max(1, G.mag * 0.55), G.mag, e); }
    cx = G.camX; cy = G.camY;
  }
  const left = cx - vcx / Z, top = cy - vcy / Z, vw = W / Z, vh = H / Z;
  ctx.fillStyle = '#0d110f'; ctx.fillRect(0, 0, W, H);
  // background (clip source rect to the image)
  const sx0 = Math.max(0, left), sy0 = Math.max(0, top), sx1 = Math.min(G.bgW, left + vw), sy1 = Math.min(G.bgH, top + vh);
  if (sx1 > sx0 && sy1 > sy0) ctx.drawImage(G.bg, sx0, sy0, sx1 - sx0, sy1 - sy0, (sx0 - left) * Z, (sy0 - top) * Z, (sx1 - sx0) * Z, (sy1 - sy0) * Z);
  const W2S = (x, y) => [(x - left) * Z, (y - top) * Z];
  // animals far → near
  const list = G.animals.filter(a => !a.fled && a.fade > 0).sort((p, q) => q.d - p.d);
  const gr = G.L.grade;
  for (const a of list) {
    const [fx, fy] = W2S(a.x, a.y), sw = a.w * Z, sh = a.h * Z;
    if (fx + sw < -20 || fx - sw > W + 20 || fy - sh > H + 20 || fy + sh * 0.3 < -20) continue;
    // sprite
    const g = animalGeom(a);
    ctx.save(); ctx.globalAlpha = a.fade; ctx.translate(fx, fy + (a.sink + a.bob) * Z + (a.deathT >= 0 ? Math.abs(Math.sin(a.tilt)) * sw * 0.45 : 0)); ctx.rotate(a.tilt); if (g.mir) ctx.scale(-1, 1);
    // slight breathing
    const br = a.alive ? 1 + Math.sin(a.ph * 1.6) * 0.006 : 1; ctx.scale(1, br);
    ctx.drawImage(G.kc && a.canHi ? a.canHi : a.can, -sw / 2, -sh, sw, sh); ctx.restore();
    // foreground ground occlusion (grass blades / snow) over the feet
    drawOcclusion(a, Z, left, top);
    // contact shadow
    const sa = (gr.shadow || 0.4) * a.fade * (a.deathT >= 0 ? 1 - clamp(a.deathT / 0.9, 0, 0.7) : 1);
    if (sa > 0.01) { ctx.save(); ctx.translate(fx + gr.sdx * sw * 0.35, fy - sh * 0.01); ctx.scale(1, 0.1);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, sw * 0.5); rg.addColorStop(0, `rgba(0,0,0,${sa})`); rg.addColorStop(0.55, `rgba(0,0,0,${sa * 0.55})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, sw * 0.5, 0, TAU); ctx.fill(); ctx.restore(); }
  }
  // particles
  for (const p of G.parts) { const [px, py] = W2S(p.x, p.y), r = Math.max(0.6, p.r * Z), al = p.a * (1 - p.life / p.max);
    if (px < -r || px > W + r || py < -r || py > H + r) continue;
    const rg = ctx.createRadialGradient(px, py, 0, px, py, r); rg.addColorStop(0, `rgba(${p.col[0] | 0},${p.col[1] | 0},${p.col[2] | 0},${al})`); rg.addColorStop(1, `rgba(${p.col[0] | 0},${p.col[1] | 0},${p.col[2] | 0},0)`);
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); }
  // bullet in kill cam
  if (kv && kv.p < 1) drawBullet(W2S(kv.bx, kv.by), Z, kv);
  // grain
  if (!grainPat) grainPat = ctx.createPattern(grain, 'repeat');
  ctx.save(); ctx.globalAlpha = G.scoped || kv ? 0.6 : 0.4; ctx.translate(Math.random() * 192 | 0, Math.random() * 192 | 0); ctx.fillStyle = grainPat; ctx.globalCompositeOperation = 'overlay'; ctx.fillRect(-192, -192, W + 384, H + 384); ctx.restore();
  if (kv) { drawLetterbox(kv); return; }
  if (window.__dbgNoScope) {} else if (G.scoped) drawScope(Z); else drawOverview();
  if (!G.kc) drawRadar();
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,236,200,${G.flash * 0.22})`; ctx.fillRect(0, 0, W, H); }
}
function drawRadar() {
  if (!G) return;
  const need = sp => (G.L.targets[sp] || 0) - (G.kills[sp] || 0) > 0;
  const list = G.animals.filter(a => a.alive && !a.fled && a.fade > 0.4 && (a.prot || (a.target && need(a.sp))));
  const rw = Math.min(W * 0.58, 268), rh = 9;
  const rx = (W - rw) / 2, ry = 64;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(rx, ry, rw, rh, 4); else ctx.rect(rx, ry, rw, rh);
  ctx.fill(); ctx.stroke();
  // current view band
  const Z = curZoom(), vx0 = clamp((G.camX - W / 2 / Z) / G.bgW, 0, 1), vx1 = clamp((G.camX + W / 2 / Z) / G.bgW, 0, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(rx + vx0 * rw, ry, Math.max(2, (vx1 - vx0) * rw), rh);
  // aim tick
  const ax = rx + clamp(G.lookX / G.bgW, 0, 1) * rw;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(ax, ry - 2); ctx.lineTo(ax, ry + rh + 2); ctx.stroke();
  for (const a of list) {
    const x = rx + clamp(a.x / G.bgW, 0, 1) * rw, y = ry + rh / 2;
    ctx.fillStyle = a.prot ? 'rgba(90,210,200,0.95)' : 'rgba(242,181,68,0.95)';
    ctx.beginPath();
    if (a.prot) { ctx.moveTo(x, y - 3.2); ctx.lineTo(x + 3.2, y); ctx.lineTo(x, y + 3.2); ctx.lineTo(x - 3.2, y); ctx.closePath(); }
    else ctx.arc(x, y, 2.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // off-screen chevrons for remaining hunt targets
  const homeY = G.scoped ? scopeHome().cy : H / 2;
  for (const a of list) {
    if (a.prot && !need(a.sp)) { /* still hint protected if off-screen */ }
    const sx = (a.x - G.camX) * Z + W / 2, sy = (a.y - a.h * 0.5 - G.camY) * Z + homeY;
    const off = sx < 18 || sx > W - 18 || sy < 18 || sy > H - 18;
    if (!off) continue;
    const cx = clamp(sx, 16, W - 16), cy = clamp(sy, 64, H - 110);
    const dir = Math.atan2(sy - cy, sx - cx) || (sx < W / 2 ? Math.PI : 0);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(sx < 18 ? Math.PI : sx > W - 18 ? 0 : (sy < 64 ? -Math.PI / 2 : Math.PI / 2));
    ctx.fillStyle = a.prot ? 'rgba(90,210,200,0.85)' : 'rgba(242,181,68,0.9)';
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -6.5); ctx.lineTo(-5, 6.5); ctx.closePath(); ctx.fill();
    ctx.restore(); void dir;
  }
}
function drawOcclusion(a, Z, left, top) {
  const occH = a.h * (G.L.grade.occl === 'snow' ? 0.06 : 0.085);
  const below = occH * 0.5 + (a.deathT >= 0 ? a.h * 0.7 : 0);
  const x0 = Math.max(0, a.x - a.w * 0.62), x1 = Math.min(G.bgW, a.x + a.w * 0.62), y0 = a.y - occH, y1 = Math.min(G.bgH, a.y + below);
  if (x1 <= x0) return;
  const k = Z * DPR; // device px per world px
  const DX = Math.floor((x0 - left) * k), DY = Math.floor((y0 - top) * k), rw = Math.ceil((x1 - left) * k) - DX, rh = Math.ceil((y1 - top) * k) - DY;
  if (rw < 2 || rh < 2 || DX > cv.width || DY > cv.height || DX + rw < 0 || DY + rh < 0) return;
  if (tmpC.width < rw || tmpC.height < rh) { tmpC.width = Math.max(tmpC.width, rw); tmpC.height = Math.max(tmpC.height, rh); }
  if (occC.width < rw || occC.height < rh) { occC.width = Math.max(occC.width, rw); occC.height = Math.max(occC.height, rh); }
  const bladesH = (a.y - top) * k - DY;
  occX.clearRect(0, 0, rw, rh); occX.drawImage(a.mask, 0, 0, 256, 53, (a.x - a.w * 0.62 - left) * k - DX, 0, a.w * 1.24 * k, bladesH + 1); occX.fillStyle = '#fff'; occX.fillRect(0, bladesH, rw, rh - bladesH);
  tmpX.clearRect(0, 0, rw, rh); tmpX.globalCompositeOperation = 'source-over';
  tmpX.drawImage(G.bg, left + DX / k, top + DY / k, rw / k, rh / k, 0, 0, rw, rh);
  tmpX.globalCompositeOperation = 'destination-in'; tmpX.drawImage(occC, 0, 0, rw, rh, 0, 0, rw, rh); tmpX.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(tmpC, 0, 0, rw, rh, DX, DY, rw, rh); ctx.restore();
}
function drawBullet([x, y], Z, kv) {
  const k = G.kc; const dx = k.I.x - k.A.x, dy = k.I.y - (k.A.y + (H * 0.38) / k.Z0); const ang = Math.atan2(dy, dx);
  const len = clamp(40 * (Z / k.Z0) * 0.25, 10, 34);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  // trail
  const tg = ctx.createLinearGradient(-len * 9, 0, 0, 0); tg.addColorStop(0, 'rgba(255,255,255,0)'); tg.addColorStop(1, 'rgba(240,240,235,0.55)');
  ctx.strokeStyle = tg; ctx.lineWidth = len * 0.28; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-len * 9, 0); ctx.lineTo(-len * 0.4, 0); ctx.stroke();
  // shock rings
  for (let i = 0; i < 3; i++) { const rr = len * (0.7 + i * 0.6 + (kv.p * 8 % 0.6)); ctx.strokeStyle = `rgba(255,255,255,${0.16 - i * 0.045})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(-len * (0.6 + i * 1.1), 0, len * 0.25, rr * 0.55, 0, 0, TAU); ctx.stroke(); }
  // body
  const bg = ctx.createLinearGradient(0, -len * 0.18, 0, len * 0.18); bg.addColorStop(0, '#f6d58d'); bg.addColorStop(0.45, '#c8892f'); bg.addColorStop(1, '#6b4310');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(len * 0.5, 0); ctx.quadraticCurveTo(len * 0.2, -len * 0.17, -len * 0.25, -len * 0.16); ctx.lineTo(-len * 0.5, -len * 0.14); ctx.lineTo(-len * 0.5, len * 0.14); ctx.lineTo(-len * 0.25, len * 0.16); ctx.quadraticCurveTo(len * 0.2, len * 0.17, len * 0.5, 0); ctx.fill();
  ctx.restore();
}
function drawLetterbox(kv) {
  const bh = Math.round(H * 0.085); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
function drawOverview() {
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  const mx = G.markX, my = G.markY;
  ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(mx, my, 18, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(mx - 26, my); ctx.lineTo(mx - 10, my); ctx.moveTo(mx + 10, my); ctx.lineTo(mx + 26, my);
  ctx.moveTo(mx, my - 26); ctx.lineTo(mx, my - 10); ctx.moveTo(mx, my + 10); ctx.lineTo(mx, my + 26); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(mx, my, 1.8, 0, TAU); ctx.fill();
}
function drawScope(Z) {
  const { cx, cy, r } = scopeGeom();
  const s = swayOffset(); const ox = -s.x * Z * 0.18, oy = -s.y * Z * 0.18;
  // housing
  ctx.save(); ctx.fillStyle = '#030404'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cx, cy, r, 0, TAU, true); ctx.fill('evenodd');
  // exit-pupil shadow (moves with sway) + lens vignette
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
  const vg = ctx.createRadialGradient(cx + ox, cy + oy, r * 0.62, cx + ox, cy + oy, r * 1.04); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.75, 'rgba(0,0,0,0.35)'); vg.addColorStop(1, 'rgba(0,0,0,0.97)');
  ctx.fillStyle = vg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const holding = G.holding && G.breath > 0 && G.exhausted <= 0;
  if (holding) {
    const tun = 0.55 + (1 - G.breath) * 0.22;
    const vg2 = ctx.createRadialGradient(cx, cy, r * 0.22, cx, cy, r * 1.02);
    vg2.addColorStop(0, 'rgba(0,0,0,0)'); vg2.addColorStop(tun, 'rgba(0,10,18,0.16)'); vg2.addColorStop(1, 'rgba(0,0,0,0.78)');
    ctx.fillStyle = vg2; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    const vg3 = ctx.createRadialGradient(cx, cy, r * 0.36, cx, cy, r);
    vg3.addColorStop(0, 'rgba(0,0,0,0)'); vg3.addColorStop(1, 'rgba(16,26,34,0.38)');
    ctx.fillStyle = vg3; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  if (G.gaspT > 0) { ctx.fillStyle = `rgba(0,0,0,${0.18 * clamp(G.gaspT / 0.25, 0, 1)})`; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); }
  // reticle
  const k = 1.4, post = 4.2;
  ctx.strokeStyle = '#050505'; ctx.lineCap = 'butt';
  ctx.lineWidth = k; ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
  ctx.lineWidth = post; ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx - r * 0.62, cy); ctx.moveTo(cx + r * 0.62, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy + r * 0.62); ctx.lineTo(cx, cy + r); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy - r * 0.62); ctx.stroke();
  // mil marks (first focal plane: scale with zoom)
  const m = pxPerMil() * Z; let step = 1; while (m * step < 7) step = step === 1 ? 2 : step === 2 ? 5 : step * 2;
  ctx.lineWidth = 1.2; ctx.fillStyle = '#050505'; ctx.font = '600 9px -apple-system,Roboto,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (let i = step; i * m < r * 0.6; i += step) {
    const big = i % (step * 5) === 0; const L = big ? 7 : 4;
    ctx.beginPath(); ctx.moveTo(cx + i * m, cy - L); ctx.lineTo(cx + i * m, cy + L); ctx.moveTo(cx - i * m, cy - L); ctx.lineTo(cx - i * m, cy + L);
    ctx.moveTo(cx - L, cy + i * m); ctx.lineTo(cx + L, cy + i * m); ctx.moveTo(cx - L * 0.6, cy - i * m); ctx.lineTo(cx + L * 0.6, cy - i * m); ctx.stroke();
    if (big && m * step > 10) ctx.fillText(String(i), cx + 9, cy + i * m);
  }
  // illuminated centre
  ctx.fillStyle = 'rgba(255,60,40,0.95)'; ctx.beginPath(); ctx.arc(cx, cy, 1.6, 0, TAU); ctx.fill();
  // ballistic aim dot (upgrade)
  if (upv('dot')) { const A = aimPoint(), pr = probe(A.x, A.y); if (pr.d) { const b = ballistics(pr.d), pp = pxPerM(pr.d) * Z; const dx = cx - b.drift * pp, dy = cy - b.drop * pp;
      // the dot marks where to hold so the round lands on the reticle point's target: show predicted impact instead
      const ix = cx + b.drift * pp, iy = cy + b.drop * pp; ctx.strokeStyle = 'rgba(255,70,50,0.95)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ix, iy, 3.2, 0, TAU); ctx.stroke(); void dx; void dy; } }
  // lens tint & glint
  const lg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r); lg.addColorStop(0, 'rgba(160,200,255,0.06)'); lg.addColorStop(0.5, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(30,60,40,0.06)');
  ctx.fillStyle = lg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  // ring
  ctx.strokeStyle = 'rgba(40,44,42,1)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, TAU); ctx.stroke();
}

/* ---------------- input ---------------- */
const ptrs = new Map(); let pinch0 = 0, mag0 = 0, tapInfo = null, lastTap = { t: 0, x: 0, y: 0 };
function zoomSteps() { return [2, 3, 4, 6, 8, 10].filter(z => z <= upv('zoom')); }
function setMag(m) { G.mag = clamp(m, 2, maxMag()); clampCam(); clampLook(); }
function screenToWorld(x, y) { const Z = curZoom(), vcy = G.scoped ? viewCY() : H / 2; return { x: G.camX + (x - W / 2) / Z, y: G.camY + (y - vcy) / Z }; }
function setScoped(on, at) {
  if (!G) return; if (on === G.scoped && !at) return;
  if (on) {
    const w = at || markWorld();
    G.lookX = w.x; G.lookY = w.y;
    G.camX = w.x; G.camY = w.y; G.mag = Math.min(G.mag, maxMag());
    G.scoped = true; clampCam(); clampLook();
  } else {
    const w = at || { x: G.lookX, y: G.lookY };
    G.scoped = false; G.lookX = w.x; G.lookY = w.y;
    clampCam();
    syncMarkFromLook();
  }
  G.holding = false; if (on) { G.magAnim = 0; } clampCam();
  if (!on) { setAmbMuffle(false); G.muffleOn = false; }
  $('#hud').classList.toggle('scoped', on);
  if (on && G.hintN++ < 2) hint(T('hintScope'), 3.5);
  sfxUi();
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  audioInit(); if (!G || screen !== 'play' || G.paused || G.kc) return;
  cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) tapInfo = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); mag0 = G.mag; tapInfo = null; }
});
cv.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId) || !G) return; const p = ptrs.get(e.pointerId); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (ptrs.size === 1) {
    if (G.scoped) { const Z = curZoom(), k = scopeSens(); G.lookX += dx / Z * k; G.lookY += dy / Z * k; clampLook(); }
    else panUnscoped(dx, dy);
    if (tapInfo) tapInfo.moved += Math.abs(dx) + Math.abs(dy);
  } else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (G.scoped) setMag(mag0 * d / pinch0); else if (d / pinch0 > 1.35) { const m = screenToWorld((a.x + b.x) / 2, (a.y + b.y) / 2); setScoped(true, m); G.mag = Math.min(4, upv('zoom')); mag0 = G.mag; pinch0 = d; }
  }
});
function ptrEnd(e) {
  if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
  if (tapInfo && ptrs.size === 0 && G && !G.scoped) {
    const now = performance.now();
    if (tapInfo.moved < 10 && now - tapInfo.t < 300) {
      if (now - lastTap.t < 340 && Math.hypot(lastTap.x - e.clientX, lastTap.y - e.clientY) < 40) { setScoped(true, screenToWorld(e.clientX, e.clientY)); lastTap.t = 0; }
      else lastTap = { t: now, x: e.clientX, y: e.clientY };
    }
  }
  tapInfo = null;
}
cv.addEventListener('pointerup', ptrEnd); cv.addEventListener('pointercancel', ptrEnd);
cv.addEventListener('wheel', e => { if (!G || screen !== 'play') return; e.preventDefault();
  if (!G.scoped) { if (e.deltaY < 0) setScoped(true, screenToWorld(e.clientX, e.clientY)); return; }
  setMag(G.mag * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); if (G.mag <= 2.01 && e.deltaY > 0) setScoped(false); }, { passive: false });
window.addEventListener('keydown', e => {
  if (!G || screen !== 'play' || G.paused) return;
  if (e.code === 'Space') { e.preventDefault(); if (G.scoped) fire(); else setScoped(true); }
  else if (e.key === 'Shift') G.holding = true;
  else if (e.key === 'Escape' || e.key === 'e' || e.key === 'E') { if (G.scoped) setScoped(false); }
  else if (e.key === '+' || e.key === '=') zoomBtn(1); else if (e.key === '-') zoomBtn(-1);
});
window.addEventListener('keyup', e => { if (G && e.key === 'Shift') G.holding = false; });
function zoomBtn(dir) { if (!G || !G.scoped) return; const st = zoomSteps(); let i = st.findIndex(z => z >= G.mag - 0.01); if (i < 0) i = st.length - 1;
  if (dir > 0) i = st[i] > G.mag + 0.01 ? i : Math.min(st.length - 1, i + 1); else i = st[i] < G.mag - 0.01 ? i : Math.max(0, i - 1); setMag(st[i]); sfxUi(); }
function hold(el, down, up) {
  el.addEventListener('pointerdown', e => { e.preventDefault(); audioInit(); el.classList.add('down'); down(e); });
  const u = e => { el.classList.remove('down'); up && up(e); };
  el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); el.addEventListener('pointerleave', u);
}
hold($('#bFire'), () => fire());
hold($('#bBreath'), () => { if (G && G.exhausted <= 0) { G.holding = true; G.beatT = 0; } }, () => { if (G) G.holding = false; });
hold($('#bScope'), () => setScoped(true));
hold($('#bExit'), () => setScoped(false));
hold($('#bZin'), () => zoomBtn(1)); hold($('#bZout'), () => zoomBtn(-1));
$('#bPause').addEventListener('click', () => pauseGame());
document.addEventListener('visibilitychange', () => { if (document.hidden && G && screen === 'play' && !G.over) pauseGame(); });
document.addEventListener('gesturestart', e => e.preventDefault());

/* ---------------- HUD ---------------- */
let hintT = 0, toastTimer = 0;
function hint(txt, sec) { const h = $('#hint'); h.textContent = txt; h.style.opacity = 1; clearTimeout(hintT); hintT = setTimeout(() => h.style.opacity = 0, sec * 1000); }
function toast(t1, t2, bad, sec) { const el = $('#toast'); el.querySelector('.t1').textContent = t1; el.querySelector('.t2').textContent = t2 || ''; el.classList.toggle('bad', !!bad); el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), (sec || 1.6) * 1000); }
function buildMissionHud() {
  const m = $('#mission'); let h = '';
  for (const s of Object.keys(G.L.targets)) { const n = G.kills[s] || 0, need = G.L.targets[s];
    h += `<div class="chip ${n >= need ? 'done' : ''}"><img src="${anSrc(s)}" alt=""><span>${Math.min(n, need)}/${need}</span></div>`; }
  for (const s of G.L.protect) h += `<div class="chip prot"><span class="slash"><img src="${anSrc(s)}" alt=""></span></div>`;
  m.innerHTML = h;
}
const hudCache = {};
function setTxt(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
function hudTick() {
  if (!G) return;
  setTxt('#sAmmo span', String(G.ammo));
  const tl = Math.ceil(G.timeLeft); setTxt('#sTime span', Math.floor(tl / 60) + ':' + String(tl % 60).padStart(2, '0'));
  $('#sTime').classList.toggle('warn', tl <= 20); $('#sAmmo').classList.toggle('warn', G.ammo <= 1);
  $('#bFire').classList.toggle('cool', G.cycle > 0 || G.ammo <= 0);
  $('#breathArc').style.strokeDashoffset = String(276.5 * (1 - G.breath));
  $('#breathArc').style.stroke = G.exhausted > 0 ? '#e2533c' : '#9fd3ff';
  setTxt('#zLbl', (Math.round(G.mag * 10) / 10) + 'x');
  if (G.scoped) {
    const g = scopeGeom(); const ro = $('#readout'); const topY = g.cy - g.r - 44;
    const mb = $('#mission').getBoundingClientRect().bottom + 6; const side = topY < mb && innerWidth > innerHeight;
    ro.classList.toggle('side', side); ro.style.top = side ? '' : Math.max(topY, mb) + 'px';
    const A = aimPoint(), pr = probe(A.x, A.y), w = windNow();
    setTxt('#roR', pr.d ? Math.round(pr.d) + ' m' : '—');
    setTxt('#roW', (w < 0 ? '← ' : '→ ') + Math.abs(w).toFixed(1) + ' m/s');
    if (pr.d) { const b = ballistics(pr.d); const cm = v => v < 1 ? Math.round(v * 100) + 'cm' : v.toFixed(2) + 'm';
      setTxt('#roB', T('drop') + ' ' + cm(b.drop) + ' · ' + T('drift') + ' ' + cm(Math.abs(b.drift)) + (b.drift < 0 ? ' ←' : ' →')); $('#roBx').style.display = ''; }
    else $('#roBx').style.display = 'none';
  }
}

/* ---------------- screens ---------------- */
function show(name) {
  screen = name;
  ['title', 'levels', 'gear'].forEach(s => $('#' + s).classList.toggle('on', s === name));
  $('#hud').classList.toggle('on', name === 'play');
  cv.style.display = name === 'play' ? 'block' : 'none';
  if (name !== 'play') { ambStop(); }
  if (name === 'levels') buildLevels();
  if (name === 'gear') buildGear();
  applyI18n();
}
let gearBack = 'title';
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { sfxUi(); show(b.dataset.go === 'back' ? gearBack : b.dataset.go); }));
$('#tPlay').addEventListener('click', () => { audioInit(); sfxUi(); show('levels'); });
$('#tGear').addEventListener('click', () => { audioInit(); sfxUi(); gearBack = 'title'; show('gear'); });
$('#tSet').addEventListener('click', () => { audioInit(); sfxUi(); openSettings(); });
const starSvg = (on, cls) => `<svg viewBox="0 0 24 24" class="${cls || ''}" style="fill:${on ? '#f2b544' : 'rgba(255,255,255,.22)'};filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))"><use href="#i-star"/></svg>`;
function unlocked(i) { return i === 0 || !!(S.lv[LEVELS[i - 1].id] && S.lv[LEVELS[i - 1].id].clear); }
function buildLevels() {
  $('#lgrid').innerHTML = LEVELS.map((L, i) => { const r = S.lv[L.id] || {}, st = r.stars || 0, un = unlocked(i);
    return `<button class="lcard" data-i="${i}" ${un ? '' : 'disabled'}><img src="${bgSrc(L.bg, 1)}" alt="" loading="lazy"><div class="g"></div>
      <div class="num">${String(i + 1).padStart(2, '0')}</div><div class="stars">${[0, 1, 2].map(k => starSvg(k < st)).join('')}</div>
      <div class="meta"><div class="nm">${nm(L)}</div><div class="rg">${S.lang === 'ko' ? L.regionKo : L.regionEn}${r.best ? ' · ' + T('best') + ' ' + fmtC(r.best) : ''}</div></div>
      ${un ? '' : `<div class="lock"><svg><use href="#i-lock"/></svg><span>${T('locked')}</span></div>`}</button>`; }).join('');
  document.querySelectorAll('.lcard').forEach(c => c.addEventListener('click', () => { if (c.disabled) return; sfxUi(); openBrief(+c.dataset.i); }));
}
function modal(html, wide) { $('#mcard').className = 'card' + (wide ? ' wide' : ''); $('#mcard').innerHTML = html; $('#modal').classList.add('on'); applyI18n(); }
function closeModal() { $('#modal').classList.remove('on'); }
function openBrief(i) {
  const L = LEVELS[i];
  const rows = Object.keys(L.targets).map(s => `<div class="mrow"><img src="${anSrc(s)}" alt=""><div class="mn">${nm(SPECIES[s])}</div><div class="mc">× ${L.targets[s]}</div></div>`).join('')
    + L.protect.map(s => `<div class="mrow prot"><img src="${anSrc(s)}" alt=""><div class="mn">${nm(SPECIES[s])}</div><div class="mc">${T('protectLbl')}</div></div>`).join('');
  modal(`<div class="bimg"><img src="${bgSrc(L.bg, 1)}" alt=""><div class="g"></div><div class="tt"><b>${nm(L)}</b><span>${S.lang === 'ko' ? L.regionKo : L.regionEn} · ${S.lang === 'ko' ? L.timeKo : L.timeEn}</span></div></div>
    <div class="sub" style="text-align:left;font-weight:800;color:#fff;font-size:15px" data-t="mission"></div>
    <div class="mlist">${rows}</div>
    <div class="facts"><div class="fact"><small data-t="ammo"></small><b>${L.ammo + weapon().ammo}</b></div><div class="fact"><small data-t="time"></small><b>${Math.floor(L.time / 60)}:${String(L.time % 60).padStart(2, '0')}</b></div><div class="fact"><small data-t="windLbl"></small><b>${L.wind[0]}–${L.wind[1]} m/s</b></div></div>
    <div class="acts"><button class="btn" id="mBack" data-t="back"></button><button class="btn pri" id="mGo" data-t="briefGo"></button></div>`);
  $('#mBack').onclick = () => { sfxUi(); closeModal(); };
  $('#mGo').onclick = () => { audioInit(); sfxUi(); closeModal(); startLevel(i); };
}
function pauseGame() {
  if (!G || G.over) return; G.paused = true; G.holding = false;
  modal(`<h2 data-t="pause"></h2><div class="sub">${nm(G.L)}</div>
    <div class="acts col"><button class="btn pri" id="pRes" data-t="resume"></button><button class="btn" id="pRetry" data-t="retry"></button><button class="btn" id="pQuit" data-t="quit"></button></div>
    <div class="acts"><button class="btn sm" id="pSet" data-t="settings"></button></div>`);
  $('#pRes').onclick = () => { sfxUi(); closeModal(); G.paused = false; last = performance.now(); };
  $('#pRetry').onclick = () => { sfxUi(); closeModal(); startLevel(G.idx); };
  $('#pQuit').onclick = () => { sfxUi(); closeModal(); G = null; show('levels'); };
  $('#pSet').onclick = () => { sfxUi(); openSettings(true); };
}
function showResult() {
  const L = G.L, win = G.win, acc = G.shots ? G.hits / G.shots : 0, kills = G.killList.length;
  let stars = 0; if (win) { stars = 1; if (acc >= 0.7) stars = 2; if (acc >= 0.7 && G.vitals >= Math.ceil(kills * 0.6)) stars = 3; }
  const rec = S.lv[L.id] || {}; let coins = 0, first = false;
  if (win) { coins = Math.round(G.score / 10) + stars * 30; if (!rec.clear) { first = true; coins += 150; } rec.clear = true; rec.stars = Math.max(rec.stars || 0, stars); rec.best = Math.max(rec.best || 0, G.score); }
  else coins = Math.round(G.score / 25);
  S.coins += coins; S.lv[L.id] = rec; save();
  const reason = { time: T('failTime'), ammo: T('failAmmo'), prot: T('protectedHit'), fled: T('failFled') }[G.reason] || '';
  const hasNext = win && G.idx + 1 < LEVELS.length;
  modal(`<h2 style="color:${win ? '#fff' : '#ffb3a6'}">${win ? T('clear') : T('fail')}</h2><div class="sub">${nm(L)}${reason ? ' · ' + reason : ''}</div>
    <div class="bstars">${[0, 1, 2].map(k => starSvg(k < stars, 'st' + k)).join('')}</div>
    <div class="rrows">
      <div class="rr"><span data-t="kills"></span><b>${kills}</b></div>
      <div class="rr"><span data-t="accuracy"></span><b>${Math.round(acc * 100)}% (${G.hits}/${G.shots})</b></div>
      <div class="rr"><span data-t="vitals"></span><b>${G.vitals}</b></div>
      <div class="rr"><span data-t="score"></span><b>${fmtC(G.score)}</b></div>
      <div class="rr"><span data-t="reward"></span><b class="price"><svg class="coin"><use href="#i-coin"/></svg>+${fmtC(coins)}${first ? ' <small style="color:#a9ada3;font-weight:600">(' + T('firstClear') + ' +150)</small>' : ''}</b></div>
    </div>
    <div class="crit">★★ ${T('star2')}<br>★★★ ${T('star3')}</div>
    <div class="acts"><button class="btn" id="rQuit" data-t="quit"></button><button class="btn" id="rGear" data-t="gear"></button><button class="btn ${hasNext ? '' : 'pri'}" id="rRetry" data-t="retry"></button>${hasNext ? '<button class="btn pri" id="rNext" data-t="next"></button>' : ''}</div>`);
  [0, 1, 2].forEach(k => setTimeout(() => { const el = document.querySelector('.bstars .st' + k); if (el) el.classList.add('pop'); if (k < stars) sfxStar(k); }, 250 + k * 280));
  $('#rQuit').onclick = () => { sfxUi(); closeModal(); G = null; show('levels'); };
  $('#rRetry').onclick = () => { sfxUi(); closeModal(); startLevel(G.idx); };
  $('#rGear').onclick = () => { sfxUi(); closeModal(); G = null; gearBack = 'levels'; show('gear'); };
  if (hasNext) $('#rNext').onclick = () => { sfxUi(); closeModal(); const n = G.idx + 1; G = null; show('levels'); openBrief(n); };
}
function buildGear() {
  const maxV = 960, minV = 700;
  $('#wlist').innerHTML = WEAPONS.map(w => { const own = S.owned.includes(w.id), sel = S.weapon === w.id;
    const btn = sel ? `<button class="btn sm" disabled>${T('equipped')}</button>` : own ? `<button class="btn sm" data-eq="${w.id}">${T('equip')}</button>` : `<button class="btn sm pri" data-buy="${w.id}" ${S.coins < w.price ? 'disabled' : ''}><span class="price"><svg class="coin"><use href="#i-coin"/></svg>${fmtC(w.price)}</span></button>`;
    return `<div class="wcard ${sel ? 'sel' : ''}"><div class="wimg"><img src="assets/ui/${w.img}.webp" alt=""></div>
      <div><div class="wn">${nm(w)}</div>
        <div class="stat"><span>${T('velocity')}</span><div class="bar"><i style="width:${Math.round((w.vel - minV) / (maxV - minV) * 80 + 20)}%"></i></div></div>
        <div class="stat"><span>${T('stability')}</span><div class="bar"><i style="width:${Math.round((1.15 - w.stab) / 0.5 * 80 + 20)}%"></i></div></div>
        <div class="stat"><span>${T('mag')}</span><div class="bar"><i style="width:${Math.round(w.ammo / 2 * 80 + 20)}%"></i></div></div></div>
      <div>${btn}</div></div>`; }).join('');
  const fmtU = (k, v) => k === 'zoom' ? v + 'x' : k === 'stab' ? '-' + Math.round((1 - v) * 100) + '%' : k === 'breath' ? v + (S.lang === 'ko' ? '초' : 's') : (v ? 'ON' : 'OFF');
  $('#ulist').innerHTML = Object.keys(UPGRADES).map(k => { const U = UPGRADES[k], lv = S.up[k], mx = lv >= U.levels.length - 1;
    const cost = mx ? 0 : U.cost[lv + 1];
    return `<div class="urow"><div><div class="un">${nm(U)}</div><div class="uv">${fmtU(k, U.levels[lv])}${mx ? '' : ' → <b style="color:#f2b544">' + fmtU(k, U.levels[lv + 1]) + '</b>'}</div>
      <div class="pips">${U.levels.slice(1).map((_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>
      <div>${mx ? `<button class="btn sm" disabled>${T('max')}</button>` : `<button class="btn sm pri" data-up="${k}" ${S.coins < cost ? 'disabled' : ''}><span class="price"><svg class="coin"><use href="#i-coin"/></svg>${fmtC(cost)}</span></button>`}</div></div>`; }).join('');
  document.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => { sfxUi(); S.weapon = b.dataset.eq; save(); buildGear(); });
  document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const w = WEAPONS.find(x => x.id === b.dataset.buy); if (S.coins < w.price) return; S.coins -= w.price; S.owned.push(w.id); S.weapon = w.id; save(); sfxStar(1); buildGear(); applyI18n(); });
  document.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const k = b.dataset.up, U = UPGRADES[k], c = U.cost[S.up[k] + 1]; if (S.coins < c) return; S.coins -= c; S.up[k]++; save(); sfxStar(1); buildGear(); applyI18n(); });
  applyI18n();
}
function openSettings(fromPause) {
  modal(`<h2 data-t="settings"></h2>
    <div class="srow"><span data-t="language"></span><div class="seg"><button data-lang="ko" class="${S.lang === 'ko' ? 'on' : ''}">한국어</button><button data-lang="en" class="${S.lang === 'en' ? 'on' : ''}">English</button></div></div>
    <div class="srow"><span data-t="sound"></span><div class="seg"><button data-snd="1" class="${S.sound ? 'on' : ''}" data-t="on"></button><button data-snd="0" class="${S.sound ? '' : 'on'}" data-t="off"></button></div></div>
    <div class="srow"><span data-t="sensitivity"></span><input type="range" min="0.4" max="1.6" step="0.05" value="${S.sens}" id="sSens"></div>
    <div class="acts"><button class="btn sm" id="sReset" data-t="reset"></button><button class="btn pri" id="sClose" data-t="close"></button></div>`);
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { S.lang = b.dataset.lang; save(); sfxUi(); openSettings(fromPause); if (screen === 'levels') buildLevels(); if (G) buildMissionHud(); });
  document.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { setSound(b.dataset.snd === '1'); sfxUi(); openSettings(fromPause); });
  $('#sSens').oninput = e => { S.sens = +e.target.value; save(); };
  $('#sReset').onclick = () => { if (confirm(T('resetConfirm'))) { const l = S.lang; S = JSON.parse(JSON.stringify(DEF)); S.lang = l; save(); closeModal(); if (G) { G = null; } show('title'); } };
  $('#sClose').onclick = () => { sfxUi(); if (fromPause) pauseGame(); else closeModal(); };
}

/* ---------------- test hooks (local QA only; no network) ---------------- */
window.__wr = {
  get G() { return G; }, S: () => S, start: i => startLevel(i), fire, setScoped, setMag, show, LEVELS, save,
  aimAt(i, zone) { const a = G.animals[i]; const g = animalGeom(a); const z = zone ? a.def[zone] : [0.5, 0.55]; let nx = z[0]; if (g.mir) nx = 1 - nx; const wx = g.left + nx * a.w, wy = g.top + z[1] * a.h; G.lookX = wx; G.lookY = wy; G.camX = wx; G.camY = wy; clampCam(); clampLook(); if (!G.scoped) { G.lookX = wx; G.lookY = wy; syncMarkFromLook(); } },
  compensate() { const A = aimPoint(), pr = probe(A.x, A.y); if (!pr.d) return; const b = ballistics(pr.d), pp = pxPerM(pr.d); const s = swayOffset(); G.lookX -= b.drift * pp + s.x; G.lookY -= b.drop * pp + s.y; G.camX = G.lookX; G.camY = G.lookY; clampCam(); clampLook(); },
  freezeSway(on) { G.freeze = on; },
  plan(i, zone) { // screen point where the reticle should go to hit animal i's zone (with ballistic hold), for the QA bot
    const a = G.animals[i]; if (!a) return null; const g = animalGeom(a); const z = zone ? a.def[zone] : [0.5, 0.55]; let nx = z[0]; if (g.mir) nx = 1 - nx;
    const wx = g.left + nx * a.w, wy = g.top + z[1] * a.h; const b = ballistics(a.d), pp = pxPerM(a.d);
    const hx = wx - b.drift * pp, hy = wy - b.drop * pp; const Z = curZoom();
    const A = aimPoint(); const sg = G.scoped ? scopeGeom() : { cx: G.markX, cy: G.markY };
    return { x: (hx - A.x) * Z + sg.cx, y: (hy - A.y) * Z + sg.cy, rx: sg.cx, ry: sg.cy, k: G.scoped ? scopeSens() : 1, alive: a.alive && !a.fled, sp: a.sp, d: a.d, state: a.state };
  },
};

/* ---------------- boot ---------------- */
resize(); applyI18n(); show('title'); requestAnimationFrame(frame);
// warm the title image for the first level select
LEVELS.forEach(L => loadImg(bgSrc(L.bg, 1)).catch(() => { }));
})();
