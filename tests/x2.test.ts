import { describe, expect, it } from 'vitest'
import { EXERCISES, figIds } from '../src/lib/content'
import { GR2 } from '../src/figures/g2'
import { slopeAt } from '../src/figures/graph'

/** كل قراءة بيانية في تمارين الوحدة 2 تُقارن بالمنحنى المرسوم، وكل نتيجة فيزيائية تُحسب من جديد. */
const near = (a: number, b: number, rel = 0.015) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-12)
const at = (id: string, t: number, i = 0) => GR2[id].c[i].f(t)
const end = (id: string, i = 0) => GR2[id].c[i].r![1]
const k = (id: string, t = 0, i = 0) => slopeAt(GR2[id].c[i].f, t, (GR2[id].n[0] * GR2[id].d[0]) / 4000)
const area = (id: string, a: number, b: number, i = 0) => { const n = 2000, h = (b - a) / n; let s = 0; for (let j = 0; j < n; j++) s += at(id, a + (j + 0.5) * h, i) * h; return s }
const { sin, sqrt, hypot, PI } = Math, D = PI / 180, G = 6.67e-11
/** تكامل عددي لحركة شاقولية: a(v) حتى زمن أو مسافة */
const run = (a: (v: number) => number, v0: number, stop: (t: number, y: number, v: number) => boolean) => { let t = 0, y = 0, v = v0; const h = 1e-4; while (!stop(t, y, v) && t < 200) { v += a(v) * h; y += v * h; t += h } return { t, y, v } }

