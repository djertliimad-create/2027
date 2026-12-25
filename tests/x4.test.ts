import { describe, expect, it } from 'vitest'
import { EXERCISES, FORMULAS, LESSONS, figIds } from '../src/lib/content'
import { GR4, TAB, tit } from '../src/figures/g4'

/** أرقام تمارين الوحدة 4: كل pH يُعاد حسابه من انحفاظ الشحنة والمادة، وكل قراءة بيانية تُقارن بالمنحنى المرسوم. */
const abs = (a: number, b: number, d = 0.06) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(d + 1e-12)
const near = (a: number, b: number, rel = 0.02) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-12)
const { log10, sqrt } = Math, p10 = (x: number) => 10 ** x
/** pH مزيج: قائمة ثنائيات (pKa، التركيز الكلي) وشحنة الشوارد المتفرجة الموجبة S (Na⁺ ناقص Cl⁻) والأسس الضعيفة تُعطى بـ base */
type Sp = { pKa: number; c: number; base?: boolean }
function mix(sp: Sp[], S = 0) {
  let lo = 0, hi = 14
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, h = p10(-m); let q = h - 1e-14 / h + S; for (const s of sp) { const k = p10(-s.pKa); q += s.base ? (s.c * h) / (h + k) : (-s.c * k) / (h + k) } if (q > 0) lo = m; else hi = m }
  return (lo + hi) / 2
}
const acid = (pKa: number, c: number) => mix([{ pKa, c }]), base = (pKa: number, c: number) => mix([{ pKa, c, base: true }])
const at = (id: string, x: number) => { const s = GR4[id].c.find((c) => !c.r || (x >= c.r[0] && x <= c.r[1]))!; return s.f(x) }

