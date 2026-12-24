// 3D building blocks shared by every lesson. Shafts run along X; gears are extruded along Z.
import * as T from 'three';
import { HorizontalBlurShader } from 'three/addons/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/addons/shaders/VerticalBlurShader.js';

export { T };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const PI = Math.PI, TAU = Math.PI * 2, rad = d => d * PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = k => { k = clamp(k); return k * k * k * (k * (6 * k - 15) + 10); }; // zero speed and zero acceleration at both ends
/** Spring entrance 0 -> 1 with a small overshoot; k in seconds. */
export const pop = (s, w = 13, d = .42) => { if (s <= 0) return 0; const z = w * Math.sqrt(1 - d * d); return 1 - Math.exp(-d * w * s) * (Math.cos(z * s) + d * w / z * Math.sin(z * s)); };

// ---------- materials: hand painted studio "matcap" spheres ----------
const COL = {
  steel: ['#b9c4cf', 1], dark: ['#59636e', 1], black: ['#2b3037', .6], brass: ['#e0b04a', .9], bronze: ['#c98042', .8],
  blue: ['#2f7de0', .35], sky: ['#74b7f2', .3], orange: ['#f28a2e', .35], red: ['#e0413c', .35], green: ['#35a860', .35],
  yellow: ['#f7c832', .3], purple: ['#8e5bd0', .35], teal: ['#19a39a', .35], white: ['#eef1f4', .2], grey: ['#98a3ae', .3],
  pink: ['#ea6f9c', .3], air: ['#35b6f5', .1], cast: ['#7f95ab', .25], sand: ['#e6cfa4', .2],
};
const texCache = {}, matCache = {};
function matcap(name) {
  if (texCache[name]) return texCache[name];
  const [hex, metal] = COL[name], c = new T.Color(hex).convertLinearToSRGB();
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'), im = g.createImageData(N, N), d = im.data;
  const l = [-.42, .68, .6], h = [-.24, .40, .885];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let x = (i + .5) / N * 2 - 1, y = 1 - (j + .5) / N * 2, r = Math.hypot(x, y);
    if (r > .995) { x *= .995 / r; y *= .995 / r; }
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    const dif = Math.max(0, x * l[0] + y * l[1] + z * l[2]), sp = Math.pow(Math.max(0, x * h[0] + y * h[1] + z * h[2]), 60);
    const band = .5 + .5 * Math.sin(y * 7.5 + 1.1 + x * 1.2);
    let k = .50 + .16 * y + .52 * dif; k = lerp(k, k * (.80 + .36 * band), metal * .75);
    const rim = Math.pow(1 - z, 3) * .16, w = sp * (.25 + .4 * metal) + rim, o = (j * N + i) * 4;
    d[o] = 255 * clamp(c.r * k + w); d[o + 1] = 255 * clamp(c.g * k + w); d[o + 2] = 255 * clamp(c.b * k + w * 1.05); d[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return texCache[name] = t;
}
const FRAG = `uniform vec3 diffuse; uniform float opacity; uniform sampler2D matcap; varying vec3 vNormal;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <color_pars_fragment>
void main() { vec4 diffuseColor = vec4(diffuse, opacity);
#include <map_fragment>
#include <color_fragment>
vec3 n = normalize(vNormal); if (!gl_FrontFacing) n = -n; gl_FragColor = vec4(diffuseColor.rgb * texture2D(matcap, n.xy * .495 + .5).rgb, diffuseColor.a); }`;
const fast = s => { s.fragmentShader = FRAG; }, fastKey = () => 'fast';
function hatchTex(dir) {
  const key = 'h' + dir; if (texCache[key]) return texCache[key];
  const N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); g.strokeStyle = 'rgba(20,26,36,.62)'; g.lineWidth = 7;
  for (let i = -2; i < 4; i++) { g.beginPath(); if (dir > 0) { g.moveTo(i * 64 - 10, N + 10); g.lineTo(i * 64 + N + 10, -10); } else { g.moveTo(i * 64 - 10, -10); g.lineTo(i * 64 + N + 10, N + 10); } g.stroke(); }
  const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2.4, 2.4); t.anisotropy = 2; t.generateMipmaps = true; t.colorSpace = T.NoColorSpace;
  return texCache[key] = t;
}
export function mat(name, { op = 1, hatch = 0, vc = false, front = false } = {}) {
  front = front && op >= 1; const k = [name, op, hatch, vc, front].join(); if (matCache[k]) return matCache[k];
  const m = new T.MeshMatcapMaterial({ matcap: matcap(name), side: front ? T.FrontSide : T.DoubleSide, forceSinglePass: true, transparent: op < 1, opacity: op, vertexColors: vc, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); m.onBeforeCompile = fast; m.customProgramCacheKey = fastKey;
  if (op < 1) m.depthWrite = false;
  if (hatch) m.map = hatchTex(hatch);
  return matCache[k] = m;
}
const lineMat = new T.LineBasicMaterial({ color: 0x18202b, transparent: true, opacity: .55 });
const M = (m, o) => typeof m === 'string' ? mat(m, o) : m;

// ---------- solids ----------
/** Solid of revolution about X. pts = closed half-section [[x, r], ...]. cut = [from, to] angle removed (0 = up, PI/2 = towards viewer). */
export function rev(pts, m, { cut = null, seg = 72, hatch = 1, op = 1, edges = true, sharp = 32 } = {}) {
  const g = new T.Group(); let P = pts.map(p => p.slice()), A = 0;
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; }
  if (A < 0) P.reverse();
  const n = P.length, nor = P.map((a, i) => { const b = P[(i + 1) % n], dx = b[0] - a[0], dr = b[1] - a[1], L = Math.hypot(dx, dr) || 1; return [dr / L, -dx / L]; });
  const cs = Math.cos(rad(sharp)), smooth = nor.map((q, i) => { const p = nor[(i + n - 1) % n]; return q[0] * p[0] + q[1] * p[1] > cs; });
  const vn = (i, f) => { if (!smooth[i]) return nor[f]; const a = nor[(i + n - 1) % n], b = nor[i], x = a[0] + b[0], y = a[1] + b[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
  const body = new T.Mesh(new T.BufferGeometry(), M(m, { op, front: true })), capM = M(m, { op, hatch }), lines = new T.LineSegments(new T.BufferGeometry(), lineMat);
  const shape = new T.Shape(P.map(p => new T.Vector2(p[0], p[1]))), capG = new T.ShapeGeometry(shape);
  const c1 = new T.Mesh(capG, capM), c2 = new T.Mesh(capG, capM); g.add(body, c1, c2); if (edges) g.add(lines);
  g.setCut = (a, b) => {
    if (g._c && Math.abs(g._c[0] - a) + Math.abs(g._c[1] - b) < 1e-4) return; g._c = [a, b];
    const has = b - a > .002, s0 = has ? b : 0, s1 = has ? a + TAU : TAU, S = Math.max(6, Math.round(seg * (s1 - s0) / TAU));
    const pos = [], nr = [], idx = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n]; if (p[1] < 1e-5 && q[1] < 1e-5) continue;
      const na = vn(i, i), nb = vn((i + 1) % n, i), o = pos.length / 3;
      for (let k = 0; k <= S; k++) { const f = s0 + (s1 - s0) * k / S, c = Math.cos(f), s = Math.sin(f); pos.push(p[0], p[1] * c, p[1] * s, q[0], q[1] * c, q[1] * s); nr.push(na[0], na[1] * c, na[1] * s, nb[0], nb[1] * c, nb[1] * s); }
      for (let k = 0; k < S; k++) { const a0 = o + k * 2; idx.push(a0, a0 + 1, a0 + 3, a0, a0 + 3, a0 + 2); }
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nr, 3));
    if (body.material.map) G.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    G.setIndex(idx); body.geometry.dispose(); body.geometry = G;
    c1.visible = c2.visible = has; if (has) { c1.rotation.x = a; c2.rotation.x = b; }
    if (edges) {
      const L = []; for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n];
        if (!smooth[i] && p[1] > .01) for (let k = 0; k < S; k++) { const f = s0 + (s1 - s0) * k / S, h = s0 + (s1 - s0) * (k + 1) / S; L.push(p[0], p[1] * Math.cos(f), p[1] * Math.sin(f), p[0], p[1] * Math.cos(h), p[1] * Math.sin(h)); }
        if (has) for (const f of [a, b]) L.push(p[0], p[1] * Math.cos(f), p[1] * Math.sin(f), q[0], q[1] * Math.cos(f), q[1] * Math.sin(f));
      }
      const E = new T.BufferGeometry(); E.setAttribute('position', new T.Float32BufferAttribute(L, 3)); lines.geometry.dispose(); lines.geometry = E;
    }
  };
  g.setCut(...(cut || [0, 0])); return g;
}
export const Q = [0, PI / 2], H = [0, PI]; // quarter cut, half cut
/** Stepped shaft: list of [length, radius], starts at x0, small chamfers on the ends. */
export function shaftPts(list, x0) {
  const p = [[x0, 0]]; let x = x0; list.forEach(([L, r], i) => {
    const c = .06; if (i === 0) p.push([x, r - c], [x + c, r]); else p.push([x, r]);
    x += L; if (i === list.length - 1) p.push([x - c, r], [x, r - c], [x, 0]); else p.push([x, r]);
  }); return p;
}
export const shaft = (list, x0, m = 'steel', o = {}) => rev(shaftPts(list, x0), m, o);
export const tube = (x0, x1, r0, r1, m, o) => rev([[x0, r0], [x1, r0], [x1, r1], [x0, r1]], m, o);
const withEdges = (geo, m, th = 25) => { const g = new T.Mesh(geo, m); g.add(new T.LineSegments(new T.EdgesGeometry(geo, th), lineMat)); return g; };
export const box = (w, h, d, m, o) => withEdges(new T.BoxGeometry(w, h, d), M(m, { front: true, ...o }));
export const ball = (r, m, o) => new T.Mesh(new T.SphereGeometry(r, 28, 18), M(m, { front: true, ...o }));
/** 2D outline -> plate of thickness b, centred on z = 0 */
export function plate(shape, b, m, { bevel = 0, op = 1, seg = 24, th = 25 } = {}) {
  const g = new T.ExtrudeGeometry(shape, { depth: b - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: seg });
  g.translate(0, 0, -b / 2 + bevel); return withEdges(g, M(m, { op, front: true }), th);
}
export const circlePath = (r, x = 0, y = 0) => { const p = new T.Path(); p.absarc(x, y, r, 0, TAU, true); return p; };
export function boreKey(r, w = 0, h = 0) { // bore with optional keyway at the top
  if (!w) return circlePath(r); const p = new T.Path(), a = Math.asin(w / 2 / r);
  p.moveTo(w / 2, r + h); p.lineTo(w / 2, r * Math.cos(a)); p.absarc(0, 0, r, PI / 2 - a, PI / 2 + a - TAU, true); p.lineTo(-w / 2, r + h); p.closePath(); return p;
}
export const linkShape = (L, r0, r1, h0, h1) => { // connecting-rod outline from (0,0) to (L,0)
  const s = new T.Shape(), a = Math.acos((r0 - r1) / L); s.absarc(0, 0, r0, a, TAU - a, false); s.absarc(L, 0, r1, -a, a, false); s.closePath();
  if (h0) s.holes.push(circlePath(h0)); if (h1) s.holes.push(circlePath(h1, L)); return s;
};

