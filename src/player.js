// Draws one lesson frame by frame: 3D stage on the left, lesson panel on the right.
import { T, V, PI, rad, clamp, lerp, ease, Contact } from './kit.js';
import { UNITS, strip } from './units.js';
const W = 1920, HH = 1080, SW = 1300, PW = W - SW, F = 'Cairo, "STIX Two Text", sans-serif', FM = '"STIX Two Text", Cairo, serif';

const wrap = (g, s, w) => { let r = wrap0(g, s, w); if (r.length > 1) for (let q = w * .95; q > w * .4; q -= w * .05) { const t = wrap0(g, s, q); if (t.length > r.length) break; r = t; } return r; }; // balanced lines, no orphans
const wrap0 = (g, s, w) => { const o = []; let l = ''; for (const k of s.split(' ')) { const n = l ? l + ' ' + k : k; if (g.measureText(n).width > w && l) { o.push(l); l = k; } else l = n; } if (l) o.push(l); return o; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

// ---- tiny formula typesetter: "r = {N_2|N_1} = {Z_1|Z_2}" ; _x or _(xy) = subscript, ^x = superscript
function fml(g, str, x, y, size, color, draw = true) {
  g.save(); g.direction = 'ltr'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = g.strokeStyle = color; let cx = x;
  const run = (s, sx, sy, sz) => { let p = sx; const re = /([_^])(\([^)]*\)|.)|([^_^]+)/g; let m; while (m = re.exec(s)) { if (m[3] !== undefined) { for (const part of m[3].split(/([A-Za-zαβγδθσστεπΔ]+)/)) { if (!part) continue; g.font = `${/[A-Za-zα-ωΔ]/.test(part) ? 'italic ' : ''}700 ${sz}px ${FM}`; if (draw) g.fillText(part, p, sy); p += g.measureText(part).width; } } else { const q = m[2].replace(/[()]/g, ''); g.font = `700 ${sz * .62}px ${FM}`; if (draw) g.fillText(q, p + 1, sy + (m[1] === '_' ? sz * .2 : -sz * .42)); p += g.measureText(q).width + 3; } } return p - sx; };
  for (const tok of str.split(/(\{[^}]*\})/)) { if (!tok) continue; if (tok[0] === '{') { const [a, b] = tok.slice(1, -1).split('|'), d = draw, z = size * .86; draw = false; const wa = run(a, 0, 0, z), wb = run(b, 0, 0, z); draw = d; const w = Math.max(wa, wb) + 12; if (draw) { run(a, cx + (w - wa) / 2, y - size * .48, z); run(b, cx + (w - wb) / 2, y + size * .62, z); g.fillRect(cx, y - size * .29, w, 3.5); } cx += w + 4; } else cx += run(tok, cx, y, size); }
  g.restore(); return cx - x;
}

