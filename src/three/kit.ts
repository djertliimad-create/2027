import { bidi, isArabic } from '../lib/bidi'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { symParts } from '../lib/sym'
import { tex } from '../lib/tex'
import type { P } from '../sims/types'

export const C = { ink: '#2c3d40', white: '#ffffff', red: '#c94b35', blue: '#2f6dbd', green: '#23855c', yellow: '#e8b93f', purple: '#7356bb', grey: '#c6cfd1', copper: '#c0734a', zinc: '#9aa7ad', sky: '#66b2d4' }
export type Layers = Record<string, boolean>
export type Update = (p: P, t: number, L: Layers) => void
export type Build = (k: Kit) => Update
export type V3 = [number, number, number]
const UP = new THREE.Vector3(0, 1, 0)
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3(), COL = new THREE.Color()

export class Tag {
  el = document.createElement('div'); pos = new THREE.Vector3(); on = true; private last = ''
  constructor(cls = '') { this.el.className = 'tag3 ' + cls; this.el.dir = 'ltr' }
  text(s: string) { if (s !== this.last) { this.last = s; this.el.dir = isArabic(s) ? 'rtl' : 'ltr'; this.el.replaceChildren(...symParts(bidi(s)).map((x) => { if (!x.sub) return document.createTextNode(x.t); const e = document.createElement('sub'); e.textContent = x.t; return e })) } return this }
  math(s: string) { if (s !== this.last) { this.last = s; this.el.innerHTML = tex(s) } return this }
  at(x: number, y: number, z: number) { this.pos.set(x, y, z); return this }
  show(b: boolean) { this.on = b; return this }
}
/** سهم ثلاثي الأبعاد لتمثيل شعاع: نقطة تطبيق + مركبات */
export class Arrow {
  g = new THREE.Group(); private s: THREE.Mesh; private h: THREE.Mesh; tag?: Tag; private r: number
  constructor(k: Kit, color: string, r = 0.05, label?: string) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
    this.r = r
    this.s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14), m); this.h = new THREE.Mesh(new THREE.ConeGeometry(r * 2.7, r * 6.5, 20), m)
    this.g.add(this.s, this.h); k.root.add(this.g)
    if (label) { this.tag = k.tag('vec').math(label); this.tag.el.style.background = color }
  }
  set(x: number, y: number, z: number, dx: number, dy: number, dz: number, on = true, tagOn = true) {
    const len = Math.hypot(dx, dy, dz), v = on && len > 0.04
    this.g.visible = v; this.tag?.show(v && tagOn)
    if (!v) return
    const head = Math.min(this.r * 6.5, len * 0.6), f = head / (this.r * 6.5), body = len - head
    this.g.position.set(x, y, z); this.g.quaternion.setFromUnitVectors(UP, A.set(dx / len, dy / len, dz / len))
    this.s.scale.set(1, Math.max(body, 1e-3), 1); this.s.position.y = body / 2
    this.h.scale.setScalar(f); this.h.position.y = body + head / 2
    this.tag?.at(x + (dx / len) * (len + 0.24), y + (dy / len) * (len + 0.24), z + (dz / len) * (len + 0.24))
  }
}
/** مجموعة كرات أو أشكال متكررة تُحرَّك فرديا */
export class Many {
  m: THREE.InstancedMesh; private i = 0
  constructor(k: Kit, geo: THREE.BufferGeometry, mat: THREE.Material, public n: number) {
    this.m = new THREE.InstancedMesh(geo, mat, n); this.m.frustumCulled = false; this.m.castShadow = true; k.root.add(this.m)
  }
  begin() { this.i = 0; return this }
  put(x: number, y: number, z: number, s = 1, color?: string) {
    if (this.i >= this.n) return
    this.m.setMatrixAt(this.i, M.compose(A.set(x, y, z), Q.identity(), B.set(s, s, s)))
    if (color) this.m.setColorAt(this.i, COL.set(color))
    this.i++
  }
  end() { this.m.count = this.i; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true }
}
/** خرزات تتحرك على مسار: إلكترونات أو شوارد */
export class Flow {
  private pts: THREE.Vector3[]; private many: Many
  constructor(k: Kit, curve: THREE.Curve<THREE.Vector3>, private n: number, r: number, color: string) {
    this.pts = curve.getSpacedPoints(500); this.many = new Many(k, new THREE.SphereGeometry(r, 14, 10), k.mat(color, { emissive: color, glow: 0.35 }), n)
  }
  set(phase: number, on = true) {
    this.many.m.visible = on; if (!on) return
    this.many.begin()
    for (let i = 0; i < this.n; i++) {
      const s = (((i / this.n + phase) % 1) + 1) % 1, p = s * 500, j = Math.min(499, Math.floor(p)), a = this.pts[j], b = this.pts[j + 1], u = p - j
      this.many.put(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u)
    }
    this.many.end()
  }
}
interface MatO { rough?: number; metal?: number; op?: number; emissive?: string; glow?: number; side?: THREE.Side }
export class Kit {
  root = new THREE.Group(); tags: Tag[] = []
  mat(color: string, o: MatO = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.55, metalness: o.metal ?? 0, transparent: o.op !== undefined, opacity: o.op ?? 1, depthWrite: o.op === undefined, emissive: o.emissive ?? '#000', emissiveIntensity: o.glow ?? 0, side: o.side ?? THREE.FrontSide })
  }
  glass(op = 0.2) { return new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, envMapIntensity: 1.6 }) }
  add<T extends THREE.Object3D>(o: T, parent: THREE.Object3D = this.root) { parent.add(o); return o }
  mesh(g: THREE.BufferGeometry, m: THREE.Material | string, x = 0, y = 0, z = 0, parent: THREE.Object3D = this.root) {
    const o = new THREE.Mesh(g, typeof m === 'string' ? this.mat(m) : m)
    o.position.set(x, y, z); const tr = (o.material as THREE.Material).transparent; o.castShadow = !tr; o.receiveShadow = !tr
    parent.add(o); return o
  }
  box(w: number, h: number, d: number, m: THREE.Material | string, x = 0, y = 0, z = 0, r = 0.06, parent?: THREE.Object3D) { return this.mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z, parent) }
  cyl(r: number, h: number, m: THREE.Material | string, x = 0, y = 0, z = 0, r2 = r, parent?: THREE.Object3D) { return this.mesh(new THREE.CylinderGeometry(r, r2, h, 48), m, x, y, z, parent) }
  ball(r: number, m: THREE.Material | string, x = 0, y = 0, z = 0, parent?: THREE.Object3D) { return this.mesh(new THREE.SphereGeometry(r, 40, 28), m, x, y, z, parent) }
  tube(curve: THREE.Curve<THREE.Vector3>, r: number, m: THREE.Material | string, seg = 160, closed = false, parent?: THREE.Object3D) { return this.mesh(new THREE.TubeGeometry(curve, seg, r, 12, closed), m, 0, 0, 0, parent) }
  arrow(color: string, label?: string, r?: number) { return new Arrow(this, color, r, label) }
  tag(cls = '') { const t = new Tag(cls); this.tags.push(t); return t }
  many(r: number, color: string | THREE.Material, n: number, seg = 16) { return new Many(this, new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), typeof color === 'string' ? this.mat(color) : color, n) }
  flow(c: THREE.Curve<THREE.Vector3>, n: number, r = 0.07, color = C.blue) { return new Flow(this, c, n, r, color) }
  /** لوح أبيض يحمل التجربة */
  board(w: number, d: number, y = 0.12) { return this.box(w, 0.24, d, this.mat(C.white, { rough: 0.8 }), 0, y, 0, 0.1) }
  beaker(r: number, h: number, x = 0, y = 0, z = 0) {
    const p = [[0, 0], [r - 0.08, 0], [r, 0.08], [r, h - 0.06], [r + 0.09, h], [r + 0.04, h], [r - 0.05, h - 0.08], [r - 0.05, 0.1], [r - 0.1, 0.06], [0, 0.06]].map(([a, b]) => new THREE.Vector2(a, b))
    const o = this.mesh(new THREE.LatheGeometry(p, 64), this.glass(0.28), x, y, z); o.renderOrder = 3
    for (let i = 1; i < 5; i++) this.box(0.02, 0.018, i % 2 ? 0.22 : 0.36, this.mat(C.ink, { op: 0.45 }), x + r * Math.cos(0.9), y + (h * i) / 5.5, z + r * Math.sin(0.9)).rotation.y = -0.9
    return o
  }
  /** سائل: أسطوانة وحدة نغيّر ارتفاعها ولونها */
  liquid(r: number, x: number, y: number, z: number, color: string, op = 0.5) {
    const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.15, transparent: true, opacity: op, depthWrite: false }), o = this.mesh(new THREE.CylinderGeometry(r, r, 1, 56), m, x, y, z)
    o.renderOrder = 2
    return { o, m, set: (h: number, c?: string, a?: number) => { o.visible = h > 0.005; o.scale.y = Math.max(h, 0.001); o.position.y = y + h / 2; if (c) m.color.set(c); if (a !== undefined) m.opacity = a } }
  }
}
export const lerpColor = (a: string, b: string, u: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, u))).getHexString()
/** مسار من قطع مستقيمة بزوايا مدورة */
export function path(points: V3[], r = 0.25) {
  const v = points.map((p) => new THREE.Vector3(...p)), c = new THREE.CurvePath<THREE.Vector3>()
  let from = v[0]
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i].clone().add(v[i - 1].clone().sub(v[i]).setLength(r)), b = v[i].clone().add(v[i + 1].clone().sub(v[i]).setLength(r))
    c.add(new THREE.LineCurve3(from, a)); c.add(new THREE.QuadraticBezierCurve3(a, v[i], b)); from = b
  }
  c.add(new THREE.LineCurve3(from, v[v.length - 1]))
  return c
}
export class Fn extends THREE.Curve<THREE.Vector3> {
  constructor(private f: (u: number) => V3) { super() }
  getPoint(u: number, out = new THREE.Vector3()) { return out.set(...this.f(u)) }
}
/** ينفذ البناء فقط عند تغير المفتاح (لإعادة بناء هندسة مكلفة) */
export function memo() { let k = ''; return (key: string, f: () => void) => { if (key !== k) { k = key; f() } } }