// ---------- gears ----------
const inv = a => Math.tan(a) - a;
function halfAng(z, m, rho, back = .97) { const r = m * z / 2, rb = r * Math.cos(rad(20)); return PI / (2 * z) * back + inv(rad(20)) - (rho > rb ? inv(Math.acos(rb / rho)) : 0); }
export function gearOutline(z, m, { ha = 1, hf = 1.25, back = .97 } = {}) {
  const r = m * z / 2, ra = r + ha * m, rf = r - hf * m, rb = r * Math.cos(rad(20)), P = [], rs = Math.max(rf, rb), n = 6;
  for (let i = 0; i < z; i++) {
    const c = i * TAU / z, e = []; if (rf < rs - 1e-6) e.push([rf, halfAng(z, m, rs, back) * 1.06]);
    for (let k = 0; k <= n; k++) { const q = lerp(rs, ra, k / n); e.push([q, Math.max(.002, halfAng(z, m, q, back))]); }
    e.forEach(([q, a]) => P.push([q * Math.cos(c - a), q * Math.sin(c - a)])); e.reverse().forEach(([q, a]) => P.push([q * Math.cos(c + a), q * Math.sin(c + a)]));
  }
  return P;
}
const toShape = (P, C = T.Shape) => new C(P.map(p => new T.Vector2(p[0], p[1])));
/** Spur gear, first tooth centred on +X. */
export function gear(z, m, b, mt, { bore = .3, key = 0, keyh = 0, web = false, bevel = .03 } = {}) {
  const s = toShape(gearOutline(z, m)); s.holes.push(boreKey(bore, key, keyh));
  const rf = m * z / 2 - 1.25 * m, g = new T.Group();
  if (web && rf - bore > 1) { const w = 5, ro = bore + (rf - bore) * .55, h = (rf - bore) * .2; for (let i = 0; i < w; i++) { const a = (i + .5) * TAU / w + PI / 2; s.holes.push(circlePath(h, ro * Math.cos(a), ro * Math.sin(a))); } }
  g.add(plate(s, b, mt, { bevel, th: 30 })); g.r = m * z / 2; return g;
}
export function ringGear(z, m, b, mt, R) {
  const s = new T.Shape(); s.absarc(0, 0, R, 0, TAU, false); s.holes.push(toShape(gearOutline(z, m, { ha: 1.2, hf: 1, back: 1.03 }).reverse(), T.Path));
  const g = new T.Group(); g.add(plate(s, b, mt, { th: 30, seg: 72 })); g.r = m * z / 2; return g;
}
export function rack(n, m, b, mt, h = .6) {
  const p = PI * m, s = new T.Shape(), t = Math.tan(rad(20)), L = n * p; s.moveTo(-L / 2, -1.25 * m - h); s.lineTo(-L / 2, -1.25 * m);
  for (let i = 0; i < n; i++) { const c = -L / 2 + (i + .5) * p, w = p / 4 * .96; s.lineTo(c - w - 1.25 * m * t, -1.25 * m); s.lineTo(c - w + m * t, m); s.lineTo(c + w - m * t, m); s.lineTo(c + w + 1.25 * m * t, -1.25 * m); }
  s.lineTo(L / 2, -1.25 * m); s.lineTo(L / 2, -1.25 * m - h); s.closePath(); return plate(s, b, mt, { th: 20 });
}
/** Straight bevel gear: apex at the origin, axis +X, pitch half-angle d, face width b. First tooth centred on +Y. */
export function bevelGear(z, m, d, b, mt, { bore = .3, hub = .8 } = {}) {
  const r = m * z / 2, L = r / Math.sin(d), zv = z / Math.cos(d), rv = r / Math.cos(d), rb = rv * Math.cos(rad(20)), n = 5, P = [];
  const half = h => { const q = rv + h, a = PI / (2 * zv) * .96 + inv(rad(20)) - (q > rb ? inv(Math.acos(rb / q)) : 0); return Math.max(.004, a * q / (r + h * Math.cos(d))); };
  for (let i = 0; i < z; i++) { const c = i * TAU / z, e = []; for (let k = 0; k <= n; k++) { const h = lerp(-1.2 * m, m, k / n); e.push([h, half(h)]); } e.forEach(([h, a]) => P.push([h, c - a])); e.reverse().forEach(([h, a]) => P.push([h, c + a])); }
  const pt = ([h, a], s) => { const R = (r + h * Math.cos(d)) * s, x = (L * Math.cos(d) - h * Math.sin(d)) * s; return [x, R * Math.cos(a), R * Math.sin(a)]; };
  const s0 = 1 - b / L, pos = [], N = P.length, tri = (a, b2, c) => pos.push(...a, ...b2, ...c), xb = L * Math.cos(d) + 1.2 * m * Math.sin(d) + .25;
  for (let i = 0; i < N; i++) {
    const p = P[i], q = P[(i + 1) % N], A = pt(p, 1), B = pt(q, 1), C = pt(q, s0), D = pt(p, s0); tri(A, B, C); tri(A, C, D);
    const rr = r * .8, bk = ([, a]) => [xb, rr * Math.cos(a), rr * Math.sin(a)], cn = ([, a]) => [pt(p, s0)[0] + .02, bore * Math.cos(a), bore * Math.sin(a)];
    tri(B, A, bk(p)); tri(B, bk(p), bk(q)); tri(D, C, [L * Math.cos(d) * s0, bore * Math.cos(q[1]), bore * Math.sin(q[1])]); tri(D, [L * Math.cos(d) * s0, bore * Math.cos(q[1]), bore * Math.sin(q[1])], [L * Math.cos(d) * s0, bore * Math.cos(p[1]), bore * Math.sin(p[1])]);
  }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.computeVertexNormals();
  const g = new T.Group(); g.add(withEdges(G, M(mt), 28)); g.add(rev([[xb - .02, bore], [xb - .02, r * .8], [xb, r * .8], [xb, r * .55], [xb + hub, r * .55], [xb + hub, bore]], mt)); g.back = xb + hub; g.r = r; return g;
}

