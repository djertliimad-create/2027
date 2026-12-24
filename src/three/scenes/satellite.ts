import * as THREE from 'three'
import { C, Fn, memo, type Build } from '../kit'
import { orb } from '../../sims/defs'
import { orbit, rng } from '../../physics'
import { fmt } from '../../lib/format'
/** خطوط ساحلية مبسطة جدا (خط الطول، خط العرض) */
const LAND: number[][] = [
  [-17, 15, -10, 30, -6, 36, 10, 37, 20, 32, 32, 31, 35, 27, 43, 12, 51, 12, 42, -2, 40, -15, 35, -24, 27, -34, 18, -34, 12, -17, 9, -1, 9, 4, -8, 4, -17, 12],
  [-9, 37, -9, 43, -2, 48, 5, 53, 10, 57, 5, 61, 20, 70, 40, 67, 70, 72, 105, 77, 140, 73, 178, 68, 165, 60, 155, 52, 140, 54, 130, 42, 126, 35, 121, 30, 108, 20, 105, 9, 100, 14, 95, 17, 88, 22, 80, 13, 77, 8, 72, 20, 58, 25, 50, 30, 56, 25, 52, 17, 43, 13, 35, 29, 36, 36, 27, 37, 22, 38, 14, 42, 3, 43],
  [-165, 62, -155, 71, -125, 70, -95, 72, -80, 68, -60, 55, -66, 45, -80, 32, -81, 26, -90, 30, -97, 26, -95, 18, -87, 20, -83, 9, -79, 8, -92, 14, -105, 21, -117, 33, -124, 45, -135, 58, -150, 60],
  [-79, 8, -62, 10, -50, 0, -35, -7, -40, -22, -55, -35, -65, -45, -68, -54, -74, -50, -71, -20, -81, -5], [-50, 60, -22, 70, -20, 80, -60, 80, -55, 68],
  [114, -22, 130, -12, 137, -15, 142, -11, 153, -27, 148, -38, 138, -34, 116, -34], [-180, -72, 180, -72, 180, -90, -180, -90],
]
function skin(id: number) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d')!, r = rng(id + 3)
  const fill = (s: string) => { g.fillStyle = s; g.fillRect(0, 0, 1024, 512) }
  if (id === 0) {
    fill('#2f6bff'); LAND.forEach((l, i) => { g.fillStyle = g.strokeStyle = i === 4 || i === 6 ? '#fff' : '#5fd08a'; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath(); for (let j = 0; j < l.length; j += 2) g.lineTo(((l[j] + 180) / 360) * 1024, ((90 - l[j + 1]) / 180) * 512); g.closePath(); g.fill(); g.stroke() })
  } else if (id === 3) ['#e9cfae', '#c98f63', '#f0dfc6', '#b8764b', '#ecd3b4', '#d2a077', '#f3e4cf', '#c48457', '#e6c9a6'].forEach((s, i) => { g.fillStyle = s; g.fillRect(0, (i * 512) / 9, 1024, 60) })
  else { fill(id === 1 ? '#d5d7dc' : '#e0693a'); for (let i = 0; i < 70; i++) { g.fillStyle = id === 1 ? '#b4b8c0' : '#c2522a'; g.beginPath(); g.ellipse(r() * 1024, 60 + r() * 390, 6 + r() * 26, 5 + r() * 18, 0, 0, 7); g.fill() } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
}
const build: Build = (k) => {
  const planet = k.add(new THREE.Group()), mat = k.mat('#ffffff', { rough: 0.7 }); planet.position.y = 1; const globe = k.ball(1, mat, 0, 0, 0, planet)
  const spot = k.ball(0.055, k.mat(C.red, { emissive: C.red, glow: 0.6 }), 1, 0, 0, planet)
  const sat = k.add(new THREE.Group()); k.box(0.2, 0.2, 0.24, k.mat(C.white, { rough: 0.3 }), 0, 0, 0, 0.03, sat); for (const s of [-1, 1]) k.box(0.4, 0.02, 0.2, k.mat('#2340c9', { metal: 0.3, rough: 0.3 }), s * 0.34, 0, 0, 0.008, sat)
  const v = k.arrow(C.ink, '\\vec v'), F = k.arrow(C.red, '\\vec F'), tag = k.tag('live'), dz = k.tag().text('الجزائر')
  const once = memo(), skinOnce = memo(), dyn = k.add(new THREE.Group()), lineM = k.mat(C.ink, { rough: 0.6 }), sec = [k.mat(C.purple, { op: 0.4, side: THREE.DoubleSide }), k.mat(C.white, { op: 0.55, side: THREE.DoubleSide })]
  let path: THREE.Mesh, areas: THREE.Mesh[] = []
  return (p, t, L) => {
    const o = orb(p), S = Math.min(3.3 / (o.a * (1 + p.e)), 1.3 / o.b.R), R = S * o.b.R, pt = (u: number) => { const q = orbit(o.b.M, o.a, p.e, u); return [q.x * S, 1, -q.y * S] as [number, number, number] }
    skinOnce(String(p.pl), () => { mat.map?.dispose(); mat.map = skin(p.pl); mat.needsUpdate = true })
    once([p.h, p.e, p.pl].join(), () => {
      dyn.children.slice().forEach((c) => { dyn.remove(c); (c as THREE.Mesh).geometry.dispose() })
      const b = o.a * Math.sqrt(1 - p.e ** 2); path = k.tube(new Fn((u) => { const a = u * 2 * Math.PI; return [(Math.cos(a) - p.e) * o.a * S, 1, -b * Math.sin(a) * S] }), 0.014, lineM, 200, true, dyn); path.castShadow = false
      const T = orbit(o.b.M, o.a, 0, 0).T; areas = Array.from({ length: 8 }, (_, i) => {
        const vtx: number[] = []; for (let j = 0; j < 14; j++) vtx.push(0, 1, 0, ...pt(((i + j / 14) * T) / 8), ...pt(((i + (j + 1) / 14) * T) / 8))
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(vtx, 3)); g.computeVertexNormals(); return k.mesh(g, sec[i % 2], 0, 0, 0, dyn)
      })
    })
    path.visible = L.path; areas.forEach((a) => (a.visible = L.areas))
    globe.scale.setScalar(R); spot.position.set(R, 0, 0); spot.scale.setScalar(Math.max(0.6, R)); const rot = (2 * Math.PI * t * 3600) / o.b.day; planet.rotation.y = rot
    const s = orbit(o.b.M, o.a, p.e, t * 3600), q = pt(t * 3600), a = pt(t * 3600 + s.T * 1e-4), d = Math.hypot(a[0] - q[0], a[2] - q[2]), vs = Math.min(1.5, 0.95 * (s.v / Math.sqrt((6.674e-11 * o.b.M) / o.a)))
    sat.position.set(...q); sat.rotation.y = Math.atan2(-q[2], q[0]); v.set(...q, ((a[0] - q[0]) / d) * vs, 0, ((a[2] - q[2]) / d) * vs, L.vec)
    const r = Math.hypot(q[0], q[2]), gap = r - R, fl = Math.min(gap * 0.8, 0.9 * (o.a * S / r) ** 2); F.set(...q, (-q[0] / r) * fl, 0, (-q[2] / r) * fl, L.vec)
    tag.text(`v = ${fmt(s.v / 1e3)} km/s`).at(q[0], 0.52, q[2])
    const lon = (3 * Math.PI) / 180 + rot, lat = (28 * Math.PI) / 180, z = -Math.cos(lat) * Math.sin(lon); dz.at(R * 1.08 * Math.cos(lat) * Math.cos(lon), 1 + R * 1.08 * Math.sin(lat), R * 1.08 * z).show(p.pl === 0 && z > -0.25 && !(gap < 2.4 && Math.cos(lon - Math.atan2(-q[2], q[0])) > 0.8))
  }
}
export default build
