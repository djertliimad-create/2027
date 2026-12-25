import { C, type Build } from '../kit'
import { fall } from '../../physics'
import { fmt } from '../../lib/format'
const build: Build = (k) => {
  k.box(4.4, 0.24, 2.6, C.white, 0, 0.12, 0, 0.1)
  k.cyl(0.78, 0.14, C.ink, -0.5, 0.31, 0); k.cyl(0.72, 4.3, k.glass(0.22), -0.5, 2.5, 0).renderOrder = 4; const liq = k.liquid(0.68, -0.5, 0.38, 0, '#ffb300', 0.32)
  k.box(0.34, 4.1, 0.05, C.white, 1.25, 2.45, 0, 0.02); for (let i = 0; i <= 20; i++) k.box(i % 5 ? 0.1 : 0.2, 0.018, 0.02, C.ink, 1.18 - (i % 5 ? 0.05 : 0), 0.6 + i * 0.185, 0.035, 0.004)
  const ball = k.ball(1, k.mat(C.ink, { metal: 0.5, rough: 0.25 })), dots = k.many(0.1, k.mat(C.ink), 20)
  const P = k.arrow(C.red, '\\vec P'), f = k.arrow(C.blue, '\\vec f'), Pi = k.arrow(C.green, '\\vec\\Pi'), tag = k.tag('live')
  return (p, t, L) => {
    const m = p.m / 1e3, T = (6 * m) / p.k, zT = fall(m, p.k, p.r, T).z, y = (u: number) => 4.3 - 3.55 * (fall(m, p.k, p.r, u).z / zT), s = fall(m, p.k, p.r, t), Y = y(t), r = 0.13 + 0.14 * Math.cbrt(p.m / 50)
    liq.set(4.15); ball.scale.setScalar(r); ball.position.set(-0.5, Y, 0)
    dots.begin(); if (L.dots) for (let i = 0; i <= 16; i++) if ((i * T) / 16 <= t + 1e-9) dots.put(1.62, y((i * T) / 16), 0.05); dots.end()
    const c = 1.25 / s.P; P.set(-0.5, Y, 0.25, 0, -s.P * c, 0, L.vec); f.set(-0.72, Y, 0.25, 0, s.f * c, 0, L.vec); Pi.set(-0.28, Y, 0.25, 0, s.Pi * c, 0, L.vec)
    tag.text(`v = ${fmt(s.v)} m/s`).at(-1.95, Y, 0)
  }
}
export default build
