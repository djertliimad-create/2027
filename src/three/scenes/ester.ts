import * as THREE from 'three'
import { C, Fn, type Build, type Kit } from '../kit'
import { est } from '../../sims/defs'
import { sample } from '../../physics'
import { fmt } from '../../lib/format'
type At = [string, number, number, number]
const ACID: At[] = [['C', -0.9, 0, 0], ['C', 0, 0.35, 0], ['O', 0.15, 1.15, 0], ['O', 0.8, -0.2, 0], ['H', 1.4, 0.2, 0], ['H', -1.5, 0.5, 0], ['H', -1, -0.5, 0.5], ['H', -1, -0.5, -0.5]]
const ALC: At[] = [['C', -0.8, 0, 0], ['C', 0, 0.45, 0], ['O', 0.8, -0.05, 0], ['H', 1.4, 0.35, 0], ['H', -1.45, 0.45, 0], ['H', -0.9, -0.5, 0.5], ['H', -0.9, -0.5, -0.5], ['H', 0, 1, 0.5], ['H', 0, 1, -0.5]]
const EST: At[] = [['C', -1.9, 0, 0], ['C', -1, 0.4, 0], ['O', -1, 1.2, 0], ['O', -0.2, -0.15, 0], ['C', 0.65, 0.35, 0], ['C', 1.5, -0.2, 0], ['H', -2.5, 0.45, 0], ['H', -1.95, -0.5, 0.5], ['H', -1.95, -0.5, -0.5], ['H', 0.65, 0.95, 0.5], ['H', 0.65, 0.95, -0.5], ['H', 2.1, 0.3, 0], ['H', 1.5, -0.75, 0.5], ['H', 1.5, -0.75, -0.5]]
const WAT: At[] = [['O', 0, 0, 0], ['H', 0.55, -0.4, 0], ['H', -0.55, -0.4, 0]]
function molecule(k: Kit, atoms: At[], s: number) {
  const g = k.add(new THREE.Group()), m = { C: k.mat(C.ink, { rough: 0.35 }), O: k.mat(C.red, { rough: 0.35 }), H: k.mat(C.white, { rough: 0.35 }) } as Record<string, THREE.Material>, st = k.mat('#8d939e'), r: Record<string, number> = { C: 0.3, O: 0.28, H: 0.18 }
  atoms.forEach(([e, x, y, z]) => k.ball(r[e], m[e], x, y, z, g))
  atoms.forEach((a, i) => atoms.slice(i + 1).forEach((b) => { const h = +(a[0] === 'H') + +(b[0] === 'H'), d = Math.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]); if (h < 2 && d < (h ? 0.86 : 1.2)) k.tube(new Fn((u) => [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]), 0.075, st, 2, false, g) }))
  g.scale.setScalar(s); return g
}
const build: Build = (k) => {
  k.board(8.6, 2.6); const xs = [-3.15, -1.15, 1.15, 3.15], cols = ['#257de0', C.white, '#f47230', C.sky], names = ['حمض الإيثانويك', 'الكحول', 'الأستر', 'الماء']
  const bars = xs.map((x, i) => k.box(1, 1, 1, k.mat(cols[i], { rough: 0.45 }), x, 0, 0, 0.05)), mol = [molecule(k, ACID, 0.42), molecule(k, ALC, 0.42), molecule(k, EST, 0.36), molecule(k, WAT, 0.55)], tg = xs.map(() => k.tag('live')), nm = xs.map((x, i) => k.tag().text(names[i]).at(x, 0.1, 1.45))
  k.tag('op').text('+').at(-2.15, 0.6, 0.6); k.tag('op').math('\\rightleftharpoons').at(0, 0.6, 0.6); k.tag('op').text('+').at(2.15, 0.6, 0.6)
  return (p, t, L) => {
    const s = est(p), x = sample(s.tab, s.T, t), n = [p.na - x, p.nb - x, x, p.w ? 0 : x], sc = 2.1 / Math.max(p.na, p.nb)
    n.forEach((v, i) => { const h = Math.max(0.02, v * sc); bars[i].scale.set(0.95, h, 0.95); bars[i].position.y = 0.24 + h / 2; mol[i].visible = L.mol; mol[i].position.set(xs[i] + (i === 2 ? 0.05 : 0), 0.24 + h + 0.55, 0); mol[i].rotation.y = 0.35; tg[i].text(i === 3 && p.w ? 'منزوع' : `${fmt(v, 2)} mol`).at(xs[i], 0.24 + h + (L.mol ? 1.45 : 0.3), 0) }); void nm
  }
}
export default build
