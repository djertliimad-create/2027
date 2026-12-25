import { C, type Build } from '../kit'
import { decays, ISOTOPES, N_DECAY } from '../../sims/defs'
import { rng } from '../../physics'
const build: Build = (k) => {
  k.board(5.4, 3.6)
  const r = rng(11), pos = Array.from({ length: N_DECAY }, (_, i) => { const a = 2 * Math.PI * r(), z = 2 * r() - 1, q = Math.sqrt(1 - z * z); return { x: ((i % 10) - 4.5) * 0.4, y: 0.5 + Math.floor(i / 50) * 0.4, z: ((Math.floor(i / 10) % 5) - 2) * 0.4, d: [q * Math.cos(a), Math.abs(z) * 0.8 + 0.2, q * Math.sin(a)] } })
  const live = k.many(0.175, k.mat('#ff5a36', { rough: 0.4 }), N_DECAY), dead = k.many(0.13, k.mat('#ffffff', { op: 0.75 }), N_DECAY)
  const ray = k.many(0.1, k.mat(C.ink), 80), beta = k.many(0.07, k.mat(C.blue, { emissive: C.blue, glow: 0.5 }), 80)
  const tag = k.tag('live')
  return (p, t, L) => {
    const d = decays(p.seed), alpha = ISOTOPES[p.iso].type === 'α', R = alpha ? ray : beta; let n = 0
    live.begin(); dead.begin(); ray.begin(); beta.begin()
    pos.forEach((q, i) => {
      if (d[i] > t) { live.put(q.x, q.y, q.z); n++; return }
      if (L.daughters) dead.put(q.x, q.y, q.z)
      const u = (t - d[i]) / 0.14
      if (L.rays && u < 1) R.put(q.x + q.d[0] * u * 3.4, q.y + q.d[1] * u * 3.4, q.z + q.d[2] * u * 3.4, 1 - u * 0.5)
    })
    live.end(); dead.end(); ray.end(); beta.end()
    tag.text(`N = ${n}`).at(0, 4, 0)
  }
}
export default build
