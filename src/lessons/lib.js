// Pieces shared by several lesson files: pneumatic parts, 2D symbols, small helpers.
import { T, V, PI, TAU, H, clamp, lerp, ease, rev, tube, shaft, box, ball, plate, sect, mat, spring, stripe, lathe2, rotArrow, openH, onTop, circlePath, INK, ORANGE, gear, gearOutline, beltPath, boreKey } from '../kit.js';

// ---------- shared pieces ----------
/** Pneumatic cylinder along X, half cut. ports = x positions, up = +1 (on top) or -1 (below). */
export function Cyl(P, { x0, x1, y = 0, r = 1.05, rr = .34, rod = 5.2, spr = 0, ports = [], up = 1, cut = H }) {
  const g = new T.Group(); g.position.y = y; P.add(g); const w = r * .15, R = r + w, hp = r * .2;
  const bar = tube(x0, x1, r, R, 'blue', { cut }), cl = tube(x0 - .35, x0, 0, R * 1.08, 'dark', { cut }), cr = tube(x1, x1 + .42, rr + .015, R * 1.08, 'dark', { cut }); g.add(bar, cl, cr);
  const p = new T.Group(); p.add(rev([[-hp, 0], [-hp, r - .015], [hp, r - .015], [hp, 0]], 'red'), tube(-.06, .06, r - .05, r + .004, 'black', { edges: false }), shaft([[rod, rr]], hp), tube(hp + rod - .05, hp + rod + .3, 0, rr * 1.6, 'orange')); g.add(p);
  const s = spr ? spring(r * .72, r * .065, spr, 'dark') : null; if (s) g.add(s);
  const aL = tube(0, 1, 0, r - .03, 'air', { op: .45, edges: false }), aR = tube(0, 1, rr + .01, r - .03, 'air', { op: .45, edges: false }); aL.children[0].noShadow = aR.children[0].noShadow = true; g.add(aL, aR);
  const nz = ports.map(x => { const n = tube(0, .45, .12, .22, 'brass'); n.rotation.z = up * PI / 2; n.position.set(x, up * R * .99, 0); const h = new T.Mesh(new T.PlaneGeometry(.22, w * 1.05), mat('air')); h.position.set(x, up * (r + w / 2), .012); g.add(n, h); return h; });
  const o = { g, p, R, hp, bar, end: () => p.position.x + hp + rod + .3, cutTo: k => { openH(k, bar, cl, cr); nz.forEach(h => h.visible = k > .9); if (k < .02) [bar, cl, cr].forEach(q => q.setCut(0, 0)); } };
  o.set = (x, L = 0, Rr = 0) => { p.position.x = x; if (s) s.set(x + hp, x1); const a = x - hp - x0, b = x1 - x - hp; aL.visible = L > .02; aL.position.x = x0; aL.scale.set(Math.max(.01, a), L, L); aR.visible = Rr > .02; aR.position.x = x + hp; aR.scale.set(Math.max(.01, b), 1, 1); }; return o;
}
/** Air bubbles running along a polyline. */
export function stream(P, n = 14, r = .085, m = 'air') {
  const b = Array.from({ length: n }, () => { const q = ball(r, m); q.noShadow = true; P.add(q); return q; });
  return (pts, dist, k = 1) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); const tot = L[L.length - 1]; b.forEach((q, i) => { q.visible = k > .02 && tot > .05; if (!q.visible) return; const s = ((i / n * tot + dist) % tot + tot) % tot; let j = 1; while (j < L.length - 1 && L[j] < s) j++; q.position.lerpVectors(pts[j - 1], pts[j], (s - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1])); q.scale.setScalar(Math.max(.01, k * Math.min(1, s / .25, (tot - s) / .25))); }); };
}
/** Pipe drawn twice: blue when it carries compressed air, grey otherwise. */
export function pipe(P, pts, r = .13) {
  const mk = m => { const g = new T.Group(); pts.forEach((p, i) => { const e = ball(r, m); e.position.copy(p); if (i && i < pts.length - 1) g.add(e); if (i) { const d = p.clone().sub(pts[i - 1]), c = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 20), mat(m)); c.position.copy(p).add(pts[i - 1]).multiplyScalar(.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(c); } }); P.add(g); return g; };
  const a = mk('air'), b = mk('grey'); return on => { a.visible = on; b.visible = !on; };
}
export const poly = p => { const s = new T.Shape(); p.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return s; };
/** Valve body cut along its axis: hatched polygons + dark bottom of the bore. */
export function valve(P, polys, x0, x1, h, d = 1.2) { const g = new T.Group(); polys.forEach(p => { const s = sect(poly(p), d, 'cast'); s.position.z = -d / 2; g.add(s); }); const b = box(x1 - x0, 2 * h, .2, 'dark'); b.position.set((x0 + x1) / 2, 0, -d - .02); g.add(b); P.add(g); return g; }
export const spool = (list, m = 'orange') => { const g = new T.Group(); list.forEach(([a, b, r, c]) => g.add(tube(a, b, 0, r, c || m))); return g; };

