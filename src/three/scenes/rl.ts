import { C, path, type Build } from '../kit'
import { battery, coil, lamp } from '../parts'
import { rl } from '../../physics'
import { fmt, short } from '../../lib/format'
const build: Build = (k) => {
  k.board(8, 3)
  const w = path([[-1.3, 1.1, 0], [-3.2, 1.1, 0], [-3.2, 3.4, 0], [3.2, 3.4, 0], [3.2, 1.1, 0], [1.3, 1.1, 0]])
  k.tube(w, 0.045, k.mat(C.ink, { rough: 0.4 })); const bat = battery(k, -3.2, 2.25, false), co = coil(k, 0, 1.1), lp = lamp(k, 0, 3.4)
  const e = k.flow(w, 30, 0.085), Bv = k.arrow(C.purple, '\\vec B', 0.055), I = k.arrow(C.red, 'i', 0.05)
  const tL = k.tag('live'), tE = k.tag()
  return (p, t, L) => {
    const s = rl(p.R, p.L / 1e3, p.E, t / 1e3, !p.mode, p.r), tau = s.tau, u = s.i / s.I0, tt = t / 1e3
    const q = p.mode ? 1 - Math.exp(-tt / tau) : tt / tau - (1 - Math.exp(-tt / tau))
    bat.visible = !p.mode; co.field(u, L.field); lp(u * u); e.set(-q * 0.5, L.elec)
    Bv.set(1.0 * u, 1.1, 0, -2.1 * u, 0, 0, L.field) /* قاعدة اليد اليمنى: التيار يعبر الوشيعة من اليمين إلى اليسار */; I.set(1.7, 3.62, 0, u * 0.9, 0, 0, u > 0.04)
    tL.text(`i = ${fmt(s.i * 1e3)} mA`).at(0, 2.25, 0.8); tE.text(`E = ${short(p.E)} V`).at(-3.9, 2.25, 0.4).show(!p.mode)
  }
}
export default build
