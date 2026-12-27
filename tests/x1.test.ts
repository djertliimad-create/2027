import { describe, expect, it } from 'vitest'
import { EXERCISES, figIds, strings } from '../src/lib/content'
import { GR1 } from '../src/figures/g1'
import { slopeAt } from '../src/figures/graph'
import { pickPaper } from '../src/pages/Practice'
import { EXERCISES as META } from '../src/lib/catalog'
import { unit } from '../src/content/units'

/** كل رقم في تمارين الوحدة 1 محسوب من جديد هنا، وكل قراءة بيانية تُقارن بالمنحنى المرسوم. */
const near = (a: number, b: number, rel = 0.015) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(Math.abs(b) * rel)
const f = (id: string, i = 0) => GR1[id].c[i].f
const at = (id: string, t: number) => f(id)(t)
/** ميل المماس عند t */
const k = (id: string, t = 0, i = 0) => slopeAt(f(id, i), t, (GR1[id].n[0] * GR1[id].d[0]) / 4000)
/** زمن نصف التفاعل المقروء على المنحنى */
const half = (id: string, y: number, i = 0) => { const g = f(id, i); let a = 0, b = GR1[id].n[0] * GR1[id].d[0]; const up = g(b) > g(0); for (let j = 0; j < 60; j++) { const m = (a + b) / 2; if (g(m) < y === up) a = m; else b = m } return (a + b) / 2 }
const R = 8.31

