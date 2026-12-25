import { C, path, type Build } from '../kit'
import { battery, plates, resistor } from '../parts'
import { rc } from '../../physics'
import { fmt, short } from '../../lib/format'
const build: Build = (k) => {
  k.board(8, 3)
  const w = path([[-0.45, 1.1, 0], [-3.2, 1.1, 0], [-3.2, 3.4, 0], [3.2, 3.4, 0], [3.2, 1.1, 0], [0.45, 1.1, 0]])
  k.tube(w, 0.045, k.mat(C.ink, { rough: 0.4 })); const bat = battery(k, -3.2, 2.25), pl = plates(k, 0, 1.1); resistor(k, 0, 3.4)
  const e = k.flow(w, 34, 0.085), f = [-0.5, 0, 0.5].map((z) => k.arrow(C.purple, undefined, 0.03)).map((a, i) => ({ a, z: [-0.5, 0, 0.5][i] })), I = k.arrow(C.red, 'i', 0.05)
  const tC = k.tag('live'), tE = k.tag(), tR = k.tag()
  return (p, t, L) => {
    const s = rc(p.R * 1e3, p.C * 1e-6, p.E, t, !p.mode), u = s.uC / p.E
    bat.visible = !p.mode; pl(s.uC / 12, L.charge); e.set(u * 1.15, L.elec)
    f.forEach(({ a, z }) => { const l = 0.62 * (s.uC / 12); a.set(-l / 2, 1.1 + (z ? 0.42 : -0.42), z * 0.9, l, 0, 0, L.field) })
    // التيار الاصطلاحي عكس جهة الإلكترونات: يدخل اللبوس الموجب، فيتجه يسارا في السلك العلوي أثناء الشحن
    const i = (s.i * p.R * 1e3) / p.E; I.set(1.9 + i * 0.5, 3.64, 0, -i, 0, 0, Math.abs(i) > 0.04)
    tC.text(`uC = ${fmt(s.uC)} V`).at(0, 2.2, 0.8); tE.text(`E = ${short(p.E)} V`).at(-3.9, 2.25, 0.4).show(!p.mode); tR.text(`R = ${short(p.R)} kΩ`).at(0, 3.95, 0)
  }
}
export default build
