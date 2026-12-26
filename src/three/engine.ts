import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Kit, type Build, type Layers, type Update } from './kit'
import type { P, SimDef } from '../sims/types'

const scenes = import.meta.glob<{ default: Build }>('./scenes/*.ts')
export const loadScene = async (d: SimDef) => (d.scene ? d.scene() : (await scenes[`./scenes/${d.id}.ts`]()).default)

export class Engine {
  private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
  private ctl: OrbitControls; private kit = new Kit(); private upd?: Update; private dirty = true; private raf = 0; private ro: ResizeObserver
  private over = document.createElement('div'); private v = new THREE.Vector3(); private look: THREE.Vector3; private dir: THREE.Vector3; private dist: number; private k = 1; private touched = false
  private w = 1; private h = 1

  constructor(private host: HTMLElement, def: SimDef, inline = false) {
    this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap
    this.r.domElement.className = 'gl'; this.r.domElement.setAttribute('aria-hidden', 'true'); this.over.className = 'tags3'; host.append(this.r.domElement, this.over)
    const pm = new THREE.PMREMGenerator(this.r), env = new RoomEnvironment()
    this.scene.environment = pm.fromScene(env, 0.04).texture; this.scene.environmentIntensity = 0.75; pm.dispose()
    const sun = new THREE.DirectionalLight('#fff', 2.1); sun.position.set(-4, 9, 6); sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 26 })
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.16 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true
    floor.visible = !['satellite', 'fission', 'bohr'].includes(def.id)
    this.scene.add(sun, new THREE.HemisphereLight('#fff', '#999', 0.5), floor, this.kit.root)
    this.look = new THREE.Vector3(...def.camera.look); this.dir = new THREE.Vector3(...def.camera.pos).sub(this.look); this.dist = this.dir.length(); this.dir.normalize()
    this.ctl = new OrbitControls(this.cam, this.r.domElement); this.ctl.target.copy(this.look); this.ctl.enableDamping = true; this.ctl.enablePan = false; this.ctl.maxPolarAngle = 1.72; if (inline) { this.ctl.enableZoom = false; this.r.domElement.style.touchAction = 'pan-y' } // داخل الدرس: لا نحبس تمرير الصفحة
    this.ctl.addEventListener('change', () => (this.dirty = true)); this.ctl.addEventListener('start', () => (this.touched = true))
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(host); this.size()
    // هاتف ضعيف: إذا بقي الإطار أبطأ من 30 مللي ثانية نخفض الدقة ثم نلغي الظلال
    let last = 0, sum = 0, n = 0
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop); this.ctl.update()
      if (!this.dirty) { last = 0; return }
      if (last && now - last < 400) { sum += now - last; if (++n === 24) { if (sum / n > 30) this.lighter(); sum = n = 0 } }
      last = now; this.dirty = false; this.r.render(this.scene, this.cam); this.place()
    }
    this.raf = requestAnimationFrame(loop)
  }
  private lighter() {
    const q = this.r.getPixelRatio()
    if (q > 1) this.r.setPixelRatio(Math.max(1, q - 0.5)); else if (this.r.shadowMap.enabled) { this.r.shadowMap.enabled = false; this.scene.traverse((o) => { const m = (o as THREE.Mesh).material; ([] as THREE.Material[]).concat(m ?? []).forEach((x) => (x.needsUpdate = true)) }) } else if (q > 0.7) this.r.setPixelRatio(0.7)
    this.dirty = true
  }
  build(b: Build) { this.upd = b(this.kit); this.kit.tags.forEach((t) => this.over.append(t.el)) }
  set(p: P, t: number, L: Layers) { this.upd?.(p, t, L); this.over.style.display = L.tags === false ? 'none' : ''; this.dirty = true }
  view(name: 'home' | 'front' | 'top' | 'side') {
    const d = name === 'home' ? this.dir : new THREE.Vector3(...({ front: [0, 0.12, 1], top: [0, 1, 0.01], side: [1, 0.15, 0.01] } as const)[name]).normalize()
    this.cam.position.copy(this.look).addScaledVector(d, this.dist * this.k); this.touched = name !== 'home'; this.ctl.update(); this.dirty = true
  }
  zoom(f: number) { this.touched = true; this.cam.position.sub(this.look).multiplyScalar(f).add(this.look); this.ctl.update(); this.dirty = true }
  private size() {
    this.w = this.host.clientWidth || 1; this.h = this.host.clientHeight || 1
    this.r.setSize(this.w, this.h); this.cam.aspect = this.w / this.h; this.cam.updateProjectionMatrix()
    this.k = Math.max(1, 1.45 / this.cam.aspect); this.ctl.minDistance = this.dist * 0.35; this.ctl.maxDistance = this.dist * this.k * 1.8
    if (!this.touched) this.view('home'); this.dirty = true
  }
  private place() {
    for (const t of this.kit.tags) {
      this.v.copy(t.pos).project(this.cam)
      const on = t.on && this.v.z < 1
      t.el.style.visibility = on ? '' : 'hidden'
      if (on) t.el.style.transform = `translate(${((this.v.x + 1) / 2) * this.w}px,${((1 - this.v.y) / 2) * this.h}px) translate(-50%,-50%)`
    }
  }
  dispose() {
    cancelAnimationFrame(this.raf); this.ro.disconnect(); this.ctl.dispose()
    this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); ([] as THREE.Material[]).concat(m.material ?? []).forEach((x) => x.dispose()) })
    this.scene.environment?.dispose(); this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); this.over.remove()
  }
}
