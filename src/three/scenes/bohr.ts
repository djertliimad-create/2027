import * as THREE from 'three'
import { C, Fn, type Build } from '../kit'
import { levelE, wavelength, wlColor } from '../../physics'
import { fmt } from '../../lib/format'
const Rn = (n: number) => 0.42 + n * 0.46
// التسميات على اليسار بالتناوب، حتى لا تتراكب ولا تعترض الفوتون
const build: Build = (k) => {
  k.ball(0.26, k.mat(C.red, { rough: 0.3 }), 0, 1, 0); const on = k.mat(C.ink), off = k.mat('#ffffff', { op: 0.9 })
  const rings = [1, 2, 3, 4, 5, 6].map((n) => { const m = k.mesh(new THREE.TorusGeometry(Rn(n), 0.022, 10, 140), off, 0, 1, 0); m.rotation.x = Math.PI / 2; m.castShadow = false; return m }), tn = [1, 2, 3, 4, 5, 6].map((n) => { const a = Math.PI * (n % 2 ? 5 / 6 : 7 / 6); return k.tag().text(`n=${n}`).at(Rn(n) * Math.cos(a), 1, Rn(n) * Math.sin(a)) })
  const e = k.ball(0.15, k.mat(C.blue, { rough: 0.3, emissive: C.blue, glow: 0.3 })), pm = k.mat('#fff', { emissive: '#fff', glow: 0.9 })
  const ph = k.tube(new Fn((u) => [(u - 0.5) * 1.7, 0.17 * Math.sin(u * 12 * Math.PI) * Math.sin(u * Math.PI), 0]), 0.035, pm, 220), tag = k.tag('live')
  return (p, t, L) => {
    const same = p.i === p.f, dE = levelE(p.f) - levelE(p.i), emit = dE < 0, jump = Math.max(0, Math.min(1, (t - 0.5) / 0.05)), n0 = p.i, r = Rn(p.i) + (Rn(p.f) - Rn(p.i)) * jump
    const ang = (t < 0.5 ? t / n0 : 0.5 / n0 + (t - 0.5) / p.f) * 14 - 7 / n0 + 0.35; e.position.set(r * Math.cos(ang), 1, r * Math.sin(ang))
    rings.forEach((m, i) => { m.visible = L.rings; m.material = i + 1 === p.i || i + 1 === p.f ? on : off }); tn.forEach((x) => x.show(L.rings))
    const a0 = 0.35, dir = [Math.cos(a0), Math.sin(a0)], col = wlColor(wavelength(dE || 1)); pm.color.set(col); pm.emissive.set(col)
    const d = emit ? Rn(p.i) + (t - 0.5) * 9 : Rn(p.i) + (0.5 - t) * 9, vis = L.photon && !same && (emit ? t > 0.5 : t < 0.5) && d < 5.6
    ph.visible = vis; ph.position.set(dir[0] * (d + 0.4), 1, dir[1] * (d + 0.4)); ph.rotation.y = -a0
    tag.text(same ? 'لا انتقال' : `λ = ${fmt(wavelength(dE))} nm`).at(vis ? dir[0] * (d + 0.4) : 0, vis ? 1.6 : 1.75, vis ? dir[1] * (d + 0.4) : 0)
  }
}
export default build