// ---------- threads, springs, rings, bearings ----------
export function thread(x0, x1, R, p, m, { depth = .55, trap = false, seg = 40 } = {}) {
  const h = p * depth, nx = Math.ceil((x1 - x0) / p * 18), G = new T.PlaneGeometry(1, 1, seg, nx), a = G.attributes.position;
  for (let j = 0; j <= nx; j++) for (let i = 0; i <= seg; i++) {
    const x = lerp(x0, x1, j / nx), f = i / seg * TAU; let u = ((x / p - i / seg) % 1 + 1) % 1, k = Math.abs(u - .5) * 2; if (trap) k = clamp((k - .5) * 3.4 + .5);
    const r = R - h * k; a.setXYZ(j * (seg + 1) + i, x, r * Math.cos(f), r * Math.sin(f));
  }
  G.computeVertexNormals(); const g = new T.Group(); g.add(new T.Mesh(G, M(m))); return g;
}
export function spring(R, w, coils, m = 'dark') {
  const g = new T.Mesh(new T.BufferGeometry(), M(m)); g.set = (a, b) => {
    class C extends T.Curve { getPoint(t, o = V()) { const f = t * coils * TAU; return o.set(lerp(a + w, b - w, t), R * Math.cos(f), R * Math.sin(f)); } }
    g.geometry.dispose(); g.geometry = new T.TubeGeometry(new C(), coils * 18, w, 7);
  }; g.set(0, 1); return g;
}
export function circlip(r, w, h = .3, m = 'black') { // external retaining ring, axis X
  const s = new T.Shape(), a = .32; s.absarc(0, 0, r + h, PI / 2 + a, PI / 2 - a + TAU, false); s.absarc(0, 0, r, PI / 2 - a + TAU, PI / 2 + a, true); s.closePath();
  const g = plate(s, w, m), o = new T.Group();
  for (const q of [a, -a]) { const e = new T.Shape(); e.absarc(0, 0, h * .85, 0, TAU, false); e.holes.push(circlePath(h * .32)); const p = plate(e, w, m); const f = PI / 2 + q * 1.35, R = r + h * .85; p.position.set(R * Math.cos(f), R * Math.sin(f), 0); g.add(p); }
  g.rotation.y = PI / 2; o.add(g); return o;
}
export const keyA = (L, w, h, m = 'red') => { const s = new T.Shape(), r = w / 2; s.absarc(L / 2 - r, 0, r, -PI / 2, PI / 2, false); s.absarc(-L / 2 + r, 0, r, PI / 2, PI * 1.5, false); s.closePath(); const p = plate(s, h, m, { bevel: .02 }), g = new T.Group(); p.rotation.x = PI / 2; g.add(p); return g; };
function arcPts(cx, cr, r, a0, a1, n) { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([cx + r * Math.cos(a), cr + r * Math.sin(a)]); } return o; }
/** Deep-groove ball bearing "BC", centred on x = 0. Parts: outer, inner, cage, balls. */
export function bearingBC(d, D, B, { cut = null, n = 9, colors = ['yellow', 'red', 'green'] } = {}) {
  const g = new T.Group(), ri = d / 2, ro = D / 2, rm = (ri + ro) / 2, rb = (ro - ri) * .29, gp = rb * .42, c = .05 * B;
  const a = Math.acos(gp / (rb * 1.03)), br = rb * 1.03;
  g.outer = rev([[-B / 2, ro - c], [-B / 2 + c, ro], [B / 2 - c, ro], [B / 2, ro - c], [B / 2, rm + gp], ...arcPts(0, rm, br, PI / 2 - a, PI / 2 + a, 12), [-B / 2, rm + gp]], colors[0], { cut, hatch: 1 });
  g.inner = rev([[-B / 2, ri + c], [-B / 2 + c, ri], [B / 2 - c, ri], [B / 2, ri + c], [B / 2, rm - gp], ...arcPts(0, rm, br, -PI / 2 + a, -PI / 2 - a, 12), [-B / 2, rm - gp]], colors[1], { cut, hatch: -1 });
  g.balls = new T.Group(); for (let i = 0; i < n; i++) { const b = ball(rb, 'steel'), f = i * TAU / n; b.position.set(0, rm * Math.cos(f), rm * Math.sin(f)); g.balls.add(b); }
  g.cage = tube(-rb * .55, rb * .55, rm - rb * .16, rm + rb * .16, colors[2], { cut: null, edges: true });
  g.add(g.outer, g.inner, g.balls, g.cage); Object.assign(g, { rm, rb, n, ri, ro, B });
  /** spin: balls follow at half speed; those inside the cut window can be hidden except the one lying in the section plane */
  g.spin = f => { g.balls.rotation.x = f; g.cage.rotation.x = f; };
  g.setCut = (x, y) => { g.outer.setCut(x, y); g.inner.setCut(x, y); }; return g;
}
/** Tapered roller bearing "KB", centred on x = 0; big end of the rollers on +X (flip = -1 mirrors it). */
export function bearingKB(d, D, B, { cut = null, n = 13, flip = 1, colors = ['yellow', 'red', 'green'] } = {}) {
  const g = new T.Group(), ri = d / 2, ro = D / 2, rm = (ri + ro) / 2, t = Math.tan(rad(20)), rr = (ro - ri) * .2, L = B * .72, x = p => p.map(([a, b]) => [a * flip, b]);
  const up = q => rm + rr + q * t * 1.25, lo = q => rm - rr + q * t * .72; const l = L / 2;
  g.outer = rev(x([[-B / 2 + B * .02, ro], [B / 2 - B * .12, ro], [B / 2 - B * .12, up(B * .38)], [-B / 2 + B * .02, up(-B * .48)]]), colors[0], { cut, hatch: 1 });
  g.inner = rev(x([[-B / 2 - B * .02, ri], [B / 2 + B * .06, ri], [B / 2 + B * .06, lo(l) + rr * .75], [l + .02, lo(l) + rr * .75], [l + .02, lo(l)], [-l - .02, lo(-l)], [-l - .02, lo(-l) + rr * .3], [-B / 2 - B * .02, lo(-l) + rr * .3]]), colors[1], { cut, hatch: -1 });
  const mid = q => (up(q) + lo(q)) / 2, ax = Math.atan2(mid(l) - mid(-l), L), r1 = (up(l) - lo(l)) / 2 * Math.cos(ax) * .98, r0 = (up(-l) - lo(-l)) / 2 * Math.cos(ax) * .98;
  g.balls = new T.Group(); for (let i = 0; i < n; i++) {
    const o = new T.Group(), b = rev([[-l, 0], [-l, r0], [l, r1], [l, 0]], 'steel', { seg: 22 }); b.rotation.z = ax; if (flip < 0) { b.rotation.y = PI; b.rotation.z = ax; b.rotation.order = 'YZX'; }
    b.position.y = mid(0); o.add(b); o.rotation.x = i * TAU / n; g.balls.add(o);
  }
  g.add(g.outer, g.inner, g.balls); Object.assign(g, { rm, rr, ax, n, ri, ro, B }); g.spin = f => { g.balls.rotation.x = f; };
  g.setCut = (p, q) => { g.outer.setCut(p, q); g.inner.setCut(p, q); }; return g;
}
export function hexBolt(L, r, m = 'dark') { // axis X, head on the -X side, under-head at x = 0
  const g = new T.Group(), s = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; s[i ? 'lineTo' : 'moveTo'](r * 1.9 * Math.cos(a), r * 1.9 * Math.sin(a)); } s.closePath();
  const h = plate(s, r * 1.3, m, { bevel: .03 }); h.rotation.y = PI / 2; h.position.x = -r * .65; g.add(h, tube(0, L, 0, r, m)); return g;
}

