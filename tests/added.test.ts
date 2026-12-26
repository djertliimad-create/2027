import { describe, expect, it } from 'vitest'
import { EXERCISES, theory } from '../src/lib/content'
import { compose } from '../src/lib/maker'
import { GR2 } from '../src/figures/g2'

/** الأسئلة والتمارين المضافة من ملفات الأستاذ حتى تكون التمارين شاملة: كل رقم يعاد حسابه */
const near = (a: number, b: number, rel = 0.02) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-300)
const { LN2, log, log10, exp, sqrt, cos, sin, atan, PI } = Math, D = PI / 180, NA = 6.02e23, Y = 3.156e7, J = 1.6e-13
const f = (id: string, x: number, i = 0) => GR2[id].c[i].f(x)
const q = (id: string) => EXERCISES.find((e) => e.id === id)!.steps.map((s) => s.q).join('\n')

describe('شمول تمارين الملفات', () => {
  it('التمارين الناقصة صارت موجودة ومحلولة', () => {
    for (const [id, n] of [['proj-serve', 5], ['proj-shotgraph', 5], ['th-ac1', 16], ['th-ac2', 12], ['th-ac3', 7], ['th-ac4', 16], ['pf-rest', 7], ['th-nu1', 10], ['th-nu2', 13], ['th-nu3', 8]] as [string, number][]) { const e = EXERCISES.find((x) => x.id === id)!; expect(e.steps.length, id).toBe(n); for (const s of e.steps) expect(s.a.length, s.q).toBeGreaterThan(0) }
  })
  it('جدول التقدم مطلوب في كل تمرين متابعة زمنية من ملفات الوحدة 1', () => { for (const id of ['tit-h2o2', 'tit-bromate', 'tit-persulfate', 'tit-hydrate', 'tit-javel', 'con-lactic', 'con-benzyl', 'con-zinc-iodine', 'con-chalk', 'con-aluminium', 'con-ester-two', 'gas-zinc', 'gas-bicarbonate', 'gas-h2o2', 'gas-coffee', 'gas-calcium', 'gas-cosmetic', 'gas-stoich']) expect(q(id), id).toMatch(/جدول (ال)?تقدم/) })
  it('الأسئلة النظرية لا تدخل في ورقة يختارها التطبيق', () => {
    expect(EXERCISES.filter(theory)).toHaveLength(7)
    for (let i = 0; i < 8; i++) for (const kind of ['quiz', 'exam', 'bac'] as const) for (const ids of compose({ stream: 'SE', units: [4, 5], min: kind === 'quiz' ? 60 : 0, level: 1, kind })) expect(ids.some((id) => theory({ id }))).toBe(false)
  })
})
describe('الوحدة 2: التمارين المضافة', () => {
  it('إرسال التنس', () => { const v = 12 * sqrt(9.8 / 2), t = 12 / v; near(v, 26.6, 3e-3); near(t, 0.452, 2e-3); near(9.8 * t, 4.43, 2e-3); near(Math.hypot(v, 9.8 * t), 26.9, 3e-3); near(atan((9.8 * t) / v) / D, 9.5, 5e-3); near(sqrt(4 / 9.8), 0.64, 2e-3); near(v * sqrt(4 / 9.8), 17, 3e-3) })
  it('الجلة من بياني السرعة', () => {
    near(f('g-p-vx', 1), 8.75, 1e-9); near(f('g-p-vy', 0), 8.75, 1e-9); near(f('g-p-vy', 2), -11.25, 1e-9); expect(Math.abs(f('g-p-vy', 0.875))).toBeLessThan(1e-9)
    near(8.75 * sqrt(2), 12.4, 3e-3); near(2.5 + (8.75 * 0.875) / 2, 6.3, 5e-3); near(Math.hypot(8.75, 11.25), 14.3, 5e-3); expect(2.5 + 8.75 * 2 - 5 * 4).toBe(0); near(5 / 8.75 ** 2, 0.065, 6e-3)
  })
  it('بانينكا: المنحنيات الثلاثة ومجموعها', () => { for (const x of [0, 3, 6, 11]) near(f('g-p-pan', x, 1) + f('g-p-pan', x, 2), f('g-p-pan', x), 1e-9); near(f('g-p-pan', 11, 1), 12.6, 5e-3); near(12.6 / (0.62 * 9.81), 2.07, 2e-3) })
  it('الضربة الحرة مع الريح', () => {
    const c = 18 * cos(25 * D), s = 18 * sin(25 * D), t0 = 20 / c, t = -10 * log(1 - 2 / c), z = (x: number) => -4.9 * x * x + s * x
    near(c, 16.3, 2e-3); near(t0, 1.23, 5e-3); near(z(t0), 1.96, 5e-3); near(t, 1.31, 3e-3); near(z(t), 1.57, 1e-2); near((z(t0) - z(t)) * 100, 40, 0.03)
    // الحل يحقق المعادلة التفاضلية
    const v = (x: number) => c * exp(-0.1 * x), h = 1e-5; near((v(1 + h) - v(1 - h)) / (2 * h), -0.1 * v(1), 1e-6)
  })
  it('الصعود والسقوط', () => {
    const v = (t: number) => 19.65 * exp(-t / 0.505) - 4.95; near(v(0.2), 8.3, 5e-3); near(1.98e-2 * 14.7, 0.29, 5e-3); near(1.98e-2 * v(0.2), 0.16, 0.03); near(0.29 / 0.098, 3, 0.02); near(0.164 / 0.098, 1.7)
    near(9.8 * sin(11 * D), 1.87, 2e-3); near(5 / 16.2 ** 2, 0.019, 6e-3); near(8 / 16.2, 0.49, 0.01); near(10 / 3.2, 3.1); near(4.9 * 0.45 ** 2, 0.99, 3e-3); near(f('g-f-parv', 5.1), 50, 1e-9); near(f('g-f-parv', 14, 1), 5, 0.01)
  })
})
describe('الوحدة 4: الأسئلة النظرية', () => {
  const ka = 10 ** -3.75, kb = 10 ** (9.2 - 14)
  it('تراكيز محلولي الميثانويك والنشادر توافق ثابتي الحموضة', () => {
    const w = (K: number, C: number) => (-K + sqrt(K * K + 4 * K * C)) / 2, x = w(ka, 1e-3), y = w(kb, 1e-3); near(-log10(x), 3.5, 0.01); near(14 + log10(y), 10.1, 5e-3); near(1e-3 - 10 ** -3.5, 6.8e-4, 0.01); near(1e-3 - 10 ** -3.9, 8.7e-4, 0.01); near(14 + log10(w(kb, 7.33e-3)), 10.5, 5e-3); near(14 + log10(7.33e-3), 11.9, 5e-3)
  })
  it('الثوابت والنسب', () => { near(ka, 1.78e-4, 2e-3); near(10 ** 5.45, 2.8e5, 0.01); near(10 ** 10.25, 1.78e10, 2e-3); near(10 ** (3.2 - 3.75), 0.28, 0.01); near(10 ** 2.6, 400, 0.01); near(10 / 11, 0.91, 2e-3); near(1200 * 0.4 / 36.5, 13.2, 5e-3) })
  it('المعايرة', () => { near(5e-3 * 0.5 * 122, 0.305, 1e-9); near(50 * 0.015, 0.75, 1e-9); near(14 + log10(0.1 / 39), 11.4, 3e-3); near(-log10(0.1 / 41), 2.6, 6e-3) })
  it('العلاقات: تحقق عددي على توازن محسوب', () => {
    // حمض ضعيف
    const C = 1e-2, x = (-ka + sqrt(ka * ka + 4 * ka * C)) / 2, t = x / C, pH = -log10(x); near(t, ka / (ka + 10 ** -pH), 1e-9); near((C * t * t) / (1 - t), ka, 1e-9)
    // أساس ضعيف
    const y = (-kb + sqrt(kb * kb + 4 * kb * C)) / 2, s = y / C; near(s, 1 / (1 + 10 ** (14 + log10(y) - 9.2)), 1e-9)
    // مزيج متساوي الكميات
    for (const K of [0.1, 1, 20]) { const r = sqrt(K) / (1 + sqrt(K)); near((r / (1 - r)) ** 2, K, 1e-9) }
  })
})
describe('الوحدة 5: الأسئلة المضافة', () => {
  const u = 931.5, C14 = 14.003242 - 6 * 0.000549, N14 = 14.003074 - 7 * 0.000549
  it('الكربون 14 والآزوت 14 بكتل الأنوية', () => { near(C14, 13.99995, 1e-6); near(N14, 13.99923, 1e-6); near((6 * 1.00728 + 8 * 1.00866 - 13.99995) * u, 105.3, 1e-3); near((7 * 1.00728 + 7 * 1.00866 - 13.99923) * u, 104.7, 1e-3); near(105.3 / 14, 7.52, 1e-3); near(104.7 / 14, 7.48, 1e-3); near((C14 - N14 - 0.000549) * u, 0.156, 0.02) })
  it('الرادون', () => { near(86 * 1.007 + 136 * 1.009 - 221.97, 1.856, 1e-6); near(1.856 * u, 1729, 1e-3); near(1729 / 222, 7.8, 5e-3); const N0 = (1e-3 * NA) / 222, P = (890e-6 * NA) / 218; near(N0, 2.71e18, 3e-3); near(P, 2.46e18, 3e-3); near((3.8 / LN2) * log(N0 / (N0 - P)), 13, 0.01) })
  it('مردود المفاعل وغواصة', () => { near((9e8 * Y) / (1000 * 1000 * (NA / 239) * 205.2 * J), 0.34, 0.02); near(-102 * 8.6 - 135 * 8.3, -1998, 1e-3); near(((30e6 * Y * 235) / (0.27 * 184.9 * J * NA)) / 1000, 46, 0.01) })
})