// ---------- 2D normalised symbols ----------
export const card = (c, U, x, y, w, h, k, tt) => { c.globalAlpha = k; c.shadowColor = 'rgba(20,30,50,.25)'; c.shadowBlur = 16; c.fillStyle = '#fff'; U.rr(c, x, y, w, h, 16); c.fill(); c.shadowColor = 'transparent'; if (tt) { c.fillStyle = U.u.c; c.font = `800 25px ${U.F}`; c.direction = 'rtl'; c.textAlign = 'right'; c.fillText(tt, x + w - 20, y + 36); } c.strokeStyle = c.fillStyle = INK; c.lineWidth = 4; c.lineJoin = c.lineCap = 'round'; };
export const ln = (c, ...p) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); };
export const arr = (c, x0, y0, x1, y1) => { ln(c, [x0, y0], [x1, y1]); const a = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - 17 * Math.cos(a - .42), y1 - 17 * Math.sin(a - .42)); c.lineTo(x1 - 17 * Math.cos(a + .42), y1 - 17 * Math.sin(a + .42)); c.closePath(); c.fill(); };
export const tee = (c, x, y, s = -1) => { ln(c, [x, y], [x, y + 22 * s]); ln(c, [x - 11, y + 22 * s], [x + 11, y + 22 * s]); };
export const txt = (c, U, s, x, y, z = 24) => { c.font = `700 ${z}px ${U.F}`; c.direction = 'ltr'; c.textAlign = 'center'; c.fillText(s, x, y); };
export const src = (c, x, y) => { ln(c, [x, y], [x, y + 16]); c.beginPath(); c.arc(x, y + 25, 9, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y + 25, 3.5, 0, 7); c.fill(); }; // supply
export const exh = (c, x, y) => { ln(c, [x, y], [x, y + 14]); ln(c, [x - 10, y + 14], [x + 10, y + 14], [x, y + 32], [x - 10, y + 14]); }; // exhaust
export const zig = (c, x0, x1, y, h, n) => { const p = [[x0, y]]; for (let i = 0; i < n; i++) p.push([x0 + (x1 - x0) * (i + .5) / n, y + (i % 2 ? h : -h)]); p.push([x1, y]); ln(c, ...p); };
export const symCyl = (c, x, y, sp) => { c.strokeRect(x, y, 230, 84); ln(c, [x + 44, y], [x + 44, y + 84]); ln(c, [x + 56, y], [x + 56, y + 84]); ln(c, [x + 56, y + 42], [x + 290, y + 42]); if (sp) zig(c, x + 58, x + 228, y + 42, 26, 9); ln(c, [x + 18, y + 84], [x + 18, y + 108]); if (!sp) ln(c, [x + 212, y + 84], [x + 212, y + 108]); };


// ---------- parts seen from the front ----------
/** Curved arrow in the XY plane, for gears seen from the front. dir = +1 anticlockwise */
export const spinArrow = (r, dir, c = ORANGE, w = .08, start = .5, sw = PI * .8) => { const g = new T.Group(), a = rotArrow(r, sw, c, w, start); a.children[0].rotation.y = 0; if (dir < 0) a.children[0].scale.x = -1; g.add(a); return g; };
export const axle = (r, L, m = 'steel') => { const s = new T.Shape(); s.absarc(0, 0, r, 0, TAU, false); return plate(s, L, m, { seg: 40, bevel: .04 }); };
export const dot = (r, a, z, c = 'white', s = .13) => { const b = new T.Mesh(new T.CylinderGeometry(s, s, .04, 24), mat(c)); b.rotation.x = PI / 2; b.position.set(r * Math.cos(a), r * Math.sin(a), z); return b; };
export const dashed = (r, z, c = '#18202b', n = 40) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const t = new T.Mesh(new T.TorusGeometry(r, .022, 6, 8, TAU / n * .6), new T.MeshBasicMaterial({ color: c, transparent: true })); t.rotation.z = i * TAU / n; t.position.z = z; g.add(t); } return onTop(g); };


