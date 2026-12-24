import { C, memo, type Build } from '../kit'
import { NUCLIDES, binding, rng } from '../../physics'
import { fmt } from '../../lib/format'
const pts: number[][] = []
for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) for (let z = -5; z <= 5; z++) if ((x + y + z) % 2 === 0) pts.push([x + 0.13, y + 0.21, z + 0.07])
pts.sort((a, b) => Math.hypot(...(a as [number, number, number])) - Math.hypot(...(b as [number, number, number])))
const build: Build = (k) => {
  k.cyl(1.5, 0.2, C.white, 0, 0.1, 0, 1.6); k.cyl(0.05, 0.5, k.mat(C.grey, { metal: 0.6, rough: 0.3 }), 0, 0.3, 0)
  const pr = k.many(0.27, k.mat(C.red, { rough: 0.35 }), 100, 28), ne = k.many(0.27, k.mat('#f2f4f8', { rough: 0.35 }), 150, 28)
  const tag = k.tag('live'), t1 = k.tag(), once = memo(); let set: { p: number[]; z: boolean }[] = []
  return (p, _t, L) => {
    const n = NUCLIDES[p.n]
    once(String(p.n), () => {
      const r = rng(n.A * 31 + n.Z), sel = pts.slice(0, n.A), c = [0, 1, 2].map((i) => sel.reduce((s, q) => s + q[i], 0) / n.A)
      const id = sel.map((_, i) => i); for (let i = id.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[id[i], id[j]] = [id[j], id[i]] }
      const z = new Set(id.slice(0, n.Z)); set = sel.map((q, i) => ({ p: q.map((v, a) => (v - c[a]) * 0.31 + (r() - 0.5) * 0.09), z: z.has(i) }))
    })
    pr.begin(); ne.begin()
    set.forEach((q) => { if (q.z ? L.protons : L.neutrons) (q.z ? pr : ne).put(q.p[0], 1.95 + q.p[1], q.p[2]) })
    pr.end(); ne.end()
    const R = 0.31 * Math.cbrt(n.A)
    tag.text(`El/A = ${fmt(binding(n).perNucleon)} MeV`).at(0, 2.35 + R, 0); t1.math(`\\nuc{${n.A}}{${n.Z}}{${n.sym}}`).at(R + 0.75, 1.95, 0)
  }
}
export default build