describe('تمارين الوحدة 1: مواضيع البكالوريا', () => {
  it('Mg 2023', () => { near(k('g-mg'), -36 / 7.5); near(4.8e-3 / (0.025 * 24), 8e-3); near(at('g-mg', 9.3), 9); near(27e-3 / 24 * 24, 27e-3) })
  it('Fe 2023', () => { near(k('g-fe') * 12, 250); near(0.25 / 12 / 2.4, 8.7e-3); near(half('g-fe', 120), 8, 0.02); near(0.24 / 24 / 0.1, 0.1) })
  it('Al 2024', () => { near(k('g-al') * 2, 10); near(half('g-al', 5), 1.4, 0.02); near(2 * 5e-3 * 27, 0.27) })
  it('H₂C₂O₄ 2013', () => { near(k('g-ox', 12), -3.1 / 20.8); near(at('g-ox', 12) + 12 * 3.1 / 20.8, 3.1); near(3.1e-3 / 20.8 / 3, 5e-5); near(half('g-ox', 3), 5.1) })
  it('Zn 2015', () => { near(k('g-zn') * 6, 12); near(half('g-zn', 6), 4.2); near((1.013e5 / (0.1 * 8.314 * 293)) * (12e-6 / 6), 8.3e-4); near(2 * 0.1 * 8.32e-4, 1.7e-4, 0.03); near((5e-4 * 8.314 * 293) / 1.013e5, 1.2e-5) })
  it('ثيوكبريتات 2015', () => { near(-20.6 / k('g-thio'), 159, 0.03); near(20.6 / 159 / 85, 1.5e-3, 0.02); near(20.6 - 170 * 0.05, 12.1); near(half('g-thio', 16.48), 48, 0.02) })
  it('Al 2016', () => { near(3 * 1.8e-3 * 24, 0.13); near(half('g-al16', 65), 350, 0.02); near(at('g-al16', 300), 58); near(at('g-al16', 300) - 300 * k('g-al16', 300), 16, 0.03); near(42e-3 / 300 / (3 * 0.06 * 24), 3.2e-5, 0.02) })
  it('I₂ 2018 و 2012', () => {
    near(half('g-ki18', 2.5), 7); near((10 * 0.02) / 2, 0.1); near(half('g-ki12', 4), 50); near(at('g-ki12', 100), 6); near(k('g-ki12', 100), 0.02, 0.03); near(3.2 / 0.4, 8)
  })
  it('H₂O₂ 2014', () => {
    near((3 * 0.1 * 24.8) / 10, 0.744); near(20 / 22.4, 0.893); near(half('g-h2o2', 12.4), 260); near(-k('g-h2o2', 200), 3.9e-2, 0.02); near(-k('g-h2o2', 600), 1.3e-2, 0.04)
    near(30 * 3.9e-5, 1.2e-3, 0.03); near(30 * 1.3e-5, 0.4e-3, 0.03)
  })
})
describe('تمارين الوحدة 1: المعايرة اللونية', () => {
  it('H₂O₂ مع Fe³⁺', () => { near(at('g-per-l', 4), 20); near((5 * 20) / (2 * 5), 10); near(half('g-per', 42), 20); near(-84 / k('g-per'), 30); near(84e-3 / 1800, 4.7e-5); near(4.67e-5 / 2, 2.3e-5, 0.02); near(20 / 23.8, 0.84) })
  it('البرومات', () => {
    near(half('g-bro', 24), 7); near(45 / k('g-bro'), 9.8); near(at('g-bro', 14), 36); near(at('g-bro', 14) - 14 * k('g-bro', 14), 19.2); near(at('g-bro', 21), 42)
    near((5 / 12) * (45e-3 / 9.8), 1.9e-3); near((5 / 12) * (16.8e-3 / 14), 5e-4); near(3 * 0.15 * 5e-4, 2.3e-4, 0.03); near((2 * 3) / (5 * 0.025), 48)
    const x = 2.5 * 0.025 * 42; near(x, 2.6); near((3 - x) / 150, 2.5e-3); near((22.5 - 6 * x) / 150, 4.5e-2); near((3 * x) / 150, 5.3e-2); near(x / 150, 1.8e-2, 0.03); near(25.5 / 150, 0.17)
  })
  it('ثلاثة أمزجة', () => { near(at('g-per2-l', 1), 0.2); near(5 / k('g-per2'), 10); near(half('g-per2', 2.5), 7); expect(k('g-per2', 0, 2)).toBeGreaterThan(k('g-per2', 0, 1)); expect(k('g-per2', 0, 1)).toBeGreaterThan(k('g-per2')) })
  it('الثيوكبريتات المميهة', () => { near(-50 / k('g-thio2'), 2.3); near(half('g-thio2', 25), 1.7); near(2.17 / (50 / 2.3), 0.1); near(5 / 90, 5.56e-2); near(13.6 / 5.56e-2, 245); expect(Math.round((245 - 158) / 18)).toBe(5); expect([20 + 50 + 40, 20 + 70 + 20, 20 + 90]).toEqual([110, 110, 110]) })
  it('ماء جافيل', () => { near(-25 / k('g-clo'), 3); near(half('g-clo', 12.5), 2.1); near(0.5 * 22.4, 11.2); near(25e-3 / 3, 8.3e-3) })
})
describe('تمارين الوحدة 1: الناقلية', () => {
  it('حمض اللاكتيك', () => {
    near((1.013e5 * 72e-6) / (R * 293), 3e-3); near(6e-3 / 0.12, 0.05); near((5 * 90) / 11.3, 39.8); near(60 / k('g-lac-v'), 12); near((1.013e5 / (R * 293 * 0.12)) * 5e-6, 1.7e-3, 0.02); near(half('g-lac-v', 36), 10)
    near(20e-3 / 4e-4, 50); near(500 / k('g-lac-c'), 5); near(0.1 / 50, 2e-3)
  })
  it('قرص CaCO₃', () => { near((54 - 172) / 5, -23.6); near(at('g-tab', 5), 54); near(172 / 4 - 7.6, 35.4); near((54 / 0.04 - 760) / 50, 11.8); near(1.44 / 2.36, 0.61); near((0.04 / 1e-4) * (11.8 - 70.8) * 1e-3, -23.6) })
  it('كلوريد البنزيل', () => { near(1.1 / 126.6, 8.7e-3); near(k('g-benz'), 4.5); near(half('g-benz', 50), 16); near((8.69e-3 / 10) * 4.5, 3.9e-3) })
  it('زنك وثنائي اليود', () => {
    near(2 / 65.4, 3.1e-2, 0.02); near(half('g-zni-m', 3), 0.5, 0.05); near(-4 / k('g-zni-m'), 1.5); near((0.153 * 4) / 1.5, 0.41); near(25.96e-3 / 1e-4, 260); near((-260 * 3e-3 + 1.3) * 9.7, 5, 0.02); near(5e-3 * 65.4, 0.33)
    near(5 / k('g-zni-g'), 0.4); near(5e-3 / 0.4 / (0.1 * 9.7e-3 * 260), 5e-2); near(0.41 / 5e-2, 8, 0.03)
  })
  it('الطباشير', () => { near(at('g-chalk-m', 0.02), 0.27); near(at('g-chalk-m', 0), 0.07); near(42.6e-3 * 20, 0.852); near(-58e-3 / 2e-4, -290); near(half('g-chalk', 562), 1.4, 0.02); near(-852 / k('g-chalk'), 3, 0.02); near(0.852 / 3 / 58, 4.9e-3) })
  it('الألمنيوم', () => {
    near(at('g-alu-v', 0.6), 0.05); near((0.05 / 0.6) * 6, 0.5); near((12 * 36.5) / 11.9, 36.8); near(42.63e-3 * 12, 0.51); near(-173.4e-3 / 5e-4, -347); near(at('g-alu-x', 1), 0.163)
    near(at('g-alu', 10) - 10 * k('g-alu', 10), 0.034, 0.05); near(at('g-alu', 10) + 20 * k('g-alu', 10), 0.318); near(0.284 / 30 / 347, 2.7e-5, 0.02)
  })
  it('إيثانوات الإيثيل', () => {
    near(half('g-ace', 0.17), 9.6); near(-0.25 / k('g-ace'), 24); near(0.25 / 24 / 160, 6.5e-5); near(0.125 - 160 * 5e-4, 0.045); near(at('g-ace-x', 1), 0.09)
    near((4.1 - 20) * 1e-3 / 1e-4, -160); const s = k('g-ace4', 4); near(at('g-ace4', 4) - 4 * s, 0.225); near(-0.225 / s, 17.2); near(0.225 / 17.2 / 0.016, 0.82); near(half('g-ace4', 0.17), 4.15, 0.02)
  })
  it('كلور تيرتيو بوتيل', () => { near(0.85 / 92.5, 9.2e-3); [0.489, 0.977, 1.27, 1.466, 1.661, 1.759, 1.856, 1.905, 1.955].forEach((s, i) => near((9.2 * s) / 1.955, at('g-tbu', 200 * (i + 1)), 0.005)); near((42.6e-3 * 9.2e-3) / 2e-4, 1.96) })
})
describe('تمارين الوحدة 1: ضغط الغاز', () => {
  it('زنك غير نقي', () => {
    near(4e-7 * R * 298, 9.9e-4); near(0.08 * 65.4, 5.2); near(5.23 / 7, 0.75); near(1e-3 / (0.25 * R * 298), 1.62e-6); near(half('g-znp', 1), 4.4)
    const p = k('g-znp', 4), q = k('g-znp', 12); near(at('g-znp', 4) - 4 * p, 0.27, 0.03); near((2.4 - 0.265) / p, 12.7); near(at('g-znp', 12) - 12 * q, 1.13); near((2.4 - 1.13) / q, 26.8); near((1.62e-6 * 2.13e5) / 12.7, 2.7e-2); near((1.62e-6 * 1.27e5) / 26.8, 7.7e-3)
  })
  it('NaHCO₃', () => { near(1.25 / 84 / 0.02, 0.74); near((1.364e-5 * 0.08 * R * 298) / 2, 1.35e-3); near((27.5e3 * 1.35e-3) / (R * 298), 1.5e-2); near(k('g-bic', 100), 0.1, 0.02); near(at('g-bic', 100), 20); near((1.35e-3 / (0.08 * R * 298)) * 100, 6.8e-4); near(half('g-bic', 13.75), 54) })
  it('H₂O₂', () => { near((5e-3 * R * 293) / 58e3, 2.1e-4); near(half('g-dec', 0.125), 4); near(-0.25 / k('g-dec'), 5.8); near((0.04 * 0.25) / 5.8, 1.7e-3, 0.02); near(1.72e-3 / 0.08, 2.2e-2, 0.03); near((58 * 333) / 293, 66) })
  it('آلة القهوة', () => { near((10 * 45 * 1.13) / 90, 5.65); near((2e-3 * 8.314 * 298) / 310e-6, 1.6e4); near(310e-6 / (0.01 * 8.314 * 298), 1.25e-5); near(k('g-cof', 50), 1.15); near((1.25e-5 * 5750) / 50, 1.4e-3, 0.03); near(half('g-cof', 80), 44); expect(at('g-cof', 300)).toBeLessThan(160) })
  it('درجة الحرارة المجهولة', () => { near((3.25e4 * 100 * 0.8e-3) / R, 313); near(1.95 / k('g-cal'), 30); near((0.8e-3 / (0.2 * R * 313)) * (1.95e5 / 30), 1e-2); near(half('g-cal', 0.975), 21) })
  it('مادة التجميل', () => { near((0.75e-3 * 195e3) / (R * 293), 0.06); near((9.6 * 90) / 11.3, 76.5); near(half('g-cos', 197.5), 20); near(200 / k('g-cos'), 24, 0.03); near((0.75e-3 / (0.25 * R * 293)) * (2e5 / 24), 1e-2, 0.03) })
  it('أم الطوب', () => { near(f('g-dm')(0), -22.5); near(22.5 * 266.7, 6000); near(22.5e-3 / 20, 1.1e-3, 0.03); near(100 / 10 / k('g-cal40'), 20); near((1e-3 / (0.2 * R * 313)) * 5e3, 9.6e-3); near(1e5 + (R * 313 * 0.06) / 1e-3, 2.56e5); near(half('g-cal40', 17.8), 22, 0.02) })
})
describe('تنظيم التمارين', () => {
  it('كل بيان مرسوم له تمرين يستعمله', () => { const used = new Set(EXERCISES.flatMap((e) => figIds([...e.intro, ...e.steps.flatMap((s) => s.a)]))); expect(Object.keys(GR1).filter((id) => !used.has(id))).toEqual([]) })
  it('مجموع نقاط كل تمرين معقول، ولكل سؤال حل', () => EXERCISES.forEach((e) => { expect(e.pts, e.id).toBeGreaterThanOrEqual(3); expect(e.pts, e.id).toBeLessThanOrEqual(12); e.steps.forEach((s) => expect(strings(s.a).length, `${e.id}: ${s.q}`).toBeGreaterThan(0)) }))
  it('الموضوع التجريبي: كيمياء وفيزياء وثلاث وحدات مختلفة', () => { for (let i = 0; i < 50; i++) { const us = pickPaper(META).map((id) => EXERCISES.find((e) => e.id === id)!.unit); expect(new Set(us).size).toBe(3); expect(new Set(us.map((u) => unit(u).kind)).size).toBe(2) } })
})