// ---------- added for lessons 31-80 ----------
/** turn a part built along X so that it stands along Y (its +X end points up) */
export const up = o => { o.rotation.z = PI / 2; const g = new T.Group(); g.add(o); return g; };
export const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
export const grp = (...o) => { const g = new T.Group(); if (o.length) g.add(...o); return g; };
/** prism whose section (drawn in the ZY plane) runs along X */
export const alongX = (shape, L, m, o) => { const p = plate(shape, L, m, o); p.rotation.y = PI / 2; return grp(p); };
export const rectS = (w, h, r = 0) => { const s = new T.Shape(), x = w / 2, y = h / 2; if (!r) { s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); return s; } s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
export const circS = (r, h = 0) => { const s = new T.Shape(); s.absarc(0, 0, r, 0, TAU, false); if (h) s.holes.push(circlePath(h)); return s; };
export const hexS = (r, h = 0) => { const s = new T.Shape(); for (let i = 0; i < 6; i++) s[i ? 'lineTo' : 'moveTo'](r * Math.cos(i * PI / 3), r * Math.sin(i * PI / 3)); s.closePath(); if (h) s.holes.push(circlePath(h)); return s; };
/** rounded card with a caption and a big value; k = 0..1 entrance */
export const num = (c, U, x, y, w, lab, v, k = 1, col = U.u.c, z = 46) => { if (k < .02) return; c.save(); c.translate(x + w / 2, y + 56); c.scale(k, k); c.globalAlpha = Math.min(1, k * 1.5); c.shadowColor = 'rgba(20,30,50,.3)'; c.shadowBlur = 16; c.fillStyle = col; U.rr(c, -w / 2, -56, w, 112, 18); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.direction = 'rtl'; c.font = `700 26px ${U.F}`; c.fillText(lab, 0, -18); c.direction = /[\u0600-\u06ff]/.test(v) ? 'rtl' : 'ltr'; c.font = `900 ${z}px ${U.F}`; c.fillText(v, 0, 35); c.restore(); };
/** big verdict badge: ok = tick, otherwise a cross */
export const verdict = (c, x, y, r, k, ok) => { if (k < .02) return; c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = ok ? '#35a860' : '#e0413c'; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 14; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#fff'; c.lineWidth = r * .2; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (ok) { c.moveTo(-r * .42, r * .02); c.lineTo(-r * .1, r * .34); c.lineTo(r * .46, -r * .32); } else { c.moveTo(-r * .32, -r * .32); c.lineTo(r * .32, r * .32); c.moveTo(r * .32, -r * .32); c.lineTo(-r * .32, r * .32); } c.stroke(); c.restore(); };
/** right-to-left caption on a card */
export const cap = (c, U, s, x, y, z = 26, al = 'center', w = 700) => { c.font = `${w} ${z}px ${U.F}`; c.direction = /[\u0600-\u06ff]/.test(s) ? 'rtl' : 'ltr'; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); };
export const seg2 = (c, col, w, ...p) => { c.save(); c.strokeStyle = col; c.lineWidth = w; ln(c, ...p); c.restore(); };
/** axes of a small graph; returns a mapper from (0..1, 0..1) to pixels */
export const axes = (c, U, x, y, w, h, xl, yl) => { c.lineWidth = 4; arr(c, x, y + h, x + w + 26, y + h); arr(c, x, y + h, x, y - 26); cap(c, U, xl, x + w + 14, y + h + 34, 24); cap(c, U, yl, x + 14, y - 20, 24, 'left'); return (a, b) => [x + a * w, y + h - b * h]; };
/** twist drill along +X, tip at x = 0 */
export const drill = (r, L, m = 'steel') => lathe2(0, L, 150, 40, (f, x) => { const c = .5 + .5 * Math.cos(2 * (f - x * 1.15 / r)), k = clamp((c - .3) / .35); return Math.min(r * .97 * (1 - .42 * (1 - k * k * (3 - 2 * k))), .02 + x / .6); }, m);
export const chipsOf = (P, n = 12, m = 'brass', r = .11) => Array.from({ length: n }, (_, i) => { const c = new T.Mesh(new T.TorusGeometry(r, r * .25, 6, 14, 4.6), mat(m)); c.userData = [i / n, Math.sin(i * 7.3), Math.cos(i * 4.1)]; P.add(c); return c; });
/** chips flying away from point p (vector) with main direction d */
export const flyChips = (chips, t, on, p, d, sp = 1) => chips.forEach((c, i) => { const [o, a, b] = c.userData, q = (t * .95 + o) % 1; c.visible = on; if (!on) return; c.position.set(p.x + d.x * q * (1 + .4 * a) + .5 * b * q * sp, p.y + d.y * q * (1 + .3 * b) - q * q * 2.4, p.z + d.z * q * (1 + .4 * b) + .5 * a * q * sp); c.rotation.set(q * 9 + i, q * 7, i); });
export const wave = (t, w = 4, a = .12) => a * Math.sin(t * w); // small breathing motion of arrows

