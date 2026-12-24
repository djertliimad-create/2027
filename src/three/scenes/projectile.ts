import * as THREE from 'three'
import { C, Fn, memo, type Build } from '../kit'
import { proj } from '../../sims/defs'
import { fmt } from '../../lib/format'
const build: Build = (k) => {
  k.board(9, 2.6); const plat = k.box(1, 1, 1, C.white, 0, 0, 0, 0.05)
  const gun = k.add(new THREE.Group()); k.cyl(0.19, 0.95, C.ink, 0, 0.3, 0, 0.24, gun); k.cyl(0.205, 0.1, C.yellow, 0, 0.74, 0, 0.205, gun)
  const ball = k.ball(0.17, k.mat(C.red, { rough: 0.3 })), dots = k.many(0.09, k.mat(C.red, { op: 0.45 }), 20)
  const v = k.arrow(C.ink, '\\vec v'), vx = k.arrow(C.blue, 'v_x', 0.035), vz = k.arrow('#c2410c', 'v_z', 0.035)
  const line = k.mat(C.ink, { op: 0.35 }); let tube: THREE.Mesh | undefined; const once = memo(), tP = k.tag(), tH = k.tag()
  return (p, t, L) => {
    const s = proj(p), S = Math.min(7 / Math.max(s.range, 0.1), 3.6 / Math.max(s.top, 0.1)), x0 = (-s.range * S) / 2, y0 = 0.42, q = s.at(t), X = x0 + q.x * S, Y = y0 + Math.max(0, q.z) * S
    once([p.v0, p.a, p.h, p.pl].join(), () => {
      if (tube) { k.root.remove(tube); tube.geometry.dispose() }
      tube = k.tube(new Fn((u) => { const r = s.at(u * s.tf); return [x0 + r.x * S, y0 + Math.max(0, r.z) * S, 0] }), 0.02, line, 90)
      const h = Math.max(0.02, p.h * S); plat.scale.set(0.7, h, 0.9); plat.position.set(x0 - 0.12, 0.22 + h / 2, 0); gun.position.set(x0, y0 + p.h * S, 0); gun.rotation.z = (p.a * Math.PI) / 180 - Math.PI / 2; gun.translateY(-0.75)
    })
    ball.position.set(X, Y, 0)
    dots.begin(); if (L.dots) for (let i = 0; i <= 14; i++) { const u = (i * s.tf) / 14; if (u <= t) { const r = s.at(u); dots.put(x0 + r.x * S, y0 + Math.max(0, r.z) * S, 0) } } dots.end()
    const f = 1.35 / p.v0; v.set(X, Y, 0.05, s.vx * f, q.vz * f, 0, L.vec); vx.set(X, Y, 0.1, s.vx * f, 0, 0, L.comp); vz.set(X, Y, 0.1, 0, q.vz * f, 0, L.comp)
    tP.text(`xP = ${fmt(s.range)} m`).at(x0 + s.range * S, 0.05, 0.9); tH.text(`zS = ${fmt(s.top)} m`).at(x0 + s.vx * s.tTop * S, y0 + s.top * S + 0.42, 0)
  }
}
export default build
