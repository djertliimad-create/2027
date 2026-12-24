import { C, memo, type Build, type V3 } from '../kit'
import { FGEN, fissions } from '../../sims/defs'
const node = (g: number, j: number): V3 => { const n = 2 ** g, r = 0.3 * Math.sqrt(j + 0.5) * (n > 1 ? 1 : 0), a = j * 2.39996; return [-3.7 + g * 1.4, 1.9 + r * Math.cos(a), r * Math.sin(a)] }
const mix = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
const build: Build = (k) => {
  const U = k.many(0.21, k.mat('#5c8a00', { rough: 0.4 }), 64, 22), a = k.many(0.15, k.mat(C.red), 64), b = k.many(0.13, k.mat(C.purple), 64), N = k.many(0.07, k.mat(C.ink), 200)
  const tag = k.tag('live'), t0 = k.tag().text('نترون').at(-4.9, 2.35, 0), t1 = k.tag().text('يورانيوم 235').at(-3.7, 2.4, 0), once = memo()
  let gen: { hit: Set<number>; list: { j: number; parent: number }[] }[] = []
  return (p, t, L) => {
    once(String(p.k), () => {
      gen = [{ hit: new Set([0]), list: [{ j: 0, parent: -1 }] }]
      for (let g = 1; g < FGEN; g++) {
        const avail = gen[g - 1].list.flatMap((q) => [2 * q.j, 2 * q.j + 1]), n = Math.min(avail.length, fissions(p.k, g))
        const list = Array.from({ length: n }, (_, i) => avail[Math.floor((i * avail.length) / Math.max(1, n))]).map((j) => ({ j, parent: j >> 1 }))
        gen.push({ hit: new Set(list.map((q) => q.j)), list })
      }
    })
    U.begin(); a.begin(); b.begin(); N.begin()
    let total = 0
    for (let g = 0; g < FGEN; g++) {
      for (let j = 0; j < 2 ** g; j++) {
        const q = node(g, j), hit = gen[g].hit.has(j) && t >= g + (g === 0 ? 0.35 : 0)
        if (!hit) { U.put(...q, gen[g].hit.has(j) ? 1 : 0.8); continue }
        total++
        const u = Math.min(1, (t - g) * 2.2), d = 0.24 * u
        if (L.frag) { a.put(q[0], q[1] + d, q[2] + d * 0.4); b.put(q[0], q[1] - d, q[2] - d * 0.4) }
        if (L.neutrons && t < g + 1) for (const c of [2 * j, 2 * j + 1]) {
          const to = node(g + 1, c), ok = g + 1 < FGEN && gen[g + 1].hit.has(c), end: V3 = ok ? to : [to[0] + 0.5, 1.9 + (to[1] - 1.9) * 2.4 + 0.2, to[2] * 2.4 + 0.3], v = t - g
          N.put(...mix(q, end, v), ok ? 1 : Math.max(0.01, 1 - v))
        }
      }
    }
    if (L.neutrons && t < 0.35) N.put(...mix([-5.3, 1.9, 0], node(0, 0), t / 0.35))
    U.end(); a.end(); b.end(); N.end()
    t0.show(t < 0.3); t1.show(t < 1); tag.text(`انشطارات: ${total}`).at(0, 4.3, 0)
  }
}
export default build