/** rotation of wheel 2 that meshes with wheel 1 (rotation a1), centre 2 seen from centre 1 in direction f */
export const meshA = (a1, f, z1, z2) => f + PI + PI / z2 - (a1 - f) * z1 / z2;
/** gear around X; its first tooth points to +Y (angles counted from +Y towards +Z) */
export const gx = (z, m, b, mt, o) => { const g = gear(z, m, b, mt, o); g.rotation.set(0, PI / 2, PI / 2); const q = grp(g); q.r = z * m / 2; return q; };
/** helical gear, axis Z, helix angle beta (sign = hand) */
export function helical(z, m, b, mt, beta, { bore = .3, ns = 6 } = {}) {
  const P = gearOutline(z, m), N = P.length, tw = b * Math.tan(beta) / (z * m / 2), pos = [], pt = (i, j) => { const f = tw * (j / ns - .5), [x, y] = P[i % N]; return [x * Math.cos(f) - y * Math.sin(f), x * Math.sin(f) + y * Math.cos(f), b * (j / ns - .5)]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < ns; j++) { const A = pt(i, j), B = pt(i + 1, j), C = pt(i + 1, j + 1), D = pt(i, j + 1); pos.push(...A, ...B, ...C, ...A, ...C, ...D); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.computeVertexNormals(); const g = new T.Group(), M = mat(mt); g.add(new T.Mesh(G, M));
  const e = new T.LineSegments(new T.EdgesGeometry(G, 28), new T.LineBasicMaterial({ color: 0x141b26 })); g.add(e); const s = poly(P); s.holes.push(boreKey(bore)); const cg = new T.ShapeGeometry(s); [1, -1].forEach(d => { const c = new T.Mesh(cg, M); c.position.z = d * b / 2; c.rotation.z = d * tw / 2; g.add(c); }); g.r = z * m / 2; return g;
}
/** centre distance close to a for which the belt or chain holds a whole number of pitches */
export function fitA(r1, r2, a, p) { const n = Math.round(beltPath(r1, r2, a).tot / p); let lo = a - p, hi = a + p; for (let i = 0; i < 50; i++) { const q = (lo + hi) / 2; if (beltPath(r1, r2, q).tot < n * p) lo = q; else hi = q; } return { a: (lo + hi) / 2, n }; }
/** rotations of the two wheels (gap at angle 0) when the belt has moved by d */
export function beltRot(r1, r2, a, d) { const b = Math.asin((r2 - r1) / a); return [PI / 2 + b + d / r1, -PI / 2 - b + (d - r1 * (PI - 2 * b) - a * Math.cos(b)) / r2]; }
/** running integral of a speed law (table grows with t, always the same result for the same t) */
export const integ = (f, h = 1 / 120) => { const A = [0]; return t => { t = Math.max(0, t); const n = Math.floor(t / h) + 2; while (A.length < n + 1) { const i = A.length; A.push(A[i - 1] + h * (f((i - 1) * h) + f(i * h)) / 2); } const i = Math.floor(t / h), k = t / h - i; return A[i] * (1 - k) + A[i + 1] * k; }; };
/** round dial with a needle, v = 0..1 */
export const gauge = (c, U, x, y, r, v, lab, k = 1, col = '#e0413c', val = '') => { if (k < .02) return; c.save(); c.translate(x, y); c.scale(k, k); c.shadowColor = 'rgba(20,30,50,.3)'; c.shadowBlur = 16; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.shadowColor = 'transparent'; const a0 = PI * .8, a1 = PI * 2.2; c.lineWidth = r * .15; c.lineCap = 'round'; c.strokeStyle = '#e3e6ea'; c.beginPath(); c.arc(0, 0, r * .78, a0, a1); c.stroke(); c.strokeStyle = col; c.beginPath(); c.arc(0, 0, r * .78, a0, lerp(a0, a1, Math.max(.001, clamp(v)))); c.stroke(); const f = lerp(a0, a1, clamp(v)); c.strokeStyle = INK; c.lineWidth = r * .07; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * .6 * Math.cos(f), r * .6 * Math.sin(f)); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r * .1, 0, 7); c.fill(); cap(c, U, lab, 0, r * .62, r * .24); if (val) { c.font = `900 ${r * .27}px ${U.F}`; c.direction = 'ltr'; c.fillText(val, 0, r * .36); } c.restore(); };
/** pie slice of a ring */
export const sector = (r0, r1, a0, a1) => { const s = new T.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath(); return s; };
/** put an object in the frame (u along its X, v along its Y) at p */
export const frame3 = (o, p, u, v) => { const w = u.clone().cross(v), M = new T.Matrix4().makeBasis(u, v, w); o.position.copy(p); o.quaternion.setFromRotationMatrix(M); };
/** bar chart column growing upwards; h in px */
export const col2 = (c, U, x, y, w, h, colr, lab, val = '') => { c.fillStyle = colr; U.rr(c, x, y - Math.max(2, h), w, Math.max(2, h), Math.min(12, h / 2 + 1)); c.fill(); c.fillStyle = INK; cap(c, U, lab, x + w / 2, y + 32, 24); if (val) cap(c, U, val, x + w / 2, y - h - 12, 26, 'center', 800); };
export const motor = (L = 2.4, r = 1.05, m = 'teal') => { const g = new T.Group(); g.add(rev([[-L, 0], [-L, r * .85], [-L + .2, r], [0, r], [0, 0]], m)); for (let i = 0; i < 12; i++) { const o = new T.Group(); o.add(at(box(L * .7, .16, .07, m), -L * .5, r + .05)); o.rotation.x = i * TAU / 12; g.add(o); } g.add(at(box(L * .6, .3, r * 1.5, 'dark'), -L * .5, -r - .12)); return g; };