// ---------- belts ----------
export function beltPath(r1, r2, a) { // open belt around pulleys at (0,0) and (a,0)
  const b = Math.asin((r2 - r1) / a), l = a * Math.cos(b), w1 = PI - 2 * b, w2 = PI + 2 * b, tot = 2 * l + r1 * w1 + r2 * w2;
  const at = (s, off = 0) => { // returns [x, y, tangent angle]
    s = ((s % tot) + tot) % tot; let a0 = PI / 2 + b;
    if (s < r1 * w1) { const f = a0 + s / r1; return [(r1 + off) * Math.cos(f), (r1 + off) * Math.sin(f), f + PI / 2]; } s -= r1 * w1; const a1 = -PI / 2 - b;
    if (s < l) { const f = a1; const p = [(r1 + off) * Math.cos(f), (r1 + off) * Math.sin(f)], d = [-Math.sin(f), Math.cos(f)]; return [p[0] + d[0] * s, p[1] + d[1] * s, f + PI / 2]; } s -= l;
    if (s < r2 * w2) { const f = a1 + s / r2; return [a + (r2 + off) * Math.cos(f), (r2 + off) * Math.sin(f), f + PI / 2]; } s -= r2 * w2;
    const f = a0, p = [a + (r2 + off) * Math.cos(f), (r2 + off) * Math.sin(f)], d = [-Math.sin(f), Math.cos(f)]; return [p[0] + d[0] * s, p[1] + d[1] * s, f + PI / 2];
  }; return { at, tot };
}
export function belt(r1, r2, a, th, w, m = 'black') {
  const P = beltPath(r1, r2, a), g = new T.Group(), n = 160, out = [], inn = []; for (let i = 0; i < n; i++) { const s = i / n * P.tot; out.push(P.at(s, th)); inn.push(P.at(s, 0)); }
  const s = toShape(out); s.holes.push(toShape(inn.reverse(), T.Path)); g.add(plate(s, w, m, { th: 40 }));
  const k = 22, marks = []; for (let i = 0; i < k; i++) { const b = new T.Mesh(new T.BoxGeometry(.16, .03, w * 1.01), M('yellow')); marks.push(b); g.add(b); }
  g.move = d => marks.forEach((b, i) => { const [x, y, f] = P.at(i / k * P.tot + d, th + .006); b.position.set(x, y, 0); b.rotation.z = f; }); g.move(0); return g;
}