describe('تمارين الوحدة 2: الأقمار', () => {
  it('T²(r³) للشمس', () => { near(k('g-sun') * 1e17 / 1e35, 3e-19); near(at('g-sun', 4), 1.2); near((4 * PI ** 2) / (G * 3e-19), 2e30) })
  it('v²(1/r) و a(1/r²) و F(1/r²)', () => {
    near(at('g-v2r', 2.4), 9.6); near(((k('g-v2r', 2) * 1e6) / 1e-8) / G, 6e24); near(sqrt(4e14 / 4.24e7), 3.07e3)
    near(at('g-ar2', 5), 0.2); near(((k('g-ar2') / 1e-16) * 1) / G, 6e24); near(at('g-fr2', 5.58), 11.76); near((k('g-fr2', 3) * 1e2) / 1e-16 / 5300, 3.96e14)
  })
})
describe('تمارين الوحدة 2: السقوط في الهواء', () => {
  it('a(v²)', () => { near(at('g-f-av2', 0), 10); expect(at('g-f-av2', 64)).toBeCloseTo(0); near(-k('g-f-av2') * 2.3e-3, 3.6e-4) })
  it('القذف نحو الأعلى', () => {
    near(at('g-f-up', 0), 14.7); expect(Math.abs(at('g-f-up', 0.696))).toBeLessThan(0.02); const a0 = k('g-f-up'); near(-14.7 / a0, 0.378, 0.02); near(a0, -39, 0.02)
    near((39 - 9.8) / 14.7 * 1e-2, 1.98e-2); expect(Math.abs(at('g-f-af', 9.8))).toBeLessThan(0.11); near(at('g-f-af', 0), -9.8); near(9.9e-2 / 1.98e-2, 5)
    // المنحنى المرسوم هو فعلا حل المعادلة التفاضلية
    near(run((v) => -9.8 - 1.98 * v, 14.7, (_, __, v) => v <= 0).t, 0.696)
  })
  it('البالونان', () => { near(k('g-f-bal'), 8); near(at('g-f-bal', 2.5), 4); near(at('g-f-bal', 1.4, 1), 14); near(area('g-f-bal', 0, 1.4, 1), 9.8); near(area('g-f-bal', 0, 2.75), 9.8, 0.03) })
  it('الأنبوب المفرغ وكرية الفلين', () => { near(k('g-f-tube'), 9.8); near(area('g-f-tube', 0, 0.45), 1); near(at('g-f-ft', 2.4), 3.92); near(3.92 / k('g-f-ft'), 0.4); near(4e-3 / 0.4, 1e-2); near(4e-3 * 9.8, 3.92e-2) })
  it('أس السرعة', () => { near(k('g-f-hv'), 6); near(at('g-f-hv', 2), 2.4); near(at('g-f-hf', 1.8, 1), 0.132); near(at('g-f-hf', 0, 2) - at('g-f-hf', 0), 0.132); near(0.132 / 0.023, 2.4 ** 2); near((0.216 - 0.084) / (0.216 / 9.8), 6) })
  it('كرة CO₂', () => { near(k('g-f-co2'), 1); near(at('g-f-co2', 4), 4); near(at('g-f-co2v', 0), 2); near(at('g-f-co2v', 1), 12); near(area('g-f-co2v', 0, 1), 7) })
  it('الكريات الثلاث', () => { near(k('g-f-3a'), 5.8); near(k('g-f-3b'), 10); near(k('g-f-3c'), 10); near(at('g-f-3a', 10), 10); near(0.1 * (10 - 5.84), 0.416); near(0.0584 / 10, 5.84e-3) })
  it('f(t) والمظلي', () => { near(at('g-f-ft2', 1.2), 19); near(19 / k('g-f-ft2'), 0.2); near(at('g-f-para', 8), 80); near(at('g-f-para', 31.9, 1), 5); near(area('g-f-para', 0, 8), 320); near((100 * 10) / 25, 40); near(sqrt(2 * 10 * 433), 93); near(sqrt((2 * 433) / 10), 9.3) })
  it('البالون المثقل', () => { near(at('g-f-load', 1.2), 1.5); near(k('g-f-load'), 7.5); near(1.5 / k('g-f-load'), 0.2) })
})
describe('تمارين الوحدة 2: القذيفة', () => {
  it('كأس العالم 2022', () => { near(at('g-p-cup', 0), 13.6); near(at('g-p-cup', 0.4), 13); expect(k('g-p-cup', 0.4)).toBeCloseTo(0, 3) })
  it('رمي الجلة', () => { near(at('g-p-shot', 0), 9.8); expect(at('g-p-shot', 1)).toBeCloseTo(0); near(end('g-p-shot') * 10, 22.5); near(-area('g-p-shot', 0, 2.25), 2.76, 0.02); near(hypot(10, 12.25), 15.8) })
  it('القيمة الصغرى للسرعة', () => { near(at('g-p-vmin', 0), 10); near(at('g-p-vmin', 0.94), 3.4); near(Math.acos(0.34) / D, 70); near(end('g-p-vmin') * 3.4, 6.4) })
  it('طاقات ركلة الجزاء', () => { for (const x of [0, 3, 6, 9]) near(at('g-p-pen', x) + at('g-p-pen', x, 1), at('g-p-pen', x, 2)); near(at('g-p-pen', 5.82), 26.3); expect(Math.abs(at('g-p-pen', 11.65))).toBeLessThan(0.05); near(sqrt((2 * 32.4) / 0.45), 12) })
  it('المدى بدلالة الزاوية', () => { near(at('g-p-ang', 42), 19.47); expect(at('g-p-ang', 42)).toBeGreaterThan(at('g-p-ang', 45)); expect(at('g-p-ang', 42)).toBeGreaterThan(at('g-p-ang', 40)) })
  it('الدرون والمروحية', () => { near(k('g-p-drone', 10), 2); near(0.5 * 10 * 4, 20); near(k('g-p-heli'), 7.5); near(-k('g-p-heli', 0, 1), 7.5); near((2 * 7500) / 100, 150); near(sqrt((2 * 180e3) / 150), 49); near(750e3 / 1500, 500) })
  it('الكرة الطائرة', () => { near(at('g-p-volley', 0), 3); expect(Math.abs(at('g-p-volley', 1.413))).toBeLessThan(0.01); near(16 * sin(18 * D), 4.94) })
})
describe('تمارين الوحدة 2: المستوي الأفقي والمائل', () => {
  it('مواضيع البكالوريا', () => {
    near(at('g-i-ski', 3.6), 64); near(k('g-i-ski') / 2, -5); near(k('g-i-slope'), 3); expect(at('g-i-slope', 1)).toBeCloseTo(0); near(Math.asin(0.3) / D, 17.5)
    near(k('g-i-moto'), 2); near(area('g-i-moto', 0, 5), 75); near(k('g-i-bag'), 0.05); near(k('g-i-box'), 0.5); near(area('g-i-box', 0, 16) + area('g-i-box', 16, 24, 1), 128)
  })
  it('نماذج الاختبارات', () => {
    near(k('g-i-road'), 2.5); near(area('g-i-road', 0, 0.8), 2.4); near(k('g-i-bike'), 4); near(at('g-i-bike', 5.5, 1), 18); near(at('g-i-carts', 0.8), 6); expect(at('g-i-carts', 2, 1)).toBeCloseTo(0)
    near(at('g-i-ec', 1), 28.7); near(k('g-i-pul'), 1.6); near(0.5 * 1.6 * 1.25 ** 2, 1.25); near(at('g-i-pull', 5), 2.53, 0.02); for (const [x, y] of GR2['g-i-pull'].pt!) near(at('g-i-pull', x), y, 0.02)
    near(k('g-i-v2x') / 2, -3); near(at('g-i-v2x', 1.4), 1.6); near(k('g-i-bmx'), 6); near(k('g-i-yx2'), 1.25); near(k('g-i-pool'), 5)
  })
  it('كل بيان في الوحدة مستعمل في تمرين', () => { const used = new Set(EXERCISES.flatMap((e) => [...figIds(e.intro), ...e.steps.flatMap((s) => figIds(s.a))])); expect(Object.keys(GR2).filter((id) => !used.has(id))).toEqual([]) })
  it('عدد تمارين الوحدة وتوزيعها على المحاور', () => { const g = EXERCISES.filter((e) => e.unit === 2).map((e) => e.group); for (const n of ['الكواكب والأقمار الاصطناعية', 'السقوط الشاقولي في الهواء', 'حركة قذيفة', 'المستوي الأفقي والمائل']) expect(g.filter((x) => x === n).length, n).toBeGreaterThanOrEqual(10) })
})