// ---------- added for lessons 81-87 ----------
/** flat sign w x h painted by f(canvas context, width, height); drawn like an arrow, so fade() works on it */
export const sign = (w, h, f, px = 150) => { const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px); f(cv.getContext('2d'), cv.width, cv.height); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.noShadow = true; return m; };
/** part number in a bubble, tied to the pixel p of the part */
export const bub = (c, U, n, p, dx, dy, k = 1, on = false, col = '#d9650a') => { if (k < .02) return; const [x, y] = p, X = x + dx, Y = y + dy, r = 34 * k * (on ? 1.12 : 1); c.save(); c.strokeStyle = c.fillStyle = on ? col : INK; c.lineWidth = on ? 4.5 : 3; ln(c, [x, y], [lerp(x, X, k), lerp(y, Y, k)]); c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.fillStyle = on ? col : '#fff'; c.shadowColor = 'rgba(20,30,50,.3)'; c.shadowBlur = 10; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.stroke(); c.fillStyle = on ? '#fff' : INK; cap(c, U, n, X, Y + 13 * k, 36 * k, 'center', 900); c.restore(); };
/** symbols of the geometrical specifications, centred on (x, y), s = size */
export const gsym = (c, n, x, y, s, w = s * .075) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = w / s; c.lineCap = c.lineJoin = 'round'; const L = (...p) => ln(c, ...p), O = r => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
  ({ flat: () => { c.beginPath(); c.moveTo(-.46, .2); c.lineTo(-.18, -.2); c.lineTo(.46, -.2); c.lineTo(.18, .2); c.closePath(); c.stroke(); }, line: () => L([-.42, 0], [.42, 0]), cyl: () => { O(.23); L([-.42, .36], [-.1, -.38]); L([.1, .38], [.42, -.36]); }, par: () => { L([-.28, .36], [-.02, -.36]); L([.02, .36], [.28, -.36]); }, perp: () => { L([-.4, .34], [.4, .34]); L([0, .34], [0, -.38]); }, pos: () => { O(.25); L([-.44, 0], [.44, 0]); L([0, -.44], [0, .44]); }, coax: () => { O(.4); O(.21); }, sym: () => { L([-.42, 0], [.42, 0]); L([-.24, -.22], [.24, -.22]); L([-.24, .22], [.24, .22]); }, run: () => { L([-.32, .36], [.3, -.34]); c.beginPath(); c.moveTo(.38, -.42); c.lineTo(.31, -.08); c.lineTo(.06, -.3); c.closePath(); c.fill(); } })[n](); c.restore(); };
