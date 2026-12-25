import * as THREE from 'three'
import { C, type Build } from '../kit'
import { TRACK, plane } from '../../sims/defs'
import { fmt } from '../../lib/format'
const LEN = 4.7
const build: Build = (k) => {
  k.board(7, 2.8); const g = k.add(new THREE.Group()); g.position.set(2.1, 0.32, 0)
  k.box(LEN, 0.14, 1.5, k.mat(C.white, { rough: 0.6 }), -LEN / 2, 0, 0, 0.05, g); for (let i = 0; i <= 8; i++) k.box(0.02, 0.02, i % 2 ? 0.2 : 0.4, C.ink, -LEN + 0.55 + (i * 3.6) / 8, 0.07, 0.75 - (i % 2 ? 0.1 : 0.2), 0.004, g)
  const post = k.cyl(0.07, 1, k.mat(C.grey, { metal: 0.6, rough: 0.3 })), bl = k.box(0.78, 0.78, 0.78, k.mat(C.yellow, { rough: 0.45 }), 0, 0, 0, 0.08)
  const P = k.arrow(C.red, '\\vec P'), N = k.arrow(C.blue, '\\vec R'), f = k.arrow(C.green, '\\vec f'), Px = k.arrow('#a04a38', 'P\\sin\\alpha', 0.03), Py = k.arrow('#a04a38', 'P\\cos\\alpha', 0.03), F = k.arrow(C.purple, '\\vec F'), tA = k.tag(), tag = k.tag('live')
  return (p, t, L) => {
    const s = plane(p), b = (p.b * Math.PI) / 180, a = (p.a * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), z = 0.55 + 0.42 * Math.cbrt(p.m / 5), x = Math.min(TRACK, 0.5 * s.a * t * t), u = LEN - 0.55 - (x / TRACK) * 3.6
    g.rotation.z = -a; const top = 0.32 + LEN * 0.94 * si; post.visible = top > 0.45; post.scale.y = Math.max(0.01, top - 0.24); post.position.set(2.1 - LEN * 0.94 * co, 0.24 + (top - 0.24) / 2, 0)
    const h = 0.07 + z * 0.39, X = 2.1 - u * co + h * si, Y = 0.32 + u * si + h * co; bl.scale.setScalar(z); bl.position.set(X, Y, 0); bl.rotation.z = -a
    const c = 1.45 / s.P, Z = 0.5; P.set(X, Y, Z, 0, -s.P * c, 0, L.vec); N.set(X, Y, Z, si * s.N * c, co * s.N * c, 0, L.vec); f.set(X, Y, Z, -co * s.f * c, si * s.f * c, 0, L.vec)
    Px.set(X, Y, Z + 0.05, co * s.px * c, -si * s.px * c, 0, L.comp && p.a > 0); Py.set(X, Y, Z + 0.05, -si * s.P * co * c, -co * s.P * co * c, 0, L.comp && p.a > 0)
    F.set(X, Y, Z, p.F * c * (co * Math.cos(b) + si * Math.sin(b)), p.F * c * (co * Math.sin(b) - si * Math.cos(b)), 0, L.vec && p.F > 0)
    tA.text(`α = ${p.a}°`).at(2.75, 0.55, 0.6); tag.text(s.moving ? `v = ${fmt(s.a * t)} m/s` : 'ساكن').at(2.3, 2.7, 0)
  }
}
export default build