describe('تمارين الوحدة 4: المحاليل', () => {
  it('دالة المعايرة والدالة العامة تتفقان', () => { for (const v of [0, 3, 5, 9, 12]) abs(tit({ kind: 'a', pKa: 4.8, c: 0.05, v0: 20, t: 0.1 }, v), mix([{ pKa: 4.8, c: 1 / (20 + v) }], (0.1 * v) / (20 + v)), 0.001); abs(tit({ kind: 'b', pKa: 9.2, c: 0.01, v0: 10, t: 0.01 }, 5), mix([{ pKa: 9.2, c: 0.1 / 15, base: true }], -0.05 / 15), 0.001) })
  it('قيم الـ pH المعطاة ممكنة فيزيائيا', () => { abs(acid(4.8, 1e-2), 3.4); abs(base(10.7, 1e-2), 11.3); abs(base(9.2, 1e-2), 10.6); abs(acid(3.8, 1e-3), 3.5); abs(base(9.2, 1e-3), 10.1); abs(acid(3.8, 1e-2), 2.9); abs(base(9.2, 0.1), 11.1); abs(acid(3.9, 1.5e-2), 2.9); abs(base(9.2, 7.33e-3), 10.5); abs(acid(4.8, 0.053), 3.0) })
  it('التمديد: القياسات على مستقيم ميله Ka', () => { for (const [C, pH] of [[1e-2, 3.41], [5e-3, 3.56], [2e-3, 3.77], [1e-3, 3.93]]) { abs(acid(4.8, C), pH, 0.012); const t = p10(-pH) / C; near((t * t) / (1 - t) * 1000, at('g-h-line', 1 / C), 0.04) } near(p10(-acid(4.8, 1e-4)) / 1e-4, 0.33) })
  it('الترتيب عند نفس التركيز وعند تركيزين مختلفين', () => { abs(acid(3.3, 4e-3), 2.9); abs(acid(4.25, 4e-3), 3.3, 0.07); abs(acid(9.2, 4e-3), 5.8); abs(acid(4.8, 0.1), 2.9); abs(acid(3.8, 1e-3), 3.5) })
  it('الناقلية', () => { near((35 + 7.6) * 1e-3 * 10, 0.426); near((35 + 5.5) * 1e-3 * 1000 * p10(-acid(3.8, 1e-2)), 5e-2, 0.06) })
})
describe('تمارين الوحدة 4: ثوابت التوازن والصفة الغالبة', () => {
  it('المزيج 24: pH واحد للثنائيتين', () => { const pH = mix([{ pKa: 4.8, c: 0.05 }, { pKa: 3.8, c: 0.1 }], 0.1); abs(pH, 4.5, 0.02); near(1 / (1 + p10(4.8 - pH)), 1 / 3) })
  it('مزيجان متساويا الكميات', () => { near(sqrt(p10(-1)) / (1 + sqrt(p10(-1))), 0.24); abs(mix([{ pKa: 3.8, c: 0.025 }, { pKa: 9.2, c: 0.025, base: true }]), 6.5, 0.02) })
  it('المخططات', () => { near(at('g-k-pred', 4), 76); near(at('g-k-pred', 4.5), 50); near(at('g-k-log', 0), 4.2); near(at('g-k-log', 1), 5.2); near(100 / (1 + p10(3.9 - 4.5)), 80) })
  it('الحوض', () => { near(2e-5 / (1 + p10(2)), 2e-7); near(2e-5 / 11, 1.8e-6); const pH = 9.2 + log10(1.5 / 18.5); abs(pH, 8.1, 0.02); expect(2e-5 / (1 + p10(9.2 - 8.2))).toBeGreaterThan(1.5e-6); expect(2e-5 / (1 + p10(9.2 - 8))).toBeLessThan(1.5e-6) })
  it('الحليب', () => { near((5e-2 * 8) / 20, 2e-2); const pHE = mix([{ pKa: 3.9, c: 0.4 / 28 }], 0.4 / 28); abs(pHE, 8, 0.05) })
})
describe('تمارين الوحدة 4: المعايرة', () => {
  it('الجدول وحجم الماء المضاف', () => { for (const [v, pH] of TAB) near(at('g-t-tab', v), pH, 0.002); const w = 33; abs(tit({ kind: 'a', pKa: 4.7, c: 0.102, v0: 10, t: 0.1, w }, 15), 11.92, 0.03); abs(tit({ kind: 'a', pKa: 4.7, c: 0.102, v0: 10, t: 0.1, w }, 0), 3.14, 0.06) })
  it('قوي بقوي', () => { abs(at('g-t-ss', 0), 1.3); abs(at('g-t-ss', 5), 1.7, 0.01); abs(at('g-t-ss', 10), 7, 0.01); abs(at('g-t-ss', 15), 12.2) })
  it('قوي وضعيف معا', () => { const w = GR4['g-t-two'].c, f = (i: number, x: number) => w[i].f(x); abs(f(3, 0), 3.05); abs(f(3, 5), 4.8, 0.01); abs(f(2, 14), f(5, 14), 0.01); abs(f(4, 10), 8.7) })
  it('الصود القديم', () => { abs(at('g-t-bs', 0), 12.7); abs(at('g-t-bs', 9.6), 7, 0.01) })
  it('النشادر: التقدم عند 4 mL', () => { abs(at('g-t-nh3', 0), 10.5); const pH = at('g-t-nh3', 4); abs(pH, 9.4); near(1.1e-4 / (1 + p10(pH - 9.2)), 4e-5, 0.03); abs(at('g-t-nh3', 5.5), 9.2, 0.02); abs(at('g-t-nh3', 11), 5.8) })
  it('حمض البنزويك', () => { near(5e-3 * 0.5 * 122, 0.305); abs(mix([{ pKa: 4.2, c: 0.1 / 30 }], 0.1 / 30), 7.9) })
  it('مزيل الترسبات', () => { abs(at('g-t-lac', 0), 2.9); abs(at('g-t-lac', 7.5), 3.9, 0.05); abs(at('g-t-lac', 15), 8, 0.05) })
  it('الناقلية: القطعتان من تراكيز الشوارد', () => { const s = (v: number) => { const na = v, cl = 10, h = Math.max(0, 10 - v), oh = Math.max(0, v - 10); return (5 * na + 7.6 * cl + 35 * h + 19.9 * oh) / 1000 }; for (const v of [0, 4, 9.9, 12, 16]) near(at('g-t-cond', v), s(v)) })
})
describe('تمارين الوحدة 4: براهين العلاقات', () => {
  it('التقريب والحل الدقيق', () => { abs(acid(9.2, 0.1), 5.1, 0.01); abs(acid(4.8, 0.01), 3.41, 0.01); abs(acid(3.8, 1e-3), 3.49, 0.01) })
  it('pKa من أربع نقاط', () => { for (const [v, pH] of [[2, 4.07], [4, 4.47], [6, 4.82], [8, 5.23]]) abs(pH + log10(10.24 / v - 1), 4.67, 0.015) })
  it('القوانين المضافة صحيحة عدديا', () => {
    for (const id of ['ph-strong', 'tau-pka', 'k-pair', 'tau-k', 'ph-vweak', 'pka-titr', 'ka-xf']) expect(FORMULAS.some((f) => f.id === id), id).toBe(true)
    const pH = acid(4.8, 0.02), t = p10(-pH) / 0.02; near(1 / (1 + p10(4.8 - pH)), t); near(p10(4.8 - 2 * acid(9.2, 0.1) + 4.4), 0.1); near(p10(2 * base(9.2, 0.1) - 9.2 - 14), 0.1)
  })
  it('كل بيان في الوحدة مستعمل في تمرين', () => { const used = new Set(EXERCISES.flatMap((e) => [...figIds(e.intro), ...e.steps.flatMap((s) => figIds(s.a))])); expect(Object.keys(GR4).filter((id) => !used.has(id))).toEqual([]) })
  it('توزيع التمارين على المحاور', () => { const g = EXERCISES.filter((e) => e.unit === 4).map((e) => e.group); for (const [n, m] of [['محاليل الأحماض والأسس', 6], ['ثابت الحموضة وثابت التوازن', 5], ['الصفة الغالبة والكاشف الملون', 4], ['المعايرة حمض–أساس', 9], ['براهين العلاقات', 4]] as const) expect(g.filter((x) => x === n).length, n).toBeGreaterThanOrEqual(m) })
  it('ما طلبته الملفات موجود في الدروس', () => { const t = JSON.stringify(LESSONS.filter((l) => l.unit === 4)); for (const w of ['أربع طرق لإثبات', 'حالة التوازن الكيميائي', 'ثلاث طرق لقياس', 'أثر التمديد', 'مقارنة قوة الأحماض', 'المتفاعل المحد خلال المعايرة', 'أساس قوي بحمض قوي', 'جدول العلاقات']) expect(t.includes(w), w).toBe(true) })
})
