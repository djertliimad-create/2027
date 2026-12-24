import { C, path, type Build } from '../kit'
import { coil, plates, resistor } from '../parts'
import { osc } from '../../sims/defs'
import { fmt, short } from '../../lib/format'
const build: Build = (k) => {
  k.board(9.4, 3)
  const w = path([[-2.65, 1.1, 0], [-4, 1.1, 0], [-4, 3.4, 0], [4, 3.4, 0], [4, 1.1, 0], [-1.75, 1.1, 0]])
  const m = k.mat(C.ink, { rough: 0.4 })
  k.tube(path([[-2.65, 1.1, 0], [-4, 1.1, 0], [-4, 3.4, 0], [4, 3.4, 0], [4, 1.1, 0], [3.15, 1.1, 0]]), 0.045, m); k.tube(path([[-1.75, 1.1, 0], [0.55, 1.1, 0]]), 0.045, m, 4)
  const pl = plates(k, -2.2, 1.1), co = coil(k, 1.85, 1.1), e = k.flow(w, 36, 0.085); resistor(k, 0, 3.4)
  const I = k.arrow(C.red, 'i', 0.05), tC = k.tag('live'), tL = k.tag('live'), tR = k.tag()
  return (p, t, L) => {
    const s = osc(p, t), Im = p.E * Math.sqrt(p.C / 1e6 / (p.L / 1e3)), u = s.i / Im
    pl(s.uC / 12, L.charge); co.field(Math.min(1, Math.abs(u)), L.field); e.set((s.uC / p.E) * 0.3, L.elec)
    I.set(2.2 + u * 0.55, 3.64, 0, -u * 1.1, 0, 0, Math.abs(u) > 0.04)
    tC.text(`EC = ${fmt(s.WC * 1e3)} mJ`).at(-2.2, 2.3, 0.6); tL.text(`EL = ${fmt(s.WL * 1e3)} mJ`).at(1.85, 2.3, 0.6); tR.text(`R = ${short(p.R)} Ω`).at(0, 3.95, 0)
  }
}
export default build