/** frame of a geometrical specification: cells = [symbol, tolerance, datum…], x = left side, y = top; ks = entrance of every cell; returns the cell positions */
export const gframe = (c, U, x, y, h, cells, k = 1, ks = [], col = INK) => { const W = cells.map((s, i) => i ? Math.max(h, h * .38 * s.length + h * .36) : h * 1.1); let q = x; const P = W.map(w => { const a = q; q += w; return [a, w]; }); if (k < .02) return P; const tw = q - x; c.save(); c.translate(x + tw / 2, y + h / 2); c.scale(k, k); c.translate(-x - tw / 2, -y - h / 2); c.globalAlpha = Math.min(1, k * 1.5); c.shadowColor = 'rgba(20,30,50,.3)'; c.shadowBlur = 16; c.fillStyle = '#fff'; c.fillRect(x, y, tw, h); c.shadowColor = 'transparent'; c.strokeStyle = c.fillStyle = col; c.lineWidth = Math.max(3, h * .045); c.lineJoin = 'miter'; P.forEach(([a, w], i) => { c.strokeRect(a, y, w, h); const e = ks[i] ?? 1; if (e < .02) return; if (i) { c.save(); c.translate(a + w / 2, y + h / 2); c.scale(e, e); cap(c, U, cells[i], 0, h * .2, h * .56, 'center', 800); c.restore(); } else gsym(c, cells[0], a + w / 2, y + h / 2, h * .72 * e); }); c.restore(); return P; };
/** datum: black triangle on the surface at p, letter in a box; (dx, dy) = direction out of the part */
export const datum = (c, U, p, letter, dx, dy, k = 1, col = INK, d = 62) => { if (k < .02) return; const [x, y] = p, n = Math.hypot(dx, dy) || 1, u = dx / n, v = dy / n; c.save(); c.globalAlpha = Math.min(1, k); c.fillStyle = c.strokeStyle = col; c.beginPath(); c.moveTo(x - v * 17, y + u * 17); c.lineTo(x + v * 17, y - u * 17); c.lineTo(x + u * 26, y + v * 26); c.closePath(); c.fill(); c.lineWidth = 3.5; const X = x + u * (26 + d * k), Y = y + v * (26 + d * k); ln(c, [x + u * 26, y + v * 26], [X, Y]); c.fillStyle = '#fff'; const X1 = X + u * 26, Y1 = Y + v * 26; c.fillRect(X1 - 27, Y1 - 27, 54, 54); c.strokeRect(X1 - 27, Y1 - 27, 54, 54); c.fillStyle = col; cap(c, U, letter, X1, Y1 + 15, 40, 'center', 900); c.restore(); };
/** datum on an axis: the triangle stands in line with the diameter dimension at x (axis at height y0) */
export const datumD = (c, U, x, r, letter, k = 1, col = '#12924a', d = 50, sg = -1, y0 = 0) => { if (k < .02) return; const a = U.px(new T.Vector3(x, y0 - sg * r, 0)), b = U.px(new T.Vector3(x, y0 + sg * r, 0)), n = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / n, v = (b[1] - a[1]) / n; c.save(); c.globalAlpha = Math.min(1, k); c.strokeStyle = c.fillStyle = INK; c.lineWidth = 3.5; ln(c, a, b); [[a, 1], [b, -1]].forEach(([q, m]) => { c.beginPath(); c.moveTo(...q); c.lineTo(q[0] + m * u * 24 - v * 8, q[1] + m * v * 24 + u * 8); c.lineTo(q[0] + m * u * 24 + v * 8, q[1] + m * v * 24 - u * 8); c.closePath(); c.fill(); }); c.restore(); datum(c, U, b, letter, u, v, k, col, d); };