// ---------- arrows ----------
const fm = c => new T.MeshBasicMaterial({ color: c, transparent: true }); // one material each: arrows fade separately
export const RED = '#e02b2b', BLUE = '#1766d6', GREEN = '#12924a', ORANGE = '#f07b13', INK = '#18202b';
export function arrow(color = RED, w = .09, double = false) {
  const g = new T.Group(), m = fm(color), s = new T.Mesh(new T.CylinderGeometry(w, w, 1, 16), m), c = new T.Mesh(new T.ConeGeometry(w * 2.6, w * 6, 20), m), c2 = c.clone(); g.add(s, c); if (double) g.add(c2);
  g.set = (a, b) => { const d = b.clone().sub(a), L = d.length(), h = Math.min(w * 6, L * .6); g.visible = L > .02 && m.opacity > .01; if (L <= .02) return g; g.position.copy(a); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); const s0 = double ? h : 0; s.scale.y = Math.max(.001, L - h - s0); s.position.y = s0 + s.scale.y / 2; c.scale.y = h / (w * 6); c.position.y = L - h / 2; if (double) { c2.position.y = h / 2; c2.rotation.x = PI; c2.scale.y = c.scale.y; } return g; };
  return g;
}
/** Curved arrow around local X axis. sweep in rad, sign = direction. */
export function rotArrow(r, sweep = PI * 1.4, color = ORANGE, w = .07, start = -.6) {
  const g = new T.Group(), m = fm(color), n = Math.abs(sweep), t = new T.Mesh(new T.TorusGeometry(r, w, 10, 60, n - .25), m), i = new T.Group(); t.rotation.z = 0; i.add(t);
  const c = new T.Mesh(new T.ConeGeometry(w * 2.7, w * 6.5, 18), m), f = n - .25; c.position.set(r * Math.cos(f + .1), r * Math.sin(f + .1), 0); c.rotation.z = f + .1; i.add(c); i.rotation.z = start; if (sweep < 0) i.scale.x = -1;
  i.matrixAutoUpdate = true; const o = new T.Group(); o.add(i); o.rotation.y = PI / 2; g.add(o); return g;
}

