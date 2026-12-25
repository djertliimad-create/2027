import { C, Fn, type Build } from '../kit'
import { spr } from '../../sims/defs'
import { fmt, nz } from '../../lib/format'
const S = 15, X0 = 0.4
const build: Build = (k) => {
  k.board(7.8, 2.4); k.box(0.3, 1.7, 1.7, C.white, -3.4, 1.05, 0, 0.06); k.box(6.2, 0.1, 0.5, k.mat(C.grey, { metal: 0.6, rough: 0.3 }), 0.1, 0.3, 0, 0.03)
  const he = k.tube(new Fn((u) => { const a = u * 13 * 2 * Math.PI, r = 0.26 * Math.min(1, 14 * Math.min(u, 1 - u)); return [u, r * Math.cos(a), r * Math.sin(a)] }), 0.035, k.mat(C.ink, { metal: 0.6, rough: 0.3 }), 420)
  const b = k.box(0.9, 0.9, 0.9, k.mat(C.red, { rough: 0.4 }), 0, 0, 0, 0.09), T = k.arrow(C.blue, '\\vec T'), v = k.arrow(C.ink, '\\vec v'), tag = k.tag('live')
  const rl = Array.from({ length: 21 }, (_, i) => k.box(0.02, 0.012, i % 5 ? 0.18 : 0.34, C.ink, X0 + ((i - 10) / 100) * S, 0.25, 0.95 - (i % 5 ? 0.09 : 0.17), 0.004)), tk = [-10, -5, 0, 5, 10].map((c) => k.tag('tick').text(c === 10 ? '10 cm' : String(c).replace('-', '−')).at(X0 + (c / 100) * S, 0.24, 1.35))
  const eq = k.box(0.03, 1.7, 0.03, k.mat(C.ink, { op: 0.5 }), X0, 1.1, -0.6)
  return (p, t, L) => {
    const s = spr(p, t), x = X0 + s.x * S, z = 0.62 + 0.38 * Math.cbrt(p.m / 2), y = 0.36 + 0.45 * z; b.scale.setScalar(z); b.position.set(x, y, 0)
    he.scale.x = x - 0.45 * z + 3.25; he.position.set(-3.25, y, 0); const X = p.X / 100
    T.set(x, y, 0.52 * z + 0.05, -(s.x / X) * 1.4, 0, 0, L.vec); v.set(x, y + 0.45 * z + 0.25, 0, (s.v / (X * s.w0)) * 1.3, 0, 0, L.vec)
    rl.forEach((o) => (o.visible = L.ruler)); tk.forEach((o) => o.show(L.ruler)); eq.visible = L.ruler; tag.text(`x = ${fmt(nz(s.x * 100, p.X))} cm`).at(x, y + 0.45 * z + 0.75, 0)
  }
}
export default build
