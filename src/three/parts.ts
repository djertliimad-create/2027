import * as THREE from 'three'
import { C, Fn, type Kit } from './kit'

/** بطارية شاقولية؛ القطب الموجب في الأسفل إذا كان down */
export function battery(k: Kit, x: number, y: number, down = true) {
  const g = k.add(new THREE.Group()); g.position.set(x, y, 0); if (down) g.rotation.z = Math.PI
  k.cyl(0.36, 0.85, C.ink, 0, -0.18, 0, 0.36, g); k.cyl(0.365, 0.42, k.mat(C.yellow, { rough: 0.35 }), 0, 0.45, 0, 0.365, g); k.cyl(0.13, 0.1, k.mat(C.grey, { metal: 0.8, rough: 0.3 }), 0, 0.71, 0, 0.13, g)
  return g
}
export function resistor(k: Kit, x: number, y: number) {
  const g = k.add(new THREE.Group()); g.position.set(x, y, 0); g.rotation.z = Math.PI / 2
  k.mesh(new THREE.CapsuleGeometry(0.25, 0.95, 8, 32), k.mat('#f3e3c3', { rough: 0.7 }), 0, 0, 0, g)
  ;[[-0.36, C.red], [-0.12, C.ink], [0.12, C.yellow], [0.4, '#b98a2f']].forEach(([p, c]) => k.cyl(0.256, 0.1, c as string, 0, p as number, 0, 0.256, g))
  return g
}
export function coil(k: Kit, x: number, y: number, len = 2.6, r = 0.62, turns = 12) {
  k.tube(new Fn((u) => { const a = u * turns * Math.PI * 2; return [x - len / 2 + len * u, y + r * Math.cos(a), r * Math.sin(a)] }), 0.06, k.mat(C.copper, { metal: 0.65, rough: 0.3 }), turns * 28)
  const m = k.mat(C.purple, { op: 0.5 })
  const lines: THREE.Mesh[] = []
  for (const [a, b] of [[len * 0.72, 0.5], [len * 0.98, 0.95]]) for (let i = 0; i < 5; i++) {
    const th = (Math.PI * i) / 4
    lines.push(k.tube(new Fn((u) => { const s = u * 2 * Math.PI, rad = 0.22 + b * (1 - Math.cos(s)); return [x - a * Math.sin(s), y + rad * Math.sin(th), rad * Math.cos(th)] }), 0.018, m, 90, true))
  }
  return { field: (v: number, on: boolean) => { m.opacity = 0.08 + 0.75 * v; lines.forEach((l) => { l.visible = on && v > 0.02; l.castShadow = false }) } }
}
/** لبوسا مكثفة مع شحناتهما */
export function plates(k: Kit, x: number, y: number) {
  const m = k.mat('#e8eaee', { metal: 0.75, rough: 0.25 })
  k.box(0.08, 1.55, 1.55, m, x - 0.45, y, 0, 0.03); k.box(0.08, 1.55, 1.55, m, x + 0.45, y, 0, 0.03)
  const plus = k.many(0.075, k.mat(C.red, { emissive: C.red, glow: 0.35 }), 50), minus = k.many(0.075, k.mat(C.blue, { emissive: C.blue, glow: 0.35 }), 50)
  return (level: number, on: boolean) => {
    plus.begin(); minus.begin()
    const n = on ? Math.min(25, Math.round(Math.abs(level) * 25)) : 0, L = level >= 0 ? plus : minus, R = level >= 0 ? minus : plus
    for (let i = 0; i < n; i++) { const j = (i * 7) % 25, a = (Math.floor(j / 5) - 2) * 0.3, b = ((j % 5) - 2) * 0.3; L.put(x - 0.36, y + a, b); R.put(x + 0.36, y + a, b) }
    plus.end(); minus.end()
  }
}
export function lamp(k: Kit, x: number, y: number) {
  const m = k.mat('#fff6c8', { op: 0.75, emissive: '#ffcf3a', glow: 0, rough: 0.1 })
  k.ball(0.42, m, x, y + 0.42, 0); k.cyl(0.2, 0.3, k.mat(C.grey, { metal: 0.7, rough: 0.35 }), x, y, 0)
  const L = new THREE.PointLight('#ffd76a', 0, 9); L.position.set(x, y + 0.5, 0.4); k.add(L)
  return (v: number) => { m.emissiveIntensity = 0.05 + 2.6 * v; L.intensity = 16 * v }
}
