import { C, Fn, path, type Build } from '../kit'
import { cell } from '../../sims/defs'
import { rng } from '../../physics'
import { lamp } from '../parts'
const build: Build = (k) => {
  k.board(7.6, 3); const X = 1.9; const liq = [-X, X].map((x) => { k.beaker(1.15, 1.85, x, 0.25, 0); return k.liquid(1.08, x, 0.32, 0, '#fff') })
  const zn = k.box(0.24, 1.9, 0.75, k.mat(C.zinc, { metal: 0.7, rough: 0.35 }), -X - 0.35, 1.55, 0, 0.03), cu = k.box(0.24, 1.9, 0.75, k.mat(C.copper, { metal: 0.7, rough: 0.3 }), X + 0.35, 1.55, 0, 0.03)
  const w = path([[-X - 0.35, 2.4, 0], [-X - 0.35, 3.5, 0], [X + 0.35, 3.5, 0], [X + 0.35, 2.4, 0]]); k.tube(w, 0.045, C.ink); const lp = lamp(k, 0, 3.5), e = k.flow(w, 22, 0.085)
  const br = new Fn((u) => { const a = Math.PI * (1 - u); return [Math.cos(a) * 1.25, u < 0.02 || u > 0.98 ? 1 : 1.1 + Math.sin(a) * 1.25, 0] }), g = k.tube(br, 0.19, k.mat('#ffffff', { op: 0.45, rough: 0.1 }), 80); g.renderOrder = 5
  const kp = k.flow(br, 7, 0.07, C.purple), nm = k.flow(br, 7, 0.07, C.yellow)
  const r = rng(9), pts = Array.from({ length: 60 }, () => { const a = r() * 6.283, d = Math.sqrt(r()) * 0.9; return [d * Math.cos(a), 0.45 + r() * 1.1, d * Math.sin(a)] }), Z = k.many(0.075, k.mat('#e9eef5', { rough: 0.3 }), 60), Cu = k.many(0.075, k.mat('#0a5bd6', { rough: 0.3 }), 60)
  const tz = k.tag().text('Zn (−) أكسدة').at(-X - 0.9, 2.85, 0.3), tc = k.tag().text('Cu (+) إرجاع').at(X + 0.9, 2.85, 0.3), tb = k.tag().text('جسر ملحي').at(0, 2.75, 0.3), te = k.tag('live').text('e⁻ ←').at(1.3, 3.8, 0)
  return (p, t, L) => {
    const s = cell(p, t), u = s.x / s.n0, on = u < 0.9999
    liq[0].set(1.4, '#eef4fa', 0.35); liq[1].set(1.4, '#2f8cff', 0.12 + 0.6 * Math.min(1, s.cu / 0.4)); zn.scale.x = 1.15 - 0.75 * u * Math.min(1, p.c / 0.3); cu.scale.x = 0.8 + 0.9 * u * Math.min(1, p.c / 0.3)
    lp(on ? 0.25 + 0.75 * (p.I / 500) : 0); e.set(t * (p.I / 100) * 0.35, L.elec); kp.set(t * (p.I / 100) * 0.12, L.ions); nm.set(-t * (p.I / 100) * 0.12 + 0.07, L.ions)
    Z.begin(); Cu.begin(); if (L.ions) { const nz = Math.round(s.zn * 50), nc = Math.round(s.cu * 50); pts.forEach((q, i) => { const b = 0.05 * Math.sin(t * 4 + i); if (i < nz) Z.put(-X + q[0], q[1] + b, q[2]); if (i < nc) Cu.put(X + q[0], q[1] + b, q[2]) }) } Z.end(); Cu.end()
    te.text(on ? 'e⁻ من Zn إلى Cu' : 'I = 0').at(0, 4.75, 0); void tz; void tc; void tb
  }
}
export default build
