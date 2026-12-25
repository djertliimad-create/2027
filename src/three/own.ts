import * as THREE from 'three'
import { C, Fn, memo, type Build } from './kit'
import { motion, type Model } from '../lib/own'
import { fmt } from '../lib/format'
import type { P } from '../sims/types'

/** جسم يتحرك حسب معادلات الأستاذ: x أفقي، y شاقولي، z عمق */
export const moving = (m: Model): Build => (k) => {
  const on = m.o.pos.map((e) => !!e.trim()), lu = m.o.lu
  k.board(9, on[2] ? 5.4 : 2.6)
  const ball = k.ball(0.2, k.mat(C.red, { rough: 0.3 })), dots = k.many(0.08, k.mat(C.red, { op: 0.42 }), 24), o = k.ball(0.075, C.ink), line = k.mat(C.ink, { op: 0.4 })
  const ax = [k.arrow('#6f8488', 'x', 0.022), k.arrow('#6f8488', 'y', 0.022), k.arrow('#6f8488', 'z', 0.022)], v = k.arrow(C.blue, '\\vec v'), a = k.arrow(C.green, '\\vec a', 0.04), tE = k.tag(), tT = k.tag(), once = memo()
  let tube: THREE.Mesh | undefined, S = 1, T = 1, mid = [0, 0, 0], fv = 1, fa = 1, top = 0, peak = 0
  const base = on[1] ? 0.46 : 0.46
  const at = (r: readonly number[]): [number, number, number] => [on[0] ? (r[0] - mid[0]) * S : 0, on[1] ? base + (r[1] - mid[1]) * S : base, on[2] ? (r[2] - mid[2]) * S : 0]
  return (p, t, L) => {
    once(JSON.stringify(p), () => {
      T = m.T(p); const N = 160, rs = Array.from({ length: N + 1 }, (_, i) => m.at(p, (T * i) / N)), lo = [0, 1, 2].map((i) => Math.min(...rs.map((r) => r[i]))), hi = [0, 1, 2].map((i) => Math.max(...rs.map((r) => r[i])))
      const d = hi.map((h, i) => h - lo[i]); S = Math.min(d[0] > 0 ? (d[2] > 0 ? 5.6 : 7) / d[0] : Infinity, d[1] > 0 ? 3.5 / d[1] : Infinity, d[2] > 0 ? 4.4 / d[2] : Infinity); if (!Number.isFinite(S)) S = 1
      mid = [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]
      if (tube) { k.root.remove(tube); tube.geometry.dispose() }
      tube = d.some((x) => x * S > 0.05) ? k.tube(new Fn((u) => at(m.at(p, u * T))), 0.02, line, 160) : undefined
      let vm = 1e-12, am = 1e-12; for (let i = 0; i <= 40; i++) { const q = motion(m, p, (T * i) / 40, T); vm = Math.max(vm, Math.hypot(...q.v)); am = Math.max(am, Math.hypot(...q.a)) } fv = 1.5 / vm; fa = am < (vm / T) * 1e-4 ? 0 : 1.2 / am
      top = rs.reduce((b, r, i) => (r[1] > rs[b][1] + 1e-9 ? i : b), 0); peak = hi[1]
      const zero = [0, 1, 2].map((i) => (on[i] ? Math.max(lo[i], Math.min(hi[i], 0)) : 0)), z = at(zero), see = zero.every((x) => Math.abs(x) < 1e-12)
      o.position.set(...z); o.visible = see; ax.forEach((r, i) => r.set(z[0], z[1], z[2], i === 0 ? 1.15 : 0, i === 1 ? 1.15 : 0, i === 2 ? 1.15 : 0, on[i] && see))
      const e = at(rs[N]); tE.text(on[0] ? `x = ${fmt(rs[N][0])} ${lu}` : on[1] ? `y = ${fmt(rs[N][1])} ${lu}` : `z = ${fmt(rs[N][2])} ${lu}`).at(e[0], 0.05, 1.35).show(!on[2] && Math.abs(d[0] + d[1]) > 0)
      const h = at(rs[top]); tT.text(`y = ${fmt(peak)} ${lu}`).at(h[0] + (on[0] ? 0 : 0.95), h[1] + (on[0] ? 0.46 : 0), h[2]).show(on[1])
    })
    if (tube) tube.visible = L.path !== false
    const q = motion(m, p, t, T), [x, y, z] = at(q.r); ball.position.set(x, y, z)
    dots.begin(); if (L.dots) for (let i = 0; i <= 20; i++) { const u = (i * T) / 20; if (u <= t) dots.put(...at(m.at(p, u))) } dots.end()
    v.set(x, y, z + (on[2] ? 0 : 0.06), on[0] ? q.v[0] * fv : 0, on[1] ? q.v[1] * fv : 0, on[2] ? q.v[2] * fv : 0, L.v !== false)
    a.set(x, y, z + (on[2] ? 0 : 0.1), on[0] ? q.a[0] * fa : 0, on[1] ? q.a[1] * fa : 0, on[2] ? q.a[2] * fa : 0, !!L.a)
  }
}
/** مقادير تتغير مع الزمن: أعمدة شفافة تمتلئ حسب القيمة، بسلم واحد لكل وحدة */
export const columns = (m: Model, env: (p: P, t: number) => P): Build => (k) => {
  const n = m.ys.length, gap = 2.1, x0 = (-(n - 1) * gap) / 2, H = 3.3, y0 = 0.32, col = [C.blue, C.red, C.green]
  k.board(Math.max(4.2, n * gap + 1.4), 2.4)
  const cs = m.ys.map((y, i) => { const g = k.cyl(0.62, H, k.glass(0.22), x0 + i * gap, y0 + H / 2, 0); g.renderOrder = 3; return { bar: k.cyl(0.5, 1, k.mat(col[i], { rough: 0.35 }), x0 + i * gap, 1, 0), ring: k.cyl(0.66, 0.03, k.mat(C.ink), x0 + i * gap, y0, 0), v: k.tag(), n: k.tag().text(y.s).at(x0 + i * gap, 0.02, 1.35) } }), once = memo()
  let lo: number[] = [], hi: number[] = []
  return (p, t) => {
    once(JSON.stringify(p), () => {
      const T = m.T(p), all = m.ys.map((_, i) => Array.from({ length: 81 }, (_, j) => m.vals[i](env(p, (T * j) / 80)))), of = (i: number) => all.filter((_, j) => m.ys[j].u === m.ys[i].u).flat()
      lo = m.ys.map((_, i) => Math.min(0, ...of(i))); hi = m.ys.map((_, i) => Math.max(0, ...of(i))); hi = hi.map((h, i) => (h - lo[i] < 1e-12 ? lo[i] + 1 : h))
    })
    cs.forEach((c, i) => {
      const x = m.vals[i](env(p, t)), Y = (v: number) => y0 + ((v - lo[i]) / (hi[i] - lo[i])) * H, a = Y(Math.min(0, x)), b = Y(Math.max(0, x)), h = Math.max(0.004, b - a)
      c.bar.scale.y = h; c.bar.position.y = a + h / 2; c.ring.position.y = Y(0); c.v.text(`${m.ys[i].s} = ${fmt(x)} ${m.ys[i].u}`).at(x0 + i * gap, Y(Math.max(0, x)) + 0.34, 0.5)
    })
  }
}
