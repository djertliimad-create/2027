import { C, lerpColor, path, type Build } from '../kit'
import { ACIDS, INDICATORS, titr } from '../../sims/defs'
import { pH } from '../../physics'
import { fmt } from '../../lib/format'
const build: Build = (k) => {
  const metal = k.mat(C.grey, { metal: 0.7, rough: 0.3 })
  k.box(3.4, 0.42, 2.6, C.white, 0, 0.21, 0, 0.12); k.cyl(0.055, 4.9, metal, -1.45, 2.8, -0.7); k.box(1.5, 0.09, 0.09, metal, -0.75, 3.75, -0.7); k.box(0.12, 0.12, 0.8, C.ink, 0, 3.75, -0.35)
  k.beaker(1, 1.75, 0, 0.44, 0); const liq = k.liquid(0.93, 0, 0.51, 0, '#fff')
  const g = k.glass(0.3); k.cyl(0.16, 2.15, g, 0, 3.75, 0).renderOrder = 4; const bl = k.liquid(0.125, 0, 2.75, 0, '#8fc7ff', 0.75); k.cyl(0.05, 0.34, g, 0, 2.52, 0, 0.02); k.box(0.42, 0.08, 0.08, C.red, 0, 2.68, 0.1)
  for (let i = 0; i <= 10; i++) k.box(i % 5 ? 0.09 : 0.16, 0.012, 0.01, C.ink, 0.02, 2.9 + i * 0.185, 0.165)
  const drops = k.many(0.045, k.mat('#5aaeff', { rough: 0.1 }), 6), stir = k.cyl(0.07, 0.6, C.white, 0, 0.62, 0); stir.rotation.z = Math.PI / 2; stir.rotation.order = 'YXZ'
  const meter = k.box(1.25, 0.85, 0.35, C.ink, 2.55, 0.45, 0.3, 0.1), probe = k.cyl(0.07, 1.7, k.mat(C.ink), 0.62, 1.75, 0.1), wire = k.tube(path([[0.62, 2.6, 0.1], [0.62, 3, 0.1], [2.5, 3, 0.3], [2.5, 0.85, 0.3]], 0.4), 0.025, C.ink)
  const tag = k.tag('screen'), tV = k.tag('live'), tA = k.tag()
  return (p, t, L) => {
    const s = titr(p), h = pH(s, t), I = INDICATORS[p.ind], max = Math.max(5, Math.ceil((2 * p.ca * p.va) / p.cb)), lvl = 0.45 + (0.95 * (p.va + t)) / (p.va + max)
    const u = (h - I.lo) / (I.hi - I.lo); liq.set(lvl, L.color ? lerpColor(I.a, I.b, u) : '#eaf3ff', L.color ? (p.ind === 1 ? 0.3 + 0.4 * Math.max(0, Math.min(1, u)) : 0.62) : 0.3)
    bl.set(1.95 * (1 - (0.92 * t) / max)); stir.rotation.y = t * 9
    drops.begin(); if (t > 0 && t < max) for (let i = 0; i < 3; i++) { const v = (t * 2.2 + i / 3) % 1; drops.put(0, 2.33 - (2.33 - 0.51 - lvl) * v * v, 0) } drops.end()
    ;[meter, probe, wire].forEach((o) => (o.visible = L.ph)); tag.text(`pH ${h.toFixed(2).replace('.', ',')}`).at(2.55, 0.5, 0.5).show(L.ph)
    tV.text(`V = ${fmt(t)} mL`).at(0.95, 3.9, 0); tA.text(ACIDS[p.acid].f).at(-1.05, 1, 1.05)
  }
}
export default build
