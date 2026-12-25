// Technical figures as self-contained SVG strings (no ids, no patterns: every hatch line is computed, so a figure also works alone as an image).
// Every figure takes `show`: false = student copy (parts to complete are missing), true = teacher copy (completed in red).
window.DRAW = (() => {
  const K = '#111', R = '#c2182b', B = '#1b4fa8', n = x => Math.round(x * 10) / 10, AR = /[\u0600-\u06ff]/;
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const svg = (w, h, ...b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" direction="ltr" font-family="Arial, Tahoma, sans-serif" font-size="14"><rect width="${w}" height="${h}" fill="#fff"/>${b.flat(9).filter(Boolean).join('')}</svg>`;
  const D = { dash: '7 5', axis: '16 4 3 4', dot: '2 3' };
  const line = (x1, y1, x2, y2, w = 1, c = K, d) => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${c}" stroke-width="${w}" fill="none"${d ? ` stroke-dasharray="${D[d] || d}"` : ''}/>`;
  const path = (d, w = 1, c = K, f = 'none', x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-linejoin="round" ${x}/>`;
  const pl = (p, close) => 'M' + p.map(q => `${n(q[0])} ${n(q[1])}`).join('L') + (close ? 'Z' : '');
  const poly = (p, w = 1.8, c = K, f = '#fff') => path(pl(p, 1), w, c, f);
  const box = (x, y, w, h, s = 1.8, c = K, f = '#fff', r = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" stroke="${c}" stroke-width="${s}" fill="${f}"/>`;
  const circ = (x, y, r, w = 1.8, c = K, f = '#fff') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" stroke="${c}" stroke-width="${w}" fill="${f}"/>`;
  // text: _x or _(..) index, ^x or ^(..) power, ~x overline. a: m middle, l left edge at x, r right edge at x
  const T = (x, y, s, o = {}) => {
    s = String(s); const ar = AR.test(s), a = o.a || 'm', z = o.s || 14; let back = 0;
    const body = ar ? esc(s) : s.replace(/([_^~])(\([^)]*\)|.)|([^_^~]+)/g, (_, k, v, t) => { const d = back; back = 0; if (t) return `<tspan${d ? ` dy="${n(d)}"` : ''}>${esc(t)}</tspan>`; v = v.replace(/^\(|\)$/g, ''); if (k === '~') return `<tspan${d ? ` dy="${n(d)}"` : ''} text-decoration="overline">${esc(v)}</tspan>`; const m = k === '_' ? z * .24 : -z * .36; back = -m; return `<tspan dy="${n(d + m)}" font-size="${n(z * .74)}">${esc(v)}</tspan>`; });
    return `<text x="${n(x)}" y="${n(y)}" font-size="${z}" fill="${o.c || K}" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round" text-anchor="${a === 'm' ? 'middle' : (a === 'l') === ar ? 'end' : 'start'}"${ar ? ' direction="rtl"' : ''}${o.b ? ' font-weight="700"' : ''}${o.r ? ` transform="rotate(${o.r} ${n(x)} ${n(y)})"` : ''}>${body}</text>`;
  };
  const tip = (x, y, a, c = K, z = 9) => { const p = q => [x - z * Math.cos(a + q), y - z * Math.sin(a + q)]; return path(pl([[x, y], p(.3), p(-.3)], 1), .5, c, c); };
  const arrow = (x1, y1, x2, y2, w = 1, c = K, both, z = 9) => { const a = Math.atan2(y2 - y1, x2 - x1), k = z * .8, s = both ? k : 0; return line(x1 + s * Math.cos(a), y1 + s * Math.sin(a), x2 - k * Math.cos(a), y2 - k * Math.sin(a), w, c) + tip(x2, y2, a, c, z) + (both ? tip(x1, y1, a + Math.PI, c, z) : ''); };
  // dimension between two x at height y; from: heights where the extension lines start
  const dimX = (x1, x2, y, t, from = [], c = K) => { const small = x2 - x1 < 30; return [from[0] != null && line(x1, from[0], x1, y + Math.sign(y - from[0]) * 5, .7, c), from[1] != null && line(x2, from[1], x2, y + Math.sign(y - from[1]) * 5, .7, c), small ? [arrow(x1 - 22, y, x1, y, .8, c, 0, 7), arrow(x2 + 22, y, x2, y, .8, c, 0, 7), line(x1, y, x2, y, .8, c)] : arrow(x1, y, x2, y, .8, c, 1, 7), T((x1 + x2) / 2, y - 5, t, { s: 13, c })]; };
  const dimY = (x, y1, y2, t, from = [], c = K) => [from[0] != null && line(from[0], y1, x + Math.sign(x - from[0]) * 5, y1, .7, c), from[1] != null && line(from[1], y2, x + Math.sign(x - from[1]) * 5, y2, .7, c), arrow(x, y1, x, y2, .8, c, 1, 7), T(x - 5, (y1 + y2) / 2, t, { s: 13, c, r: -90 })];
  // hatch lines inside polygons (even-odd rule)
  const hatch = (ps, dir = 1, g = 7, c = K, w = .6) => {
    const u = p => p[0] + dir * p[1], all = ps.flat().map(u); let d = '';
    for (let k = Math.ceil(Math.min(...all) / g) * g + .37; k < Math.max(...all); k += g) {
      const h = []; for (const p of ps) p.forEach((a, i) => { const b = p[(i + 1) % p.length], ua = u(a), ub = u(b); if (ua < k !== ub < k) { const t = (k - ua) / (ub - ua); h.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } });
      h.sort((a, b) => a[0] - b[0]); for (let i = 0; i + 1 < h.length; i += 2) d += pl([h[i], h[i + 1]]);
    }
    return path(d, w, c);
  };
  const cut = (ps, dir = 1, o = {}) => { ps = Array.isArray(ps[0][0]) ? ps : [ps]; return `<path d="${ps.map(p => pl(p, 1)).join('')}" fill="${o.f || '#fff'}" fill-rule="evenodd"/>` + hatch(ps, dir, o.g || 7, o.c || K) + `<path d="${ps.map(p => pl(p, 1)).join('')}" fill="none" stroke="${o.c || K}" stroke-width="${o.w || 1.8}" stroke-linejoin="round"/>`; };
  const rc = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
  const bub = (x, y, t, tx, ty, c = K) => [line(x, y, tx, ty, .8, c), circ(x, y, 1.8, .5, c, c), circ(tx, ty, 12, 1.2, c), T(tx, ty + 5, t, { s: 13, c, b: 1 })];

  /* machine elements around a horizontal axis y0; r inside radius, q outside radius; drawn on both sides of the axis */
  const both = f => [f(-1), f(1)];
  const bc = (x, w, y0, r, q, c = K) => both(s => { const h = q - r, t = h * .3, Y = v => y0 + s * v; return [cut(rc(x, Y(q), x + w, Y(q - t)), 1, { g: 5, w: 1.4, c }), cut(rc(x, Y(r), x + w, Y(r + t)), 1, { g: 5, w: 1.4, c }), circ(x + w / 2, Y((r + q) / 2), h * .29, 1.4, c)]; });
  // tapered roller bearing; big = side of the large roller end (1 right, -1 left)
  const kb = (x, w, y0, r, q, big, c = K) => both(s => {
    const h = q - r, Y = v => y0 + s * v, X = k => big > 0 ? x + k * w : x + w - k * w, a = k => r + h * (.2 + .2 * k), b = k => r + h * (.6 + .2 * k);
    return [cut([[X(0), Y(r)], [X(1), Y(r)], [X(1), Y(a(1) + h * .14)], [X(.9), Y(a(.9) + h * .14)], [X(.9), Y(a(.9))], [X(0), Y(a(0))]], 1, { g: 5, w: 1.4, c }), cut([[X(0), Y(q)], [X(.82), Y(q)], [X(.82), Y(b(.82))], [X(0), Y(b(0))]], 1, { g: 5, w: 1.4, c }), poly([[X(.1), Y(a(.1))], [X(.88), Y(a(.88))], [X(.84), Y(b(.84))], [X(.06), Y(b(.06))]], 1.4, c), line(X(-.06), Y((a(-.06) + b(-.06)) / 2), X(1.04), Y((a(1.04) + b(1.04)) / 2), .6, c, 'axis')];
  });
  const bush = (x, w, y0, r, q, c = K, coll = 0) => both(s => cut(coll ? [[x, y0 + s * r], [x + w, y0 + s * r], [x + w, y0 + s * q], [x + 7, y0 + s * q], [x + 7, y0 + s * (q + coll)], [x, y0 + s * (q + coll)]] : rc(x, y0 + s * r, x + w, y0 + s * q), -1, { g: 5, w: 1.4, c }));
  const clip = (x, y0, r, c = K) => both(s => [box(x, y0 + (s < 0 ? -r - 7 : r - 3), 4, 10, .8, c, c)]);
  const seal = (x, w, y0, r, q, c = K) => both(s => { const Y = v => y0 + s * v; return [box(x, Math.min(Y(r), Y(q)), w, q - r, 1.3, c), path(pl([[x + 3, Y(q - 3)], [x + 3, Y(r + 9)]]) + pl([[x + 3, Y(q - 3)], [x + w, Y(q - 3)]]), 2.4, c), path(pl([[x + 3, Y(r + 9)], [x + w * .62, Y(r)], [x + w * .78, Y(r + 6)], [x + w * .5, Y(r + 11)]], 1), 1, c, '#999'), path(pl([[x + 3, Y(r + 9)], [x + 1, Y(r)], [x + 6, Y(r + 5)]], 1), 1, c, '#999'), circ(x + w * .74, Y(r + 11), 2.2, 1, c)]; });
  // slotted nut with its lock washer
  const nut = (x, y0, r, side = 1, c = K) => both(s => { const Y = v => y0 + s * v, a = side > 0 ? x : x - 4, b = side > 0 ? x + 4 : x - 20; return [box(a, Math.min(Y(r - 4), Y(r + 13)), 4, 17, 1, c, c), cut(rc(b, Y(r), b + 16, Y(r + 12)), -1, { g: 5, w: 1.4, c }), line(b, Y(r + 7), b + 16, Y(r + 7), .8, c, 'dash')]; });
  // gear in section with a plain hub, or only its bore outline
  const gear = (x, w, y0, r, q, dir = 1, o = {}) => both(s => { const Y = v => y0 + s * v, m = o.m || 8, c = o.c || K, h = o.hub || 0, web = o.web || 0, xa = x - (o.hl || 0), xb = x + w + (o.hr || 0);
    const p = h ? [[xa, Y(r)], [xb, Y(r)], [xb, Y(r + h)], [x + w - web, Y(r + h + 4)], [x + w - web, Y(q - 2 * m - 12)], [x + w, Y(q - 2 * m - 8)], [x + w, Y(q - 2.2 * m)], [x, Y(q - 2.2 * m)], [x, Y(q - 2 * m - 8)], [x + web, Y(q - 2 * m - 12)], [x + web, Y(r + h + 4)], [xa, Y(r + h)]] : rc(x, Y(r), x + w, Y(q - 2.2 * m));
    return [cut(p, dir, { c }), box(x, Math.min(Y(q), Y(q - 2.2 * m)), w, 2.2 * m, 1.8, c), line(x - 6, Y(q - m), x + w + 6, Y(q - m), .8, c, 'axis')]; });
  // parallel key seen in a local section of the shaft (upper side)
  const key = (x, w, y0, r, c = K, hk = 14) => [path(`M${x - 14} ${y0 - r}C${x - 10} ${y0 - r + 26},${x + w * .3} ${y0 - r + 14},${x + w * .5} ${y0 - r + 24}S${x + w + 8} ${y0 - r + 22},${x + w + 14} ${y0 - r}`, .8, c), hatch([[[x - 13, y0 - r], [x - 9, y0 - r + 13], [x, y0 - r + 18], [x + w * .5, y0 - r + 23], [x + w, y0 - r + 20], [x + w + 9, y0 - r + 13], [x + w + 13, y0 - r]]], 1, 6, c), box(x, y0 - r - hk * .45, w, hk, 1.6, c, '#e6e6e6')];
  const center = (x1, x2, y) => line(x1, y, x2, y, .8, K, 'axis');
  // stepped shaft seen from outside: [[x1, x2, radius], ...]
  const shaft = (st, y0, w = 1.8, c = K, f = '#fff') => { const up = st.flatMap(([a, b, r]) => [[a, y0 - r], [b, y0 - r]]), dn = [...st].reverse().flatMap(([a, b, r]) => [[b, y0 + r], [a, y0 + r]]); return poly([...up, ...dn], w, c, f) + st.slice(1).map(([a, , r], i) => { const m = Math.max(r, st[i][2]); return line(a, y0 - m, a, y0 + m, w, c); }).join(''); };

  /* kinematic symbols */
  const sym = {
    'اندماجية': (x, y) => [line(x - 34, y, x + 34, y, 2), line(x, y - 22, x, y + 0, 2), path(pl([[x, y - 9], [x + 9, y], [x, y]], 1), 1, K, K)],
    'متمحورة': (x, y) => [line(x - 34, y, x + 34, y, 2), box(x - 15, y - 9, 30, 18, 2), line(x - 34, y, x + 34, y, 2), line(x - 20, y - 6, x - 20, y + 6, 2), line(x + 20, y - 6, x + 20, y + 6, 2), line(x, y + 9, x, y + 22, 2)],
    'انزلاقية': (x, y) => [line(x - 34, y, x + 34, y, 2), box(x - 15, y - 9, 30, 18, 2), line(x - 15, y - 9, x + 15, y + 9, 1.4), line(x - 15, y + 9, x + 15, y - 9, 1.4), line(x, y + 9, x, y + 22, 2)],
    'متمحورة انزلاقية': (x, y) => [box(x - 15, y - 9, 30, 18, 2), line(x - 34, y, x + 34, y, 2), line(x, y + 9, x, y + 22, 2)],
    'لولبية': (x, y) => [box(x - 15, y - 9, 30, 18, 2), path(`M${x - 34} ${y}H${x - 12}q3 -12 6 0t6 0t6 0t6 0H${x + 34}`, 2), line(x, y + 9, x, y + 22, 2)],
    'كروية': (x, y) => [path(`M${x - 8} ${y - 12}A14 14 0 1 0 ${x - 8} ${y + 12}`, 2), circ(x, y, 9, 2), line(x + 9, y, x + 34, y, 2), line(x - 14, y, x - 34, y, 2)],
    'ارتكاز مستوي': (x, y) => [line(x - 18, y - 4, x + 18, y - 4, 2), line(x - 18, y + 4, x + 18, y + 4, 2), line(x, y - 4, x, y - 22, 2), line(x, y + 4, x, y + 22, 2)]
  };
  const symbol = name => svg(100, 56, sym[name](50, 28));
  return { K, R, B, n, svg, line, path, pl, poly, box, circ, T, tip, arrow, dimX, dimY, hatch, cut, rc, bub, both, bc, kb, bush, clip, seal, nut, gear, key, center, shaft, sym, symbol };
})();