export class Player {
  constructor(lesson, tl, canvas) {
    this.L = lesson; this.tl = tl; this.cv = canvas; canvas.width = W; canvas.height = HH; this.g = canvas.getContext('2d', { willReadFrequently: true }); this.u = UNITS[lesson.unit];
    this.gl = document.createElement('canvas'); this.R = new T.WebGLRenderer({ canvas: this.gl, antialias: true, alpha: true, preserveDrawingBuffer: true }); this.R.setSize(SW, HH, false); this.R.setClearColor(0, 0); this.R.toneMapping = T.NoToneMapping;
    this.sc = new T.Scene(); this.cam = new T.PerspectiveCamera(26, SW / HH, .5, 200); this.cam.setViewOffset(SW, HH, 0, 46, SW, HH); this.labels = []; this.bgc = this.background();
    const K = { scene: this.sc, add: (...o) => { this.sc.add(...o); return o[0]; }, group: () => { const g = new T.Group(); this.sc.add(g); return g; }, label: (at, ar, fr, dx, dy, from = 1, to = 99) => { const l = { at, ar, fr, dx, dy, from, to }; this.labels.push(l); return l; }, len: i => tl.steps[i - 1][1] - tl.steps[i - 1][0] };
    const r = lesson.build(K) || (() => { }); this.up = typeof r === 'function' ? r : r.update; this.draw2d = r.draw; this.shadow = new Contact(this.R, this.sc, lesson.floor ?? -2.6, lesson.fsize ?? 16);
  }
  background() {
    const c = document.createElement('canvas'); c.width = SW; c.height = HH; const g = c.getContext('2d'), r = g.createRadialGradient(560, 380, 80, 650, 540, 980); r.addColorStop(0, '#fdfcf9'); r.addColorStop(.6, '#ebe9e4'); r.addColorStop(1, '#cfccc6'); g.fillStyle = r; g.fillRect(0, 0, SW, HH);
    g.strokeStyle = 'rgba(40,60,90,.055)'; g.lineWidth = 1; for (let x = 50.5; x < SW; x += 50) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, HH); g.stroke(); } for (let y = 40.5; y < HH; y += 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(SW, y); g.stroke(); }
    return c;
  }
  time(t) { const S = this.tl.steps, n = S.length; let i = 0; while (i < n && t >= S[i][0]) i++; return { t, i, n, s: k => clamp((t - S[k - 1][0]) / (S[k - 1][1] - S[k - 1][0])), since: k => t - S[k - 1][0], k: (k, d = 0, l = 1) => ease((t - S[k - 1][0] - d) / l), out: k => ease((t - S[k - 1][1] + .5) / .6) }; }
  camera(TT) {
    const S = this.L.steps, c = [...S[0].c]; for (let i = 1; i < S.length; i++) if (S[i].c) { const k = TT.k(i + 1, -.3, 1.7); for (let j = 0; j < 6; j++) c[j] = lerp(c[j], S[i].c[j] ?? 0, k); }
    const drift = this.L.drift ?? 4, az = rad(c[0] + drift * Math.sin(TT.t * .28)), el = rad(c[1] + drift * .25 * Math.sin(TT.t * .21)), d = c[2], tg = V(c[3], c[4], c[5]);
    this.cam.position.set(tg.x + d * Math.cos(el) * Math.sin(az), tg.y + d * Math.sin(el), tg.z + d * Math.cos(el) * Math.cos(az)); this.cam.lookAt(tg); this.cam.updateMatrixWorld();
  }
  frame(t) {
    const TT = this.time(t), g = this.g; this.up(TT); this.camera(TT); this.sc.updateMatrixWorld(true);
    if (t > .2) { this.shadow.render(); this.R.render(this.sc, this.cam); g.drawImage(this.bgc, 0, 0); g.drawImage(this.gl, 0, 0); this.drawLabels(TT); if (this.draw2d) { g.save(); this.draw2d(g, TT, { fml, rr, wrap, F, FM, u: this.u, SW, W, H: HH, PW }); g.restore(); } }
    this.panel(TT); this.subtitle(t); this.quiz(t); this.title(t);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(SW, HH - 8, PW, 8); g.fillStyle = '#ffd23f'; g.fillRect(W - PW * clamp(t / this.tl.total), HH - 8, PW * clamp(t / this.tl.total), 8);
  }
  drawLabels(TT) {
    const g = this.g; for (const l of this.labels) {
      const a = Math.min(TT.k(Math.min(l.from, TT.n), .5 + (l.delay || 0), .5), l.to < TT.n ? 1 - TT.k(l.to + 1, -.2, .4) : 1); if (a < .01) continue;
      let p = typeof l.at === 'function' ? l.at() : l.at; if (p.isObject3D) p = p.getWorldPosition(V()); p = p.clone().project(this.cam); const x = (p.x + 1) / 2 * SW, y = (1 - p.y) / 2 * HH, k = .6 + .4 * a, bx = x + l.dx * k, by = y + l.dy * k;
      g.save(); g.globalAlpha = a; g.font = `700 29px ${F}`; g.direction = /[\u0600-\u06ff]/.test(l.ar) ? 'rtl' : 'ltr'; g.textAlign = 'center'; const w1 = g.measureText(l.ar).width; g.font = `500 20px ${F}`; const w2 = l.fr ? g.measureText(l.fr).width : 0, w = Math.max(w1, w2) + 34, h = l.fr ? 78 : 52; const cx = clamp(bx, w / 2 + 12, SW - w / 2 - 12), cy = clamp(by, h / 2 + 14, 940);
      if (l.dx || l.dy) { g.strokeStyle = '#18202b'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke(); g.fillStyle = this.u.c; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); }
      g.fillStyle = '#fff'; g.shadowColor = 'rgba(20,30,50,.25)'; g.shadowBlur = 14; g.shadowOffsetY = 4; rr(g, cx - w / 2, cy - h / 2, w, h, 12); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#141b26'; g.textBaseline = 'middle'; g.font = `700 29px ${F}`; g.fillText(l.ar, cx, cy + (l.fr ? -13 : 2)); if (l.fr) { g.direction = 'ltr'; g.fillStyle = this.u.c; g.font = `600 20px ${F}`; g.fillText(l.fr, cx, cy + 21); } g.restore();
    }
  }
  panel(TT) {
    const g = this.g, L = this.L, x1 = W - 44, wmax = PW - 88; g.save(); g.fillStyle = this.u.c; g.fillRect(SW, 0, PW, HH); g.fillStyle = this.u.d; g.fillRect(SW, 0, 10, HH);
    g.direction = 'ltr'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(255,255,255,.13)'; g.font = `900 210px ${F}`; g.fillText(String(L.id).padStart(2, '0'), SW + 34, 190);
    g.direction = 'rtl'; g.textAlign = 'right'; g.fillStyle = '#ffd23f'; g.font = `700 27px ${F}`; g.fillText(this.u.name, x1, 74); g.fillStyle = '#fff'; g.font = `900 54px ${F}`; let y = 150; for (const l of wrap(g, L.title, wmax)) { g.fillText(l, x1, y); y += 68; }
    g.direction = 'ltr'; g.fillStyle = 'rgba(255,255,255,.82)'; g.font = `600 26px ${F}`; g.fillText(L.fr, x1, y - 18); y += 34; g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(SW + 44, y - 20, wmax, 2); y += 36;
    g.direction = 'rtl'; L.steps.forEach((s, i) => { if (!s.p) return; const a = TT.k(i + 1, .25, .5); if (a < .01) return; const on = TT.i === i + 1; g.globalAlpha = a * (on ? 1 : .8); g.font = `${on ? 800 : 600} 33px ${F}`; const ls = wrap(g, s.p, wmax - 40); if (on) { g.fillStyle = 'rgba(255,255,255,.14)'; rr(g, SW + 26, y - 40, PW - 52, ls.length * 46 + 18, 14); g.fill(); } g.fillStyle = on ? '#ffd23f' : '#fff'; g.beginPath(); g.arc(x1 - 8, y - 11, 7, 0, 7); g.fill(); g.fillStyle = '#fff'; ls.forEach((l, j) => g.fillText(l, x1 - 32 + (1 - a) * 40, y + j * 46)); y += ls.length * 46 + 26; }); g.globalAlpha = 1;
    const f = L.formula; if (f) { const a = TT.k(f.step, .4, .6); if (a > .01) { g.globalAlpha = a; const lh = f.lines.map(s => s.includes('{') ? 116 : 84), h = lh.reduce((a, b) => a + b, 0) + (f.note ? 58 : 14), y0 = HH - 44 - h; let yy = y0; g.fillStyle = '#fff'; rr(g, SW + 34, y0, PW - 68, h, 18); g.fill(); f.lines.forEach((s, i) => { let z = 48, w = fml(g, s, 0, 0, z, '#000', false); if (w > PW - 110) { z *= (PW - 110) / w; w = PW - 110; } fml(g, s, SW + PW / 2 - w / 2, yy + (lh[i] > 100 ? 72 : 60), z, '#141b26'); yy += lh[i]; }); if (f.note) { g.font = `600 23px ${F}`; g.textAlign = 'center'; g.fillStyle = this.u.c; g.fillText(f.note, SW + PW / 2, y0 + h - 22); } } } g.restore();
  }
  subtitle(t) {
    const S = this.tl.steps, i = S.findIndex(([a, b]) => t >= a && t < b); if (i < 0) return; const a = Math.min(ease((t - S[i][0]) / .3), ease((S[i][1] - t) / .25)), g = this.g; g.save(); g.globalAlpha = a; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 31px ${F}`; const ls = wrap(g, this.L.steps[i].d || strip(this.L.steps[i].s), 1130), w = Math.max(...ls.map(l => g.measureText(l).width)) + 56, h = ls.length * 47 + 20, y0 = HH - 26 - h; g.fillStyle = 'rgba(18,25,37,.88)'; rr(g, SW / 2 - w / 2, y0, w, h, 16); g.fill(); g.fillStyle = '#fff'; ls.forEach((l, j) => g.fillText(l, SW / 2, y0 + 35 + j * 47)); g.restore();
  }
  quiz(t) {
    const { q, a } = this.tl; if (t < q[0]) return; const g = this.g, k = ease((t - q[0]) / .5), L = this.L; g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(18,25,37,.55)'; g.fillRect(0, 0, SW, HH); g.translate(0, (1 - k) * 60); g.fillStyle = '#fff'; g.direction = 'rtl'; g.textAlign = 'center'; g.font = `800 46px ${F}`; const ql = (L.qd || strip(L.q)).split('\n').flatMap(s => wrap(g, s, 960)); g.font = `700 42px ${F}`; const al = wrap(g, strip(L.a), 940), ah = al.length * 66 + 40, h = 150 + ql.length * 72 + ah + 50, y0 = (HH - h) / 2; rr(g, 110, y0, SW - 220, h, 28); g.fill(); g.fillStyle = this.u.c; g.font = `900 34px ${F}`; g.fillText('سؤال للمراجعة', SW / 2, y0 + 72); g.fillStyle = '#141b26'; g.font = `800 46px ${F}`; ql.forEach((l, i) => g.fillText(l, SW / 2, y0 + 150 + i * 72)); const ya = y0 + 130 + ql.length * 72, s = ease((t - a[0]) / .4);
    if (s < .02) { const p = clamp((t - this.tl.think[0]) / (this.tl.think[1] - this.tl.think[0])); g.fillStyle = '#e4e6ea'; rr(g, 330, ya + ah / 2 - 8, SW - 660, 16, 8); g.fill(); g.fillStyle = '#ffc21a'; const w = (SW - 660) * (1 - p); if (w > 16) { rr(g, SW - 330 - w, ya + ah / 2 - 8, w, 16, 8); g.fill(); } } else { g.globalAlpha = k * s; g.fillStyle = this.u.c; rr(g, 150, ya, SW - 300, ah, 18); g.fill(); g.fillStyle = '#fff'; g.font = `700 42px ${F}`; g.direction = /[\u0600-\u06ff]/.test(L.a) ? 'rtl' : 'ltr'; al.forEach((l, i) => g.fillText(l, SW / 2, ya + 66 + i * 66)); } g.restore();
  }
  title(t) {
    const e = this.tl.intro; if (t > e + .1) return; const g = this.g, k = ease((t - (e - .75)) / .75), a = ease(t / .5), L = this.L; g.save(); g.beginPath(); g.rect(0, 0, W * (1 - k), HH); g.clip(); g.fillStyle = this.u.c; g.fillRect(0, 0, W, HH); g.fillStyle = this.u.d; g.beginPath(); g.moveTo(0, 0); g.lineTo(760, 0); g.lineTo(420, HH); g.lineTo(0, HH); g.fill();
    g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23f'; g.font = `900 380px ${F}`; g.fillText(String(L.id).padStart(2, '0'), 300, 545); g.direction = 'rtl'; g.textAlign = 'right'; const x = W - 120 + (1 - a) * 90; g.globalAlpha = a; g.fillStyle = '#ffd23f'; g.font = `700 44px ${F}`; g.fillText('هندسة ميكانيكية  •  ' + this.u.name, x, 300); g.fillStyle = '#fff'; g.font = `900 104px ${F}`; const ls = wrap(g, L.title, 1060); ls.forEach((l, i) => g.fillText(l, x, 460 + i * 132)); g.direction = 'ltr'; g.font = `600 48px ${F}`; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(L.fr, x, 470 + ls.length * 132); g.restore();
  }
}
