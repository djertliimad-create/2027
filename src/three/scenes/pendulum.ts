import * as THREE from 'three'
import { C, Fn, memo, type Build } from '../kit'
import { pend } from '../../sims/defs'
import { fmt } from '../../lib/format'
const build: Build = (k) => {
  k.board(5.6, 2.6); const m = k.mat(C.ink, { rough: 0.4 }); k.cyl(0.08, 4, m, 0, 2.2, -0.95); k.box(0.16, 0.16, 1.15, m, 0, 4.15, -0.5, 0.04); k.ball(0.09, k.mat(C.yellow), 0, 4.08, 0)
  const s0 = k.cyl(0.022, 1, m), ball = k.ball(1, k.mat(C.red, { rough: 0.25 })), P = k.arrow(C.purple, '\\vec P'), T = k.arrow(C.blue, '\\vec T'), v = k.arrow(C.ink, '\\vec v'), tag = k.tag('live')
  const once = memo(), am = k.mat(C.ink, { op: 0.4 }); let arc: THREE.Mesh | undefined
  return (p, t, L) => {
    const s = pend(p, t), l = 0.7 + 1.25 * p.L, x = l * Math.sin(s.th), y = 4.08 - l * Math.cos(s.th), r = 0.16 + 0.16 * Math.cbrt(p.m), a = (p.th * Math.PI) / 180
    once(`${p.L},${p.th}`, () => { if (arc) { k.root.remove(arc); arc.geometry.dispose() } arc = k.tube(new Fn((u) => { const q = -a + 2 * a * u; return [l * Math.sin(q), 4.08 - l * Math.cos(q), 0] }), 0.014, am, 60) })
    arc!.visible = L.arc; ball.scale.setScalar(r); ball.position.set(x, y, 0); s0.scale.y = l; s0.position.set(x / 2, (4.08 + y) / 2, 0); s0.rotation.z = s.th
    const c = 0.95 / (p.m * s.g), vm = Math.sqrt(2 * s.g * p.L * (1 - Math.cos(a))); P.set(x, y, 0.1, 0, -0.95, 0, L.vec); T.set(x, y, 0.1, -Math.sin(s.th) * s.ten * c, Math.cos(s.th) * s.ten * c, 0, L.vec); v.set(x, y, 0.15, Math.cos(s.th) * (s.v / vm) * 1.2, Math.sin(s.th) * (s.v / vm) * 1.2, 0, L.vec)
    tag.text(`θ = ${fmt((s.th * 180) / Math.PI)}°`).at(0.75, 3.75, 0)
  }
}
export default build
