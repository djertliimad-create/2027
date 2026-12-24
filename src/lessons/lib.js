// Pieces shared by several lesson files: pneumatic parts, 2D symbols, small helpers.
import { T, V, PI, TAU, H, clamp, lerp, ease, rev, tube, shaft, box, ball, plate, sect, mat, spring, stripe, lathe2, rotArrow, openH, onTop, circlePath, INK, ORANGE } from '../kit.js';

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
export const grp = (...o) => { const g = new T.Group(); g.add(...o); return g; };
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
