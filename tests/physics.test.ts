import { describe, expect, it } from 'vitest'
import * as f from '../src/physics'
import { fmt, short, ticks } from '../src/lib/format'

const near = (a: number, b: number, rel = 0.01) => expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-12)
const diff = (g: (t: number) => number, t: number, h = 1e-6) => (g(t + h) - g(t - h)) / (2 * h)

describe('الكهرباء', () => {
  it('RC: عند τ تبلغ u_C نسبة 63% وتتحقق المعادلة التفاضلية', () => {
    const s = f.rc(1e3, 1e-6, 10, 1e-3, true)
    near(s.uC, 6.32); near(s.uC + s.uR, 10)
    const t = 7e-4, u = (x: number) => f.rc(1e3, 1e-6, 10, x, true).uC
    near(1e-3 * diff(u, t, 1e-8) + u(t), 10, 1e-4)
    near(f.rc(1e3, 1e-6, 10, 1e-3, false).uC, 3.68)
  })
  it('RL: قانون جمع التوترات في كل لحظة', () => {
    for (const t of [0, 0.01, 0.05]) { const s = f.rl(20, 0.4, 6, t, true); near(s.uL + s.uR, 6) }
    near(f.rl(20, 0.4, 6, 10, true).i, 0.3)
    near(f.rl(20, 0.4, 6, 0, false).uL, -6)
    // وشيعة (L, r): u_b + u_R = E عند الغلق و 0 عند الفتح، والنظام الدائم u_b = r·I₀
    for (const t of [0, 0.004, 0.02]) { const a = f.rl(50, 0.3, 6, t, true, 10), b = f.rl(50, 0.3, 6, t, false, 10); near(a.ub + a.uR, 6); expect(Math.abs(b.ub + b.uR)).toBeLessThan(1e-12) }
    near(f.rl(50, 0.3, 6, 1, true, 10).ub, 1); near(f.rl(50, 0.3, 6, 0, true, 10).tau, 5e-3); near(f.rl(50, 0.3, 6, 0, false, 10).ub, -5)
  })
  it('مهتز: يحقق x″+2δx′+ω₀²x=0 في الأنظمة الثلاثة', () => {
    for (const d of [0, 1, 5, 9]) for (const t of [0.1, 0.4, 1]) {
      const x = (u: number) => f.damped(5, d, u).x, v = (u: number) => f.damped(5, d, u).v
      expect(Math.abs(diff(x, t) - v(t))).toBeLessThan(1e-5)
      expect(Math.abs(diff(v, t) + 2 * d * v(t) + 25 * x(t))).toBeLessThan(1e-4)
    }
  })
  it('RLC مثالية تحفظ الطاقة', () => {
    const W0 = 0.5 * 1e-6 * 100
    for (const t of [0, 1e-3, 3.3e-3]) { const s = f.rlc(0.1, 1e-6, 0, 10, t); near(s.WC + s.WL, W0, 1e-6) }
  })
})
describe('النووي', () => {
  it('طاقات الربط لكل نوية توافق القيم المجدولة', () => {
    const E = (s: string, A: number) => f.binding(f.NUCLIDES.find((n) => n.sym === s && n.A === A)!).perNucleon
    near(E('He', 4), 7.07); near(E('Fe', 56), 8.79); near(E('U', 235), 7.59); near(E('H', 2), 1.11); near(E('C', 12), 7.68)
  })
  it('التناقص العشوائي يتبع القانون الأسي', () => {
    const d = f.decayTimes(20000, 3)
    near(d.filter((t) => t > 1).length, 10000, 0.03); near(d.filter((t) => t > 3).length, 2500, 0.06)
  })
})
describe('الكيمياء', () => {
  it('المعايرة: pH ابتدائي، نصف التكافؤ، التكافؤ', () => {
    const hcl = { kind: 'acid' as const, pKa: -7, ca: 0.01, va: 20, cb: 0.01 }
    near(f.pH(hcl, 0), 2); near(f.pH(hcl, 20), 7)
    const ac = { kind: 'acid' as const, pKa: 4.75, ca: 0.1, va: 20, cb: 0.1 }
    near(f.pH(ac, 10), 4.75); near(f.pH(ac, 20), 8.72); near(f.pH(ac, 0), 2.88)
    const nh3 = { kind: 'base' as const, pKa: 9.25, ca: 0.1, va: 20, cb: 0.1 }
    near(f.pH(nh3, 0), 11.12); near(f.pH(nh3, 10), 9.25); near(f.pH(nh3, 20), 5.27)
  })
  it('الأسترة: المردود 67% لكحول أولي والحل العددي يؤول إلى التوازن', () => {
    near(f.esterEq(1, 1, 4), 0.667)
    const tab = f.esterTable(1, 1, 4, 1, false, 20)
    near(tab[600], 0.667, 0.005); near(f.esterEq(1, 1, 0.00277), 0.05, 0.02); near(f.esterEq(1, 1, 2.25), 0.6)
  })
  it('الناقلية المصححة: قطعتان مستقيمتان ميلهما يتغير عند التكافؤ', () => {
    const hcl = { kind: 'acid' as const, pKa: -7, ca: 0.1, va: 10, cb: 0.1 }, g = (v: number) => f.sigma(hcl, v, f.LAMBDA.Cl)
    near(g(4) - g(2), g(8) - g(6), 1e-3); near(g(14) - g(12), g(18) - g(16), 1e-3)
    expect(g(4)).toBeLessThan(g(2)); expect(g(14)).toBeGreaterThan(g(12)); near(g(0), 4.26)
    const nh3 = { kind: 'base' as const, pKa: 9.2, ca: 0.1, va: 10, cb: 0.1 }; expect(f.sigma(nh3, 10, f.LAMBDA.NH4)).toBeGreaterThan(f.sigma(nh3, 2, f.LAMBDA.NH4))
  })
  it('السرعة تزداد بالحرارة', () => expect(f.rateConstant(40, 0.2, false)).toBeGreaterThan(f.rateConstant(20, 0.2, false)))
})
describe('الميكانيك', () => {
  it('السقوط في مائع: السرعة الحدية والمعادلة التفاضلية', () => {
    const s = f.fall(0.02, 0.1, 0.2, 0.15)
    near(0.02 * s.a, s.P - s.Pi - s.f, 1e-9); near(f.fall(0.02, 0.1, 0.2, 50).v, s.vl)
  })
  it('القذيفة: المدى الأعظم عند 45°', () => {
    near(f.projectile(20, 45, 0, 9.8).range, 40.8)
    expect(f.projectile(20, 44, 0, 9.8).range).toBeLessThan(f.projectile(20, 45, 0, 9.8).range)
    const p = f.projectile(10, 60, 2, 9.8); expect(Math.abs(p.at(p.tf).z)).toBeLessThan(1e-9)
  })
  it('القمر الجيومستقر على ارتفاع 35 800 km', () => {
    const E = f.PLANETS[0]; near(f.orbit(E.M, E.R + 3.58e7, 0, 0).T, 86160, 0.005); near(f.orbit(E.M, E.R + 3.58e7, 0, 0).v, 3075)
  })
  it('كبلر الثاني: الحفاظ على السرعة المساحية', () => {
    const E = f.PLANETS[0], a = 2e7, L = (t: number) => { const h = 0.5, p = f.orbit(E.M, a, 0.5, t), q = f.orbit(E.M, a, 0.5, t + h); return p.x * q.y - p.y * q.x }
    near(L(100), L(9000), 1e-3)
  })
  it('المستوي المائل: ساكن إذا كان الاحتكاك كافيا', () => {
    expect(f.incline(1, 10, 5).a).toBe(0); near(f.incline(2, 30, 2).a, 3.9)
  })
  it('المستوي الأفقي مع قوة جر: a = (F·cosβ − f)/m و R = mg − F·sinβ', () => {
    const s = f.incline(10, 0, 20, 40, 30); near(s.a, 1.464); near(s.N, 78)
  })
  it('النواس: الدور الدقيق يوافق الحل العددي', () => {
    const T = f.pendulumPeriod(1, 1, 9.8), tab = f.pendulumTable(1, 1, 9.8, T)
    near(tab.th[1200], 1, 1e-4); near(f.pendulumPeriod(1, 0.05, 9.8), 2.007, 0.001)
  })
  it('بالمر: الخط الأحمر 656 nm', () => near(f.wavelength(f.levelE(3) - f.levelE(2)), 656, 0.002))
})
describe('التنسيق', () => {
  it('أعداد', () => {
    expect(fmt(3.14159)).toBe('3,14'); expect(fmt(-0.00012)).toBe('−1,20×10⁻⁴'); expect(short(0.5)).toBe('0,5')
    expect(ticks(0, 10)).toEqual([0, 2, 4, 6, 8, 10])
  })
})