// ---------- soft contact shadow ----------
export class Contact {
  constructor(R, scene, y, size, dark = 1.5) {
    this.R = R; this.s = scene; const N = 256, opt = { type: T.UnsignedByteType }; this.a = new T.WebGLRenderTarget(N, N, opt); this.b = new T.WebGLRenderTarget(N, N, opt); this.a.texture.generateMipmaps = this.b.texture.generateMipmaps = false;
    const G = new T.PlaneGeometry(size, size); this.plane = new T.Mesh(G, new T.ShaderMaterial({ uniforms: { m: { value: this.a.texture } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D m; varying vec2 u; void main() { vec4 c = texture2D(m, u); if (c.a < .004) discard; gl_FragColor = vec4(.20, .23, .31, c.a * .5); }', transparent: true, depthWrite: false, side: T.DoubleSide })); this.plane.rotation.x = PI / 2; this.plane.position.y = y; this.plane.renderOrder = -1; scene.add(this.plane);
    this.cam = new T.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 0, 5); this.cam.position.y = y; this.cam.rotation.x = PI / 2; scene.add(this.cam);
    this.dm = new T.MeshDepthMaterial(); this.dm.side = T.DoubleSide; this.dm.depthTest = this.dm.depthWrite = false; this.dm.onBeforeCompile = s => { s.uniforms.dk = { value: dark }; s.fragmentShader = 'uniform float dk;\n' + s.fragmentShader.replace('gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );', 'gl_FragColor = vec4( vec3( 0.05,0.07,0.12 ), ( 1.0 - fragCoordZ ) * dk );'); };
    this.q = new T.Mesh(G); this.qs = new T.Scene(); this.qs.add(this.q); this.qc = new T.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, -1, 1);
    this.h = new T.ShaderMaterial(HorizontalBlurShader); this.v = new T.ShaderMaterial(VerticalBlurShader); this.h.depthTest = this.v.depthTest = false;
  }
  blur(k) { const R = this.R, go = (m, from, to) => { this.q.material = m; m.uniforms.tDiffuse.value = from.texture; if (m.uniforms.h) m.uniforms.h.value = k / 256; else m.uniforms.v.value = k / 256; R.setRenderTarget(to); R.clear(); R.render(this.qs, this.qc); }; go(this.h, this.a, this.b); go(this.v, this.b, this.a); }
  render() { const R = this.R; this.plane.visible = false; const vis = []; this.s.traverse(o => { if ((o.isLine || o.noShadow) && o.visible) { vis.push(o); o.visible = false; } }); this.s.overrideMaterial = this.dm; R.setRenderTarget(this.a); R.clear(); R.render(this.s, this.cam); this.s.overrideMaterial = null; this.blur(2.6); this.blur(1.1); R.setRenderTarget(null); vis.forEach(o => o.visible = true); this.plane.visible = true; }
}

/** Thin coloured line on a turning part, so the eye can follow the rotation. */
export function stripe(x0, x1, r, c = 'red', w = .14) { const b = new T.Mesh(new T.BoxGeometry(x1 - x0, .03, w), M(c)); b.position.set((x0 + x1) / 2, r, 0); const g = new T.Group(); g.add(b); return g; }
export const open = (k, ...o) => o.forEach(q => q.setCut(0, PI / 2 * k)), openH = (k, ...o) => o.forEach(q => q.setCut(PI / 2 - PI / 2 * k, PI / 2 + PI / 2 * k));
export const fade = (o, k) => { o.visible = k > .01; o.traverse(q => { if (q.material && q.material.isMeshBasicMaterial) q.material.opacity = k; }); };
export const glow = t => .5 + .5 * Math.sin(t * 5);
// matcap and line materials are shared between parts: copy them first (arrows own theirs)
export const onTop = o => { o.traverse(q => { if (q.material) { if (!q.material.isMeshBasicMaterial) { const m = q.material.clone(); if (m.isMeshMatcapMaterial) { m.onBeforeCompile = fast; m.customProgramCacheKey = fastKey; } q.material = m; } q.material.depthTest = false; q.renderOrder = 9; } }); return o; };

// ---------- parts for resistance of materials ----------
/** Deformable solid: every vertex goes through fn(x, y, z) -> [x, y, z]; col(x, y, z) -> [r, g, b] tints it. */
export function defo(geo, m, lines = []) {
  const base = geo.attributes.position.array.slice(), n = base.length / 3; geo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const g = new T.Group(), me = new T.Mesh(geo, mat(m, { vc: true })); g.add(me);
  const L = []; for (const l of lines) for (let i = 0; i < l.length - 1; i++) L.push(...l[i], ...l[i + 1]); const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(L.slice(), 3)); const ls = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x141b26 })); g.add(ls); ls.frustumCulled = me.frustumCulled = false;
  g.set = (fn, col) => { const p = geo.attributes.position.array, c = geo.attributes.color.array; for (let i = 0; i < n; i++) { const a = base[i * 3], b = base[i * 3 + 1], d = base[i * 3 + 2], q = fn(a, b, d); p[i * 3] = q[0]; p[i * 3 + 1] = q[1]; p[i * 3 + 2] = q[2]; const w = col ? col(a, b, d) : [1, 1, 1]; c[i * 3] = w[0]; c[i * 3 + 1] = w[1]; c[i * 3 + 2] = w[2]; } geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); const lp = lg.attributes.position.array; for (let i = 0; i < L.length; i += 3) { const q = fn(L[i], L[i + 1], L[i + 2]); lp[i] = q[0]; lp[i + 1] = q[1]; lp[i + 2] = q[2]; } lg.attributes.position.needsUpdate = true; };
  return g;
}
/** Bar along X with a surface grid. */
export function rod(L, r, nx = 90, seg = 48, { rings = 12, longs = 12, hemi = false } = {}) {
  const geo = new T.CylinderGeometry(r, r, L, seg, nx); geo.rotateZ(-PI / 2); geo.rotateX(PI); const ln = [], R = r * 1.004;
  for (let i = 1; i < rings; i++) { const x = -L / 2 + L * i / rings, l = []; for (let k = 0; k <= 48; k++) l.push([x, R * Math.cos(k * TAU / 48), R * Math.sin(k * TAU / 48)]); ln.push(l); }
  for (let i = 0; i < longs; i++) { const f = i * TAU / longs, l = []; for (let k = 0; k <= 60; k++) l.push([-L / 2 + L * k / 60, R * Math.cos(f), R * Math.sin(f)]); ln.push(l); } return [geo, ln];
}
export function beam(L, h, b, nx = 80, { cols = 16, rows = 4 } = {}) {
  const geo = new T.BoxGeometry(L, h, b, nx, 10, 4), ln = [], z = b / 2 + .004; for (let i = 0; i <= cols; i++) { const x = -L / 2 + L * i / cols; ln.push([[x, -h / 2, z], [x, h / 2, z], [x, h / 2, -z]]); } for (let j = 0; j <= rows; j++) { const l = []; for (let k = 0; k <= nx; k++) l.push([-L / 2 + L * k / nx, -h / 2 + h * j / rows, z]); ln.push(l); } return [geo, ln];
}
/** hatched section: extruded 2D shape whose front face carries the section hatching */
export function sect(shape, d, m, hatch = 1) { const g = new T.Group(); g.add(plate(shape, d, m)); const f = new T.Mesh(new T.ShapeGeometry(shape), mat(m, { hatch })); f.position.z = d / 2 + .004; g.add(f); return g; }
/** surface r = fn(phi, x) around X */
export function lathe2(x0, x1, nx, seg, fn, m) { const G = new T.PlaneGeometry(1, 1, seg, nx), a = G.attributes.position; for (let j = 0; j <= nx; j++) for (let i = 0; i <= seg; i++) { const x = lerp(x0, x1, j / nx), f = i / seg * TAU, r = fn(f, x); a.setXYZ(j * (seg + 1) + i, x, r * Math.cos(f), r * Math.sin(f)); } G.computeVertexNormals(); return new T.Mesh(G, M(m)); }
