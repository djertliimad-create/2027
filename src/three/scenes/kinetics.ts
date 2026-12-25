import { C, lerpColor, type Build } from '../kit'
import { kin } from '../../sims/defs'
import { progress1, rng } from '../../physics'
import { fmt } from '../../lib/format'
const tri = (x: number) => { const u = ((x % 2) + 2) % 2; return u < 1 ? 2 * u - 1 : 3 - 2 * u }
const build: Build = (k) => {
  k.box(3.6, 0.5, 3.2, C.white, 0, 0.25, 0, 0.12); const hot = k.mat(C.ink, { emissive: C.red, glow: 0 }); k.cyl(1.4, 0.06, hot, 0, 0.53, 0)
  k.cyl(0.17, 0.1, C.ink, 1.35, 0.25, 1.6).rotation.x = Math.PI / 2
  k.beaker(1.4, 2.9, 0, 0.56, 0)
  const liq = k.liquid(1.32, 0, 0.64, 0, '#eef6ff')
  const r = rng(5), dots = Array.from({ length: 200 }, () => ({ a: r() * 2, b: r() * 2, c: r() * 2, u: 0.4 + r(), v: 0.4 + r(), w: 0.4 + r() }))
  const S = k.many(0.095, C.blue, 60), I = k.many(0.06, C.yellow, 120), I2 = k.many(0.105, '#7a2e0e', 60)
  const tag = k.tag('live'), th = k.tag()
  return (p, t, L) => {
    const s = kin(p), x = progress1(s.xmax, s.k, t * 60), done = Math.round(x * 6e3), nS = Math.round(s.n1 * 6e3), nI = Math.round(s.n2 * 3e3), sp = t * (0.25 + p.T / 45)
    const at = (i: number) => { const d = dots[i], X = tri(d.a + sp * d.u), Z = tri(d.c + sp * d.w), f = 1.12 / Math.max(1, Math.hypot(X, Z)); return [X * f, 1.72 + tri(d.b + sp * d.v) * 0.92, Z * f] as const }
    S.begin(); I.begin(); I2.begin()
    if (L.parts) {
      for (let i = 0; i < nS; i++) (i < done ? I2 : S).put(...at(i))
      for (let i = Math.min(nI, done); i < nI; i++) I.put(...at(60 + i))
    }
    S.end(); I.end(); I2.end()
    const c = x / s.V / 0.05
    liq.set(2.15, L.liquid ? lerpColor('#e6f1ff', '#b4531a', c ** 0.6) : '#e6f1ff', L.liquid ? 0.28 + 0.4 * Math.min(1, c) : 0.25)
    hot.emissiveIntensity = Math.max(0, (p.T - 25) / 35)
    tag.text(`x = ${fmt(x * 1e3)} mmol`).at(0, 3.75, 0); th.text(`${p.T} °C`).at(-1.2, 0.3, 1.7)
  }
}
export default build
