import { describe, expect, it } from 'vitest'
import { EXERCISES, LESSONS, figIds } from '../src/lib/content'
import { GR3 } from '../src/figures/g3'
import { slopeAt } from '../src/figures/graph'

/** كل قراءة بيانية في تمارين الوحدة 3 تُقارن بالمنحنى المرسوم، وكل منحنى أسي يُقارن بحل عددي للمعادلة التفاضلية. */
const near = (a: number, b: number, rel = 0.015) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-12)
const at = (id: string, t: number, i = 0) => GR3[id].c[i].f(t)
const k = (id: string, t = 0, i = 0) => slopeAt(GR3[id].c[i].f, t, (GR3[id].n[0] * GR3[id].d[0]) / 4000)
const { sqrt, log, exp, PI } = Math
/** RL: يعيد i بعد t انطلاقا من L di/dt = E − Rt·i */
const rl = (E: number, Rt: number, L: number, t: number) => { let i = 0; const n = 20000, h = t / n; for (let j = 0; j < n; j++) i += ((E - Rt * i) / L) * h; return i }
/** RC: يعيد q بعد t انطلاقا من Rt dq/dt = E − q/C */
const rc = (E: number, Rt: number, C: number, t: number) => { let q = 0; const n = 20000, h = t / n; for (let j = 0; j < n; j++) q += ((E - q / C) / Rt) * h; return q }

describe('تمارين الوحدة 3: العناصر و RC', () => {
  it('الشحن بتيار ثابت', () => { near(at('g-e-a', 140), 8.4); near(k('g-e-a'), 0.06); near(0.3e-3 / 0.06, 5e-3); near(at('g-e-b', 60), 8.4); near(5e-3 * k('g-e-b'), 0.7e-3); near(0.5 * 5e-3 * 8.4 ** 2, 0.18, 0.03) })
  it('ln u', () => { near(k('g-r-ln'), -0.02); near(at('g-r-ln', 100), 0.3); near(exp(2.3), 10); near(0.5 * 1e-5 * 100 * exp(-2), 6.8e-5) })
  it('أثر R و C', () => { [10, 20, 40].forEach((tau, i) => { near(at('g-r-fam', tau, i), 0.632 * 6); near(at('g-r-fam', tau, i) * 1e-5, rc(6, tau * 100, 1e-5, tau / 1000)) }); near(k('g-r-tau') / 1000 / 1000, 20e-6) })
  it('رفع الجسم', () => { near(3 / (4.5 - 0.18), 0.69); near(sqrt((2 * (6 / 0.6944 + 0.18)) / 0.01), 42, 0.01) })
  it('جهاز الصدمات', () => { near(at('g-r-ec', 0), 200); near(-200 / k('g-r-ec'), 2.5); near(sqrt(400 / 1e-4), 2000); near(at('g-r-ec', 1.73), 100) })
})
describe('تمارين الوحدة 3: RL', () => {
  it('منحنيا الشاشة', () => { for (const t of [0, 5, 10, 30, 60]) near(at('g-l-train', t) + at('g-l-train', t, 1), 12); near(at('g-l-train', 10), 6.3); near(at('g-l-train', 10), 100 * rl(12, 120, 1.2, 0.01)); near(at('g-l-train', 10 * log(5 / 2), 0), at('g-l-train', 10 * log(5 / 2), 1), 0.02) })
  it('فتح القاطعة وشحن المكثفة', () => { near(1.52 / 0.185, 8.2); near(2.47 / 0.185, 13.4); near(1000 * (4 / 8), 500); const el = 0.5 * 11.4e-3 * 0.76 ** 2, ec = 0.5 * 5e-6 * 28 ** 2; near(ec / el, 0.6); near(0.76 * sqrt(11.4e-3 / 5e-6), 36) })
  it('di/dt بدلالة i', () => { near(at('g-l-didt', 0), 60); expect(at('g-l-didt', 0.3)).toBeCloseTo(0); near(-k('g-l-didt'), 200); near(12 - 30 * rl(12, 40, 0.2, 0.005), 6.3) })
  it('النواة والطاقة', () => { near(at('g-l-core', 5), 0.126); near(at('g-l-core', 15, 1), 0.126); near(k('g-l-core') * 1000, 40, 0.03); near(at('g-l-el', 20), 16); near(0.5 * 0.5 * rl(10, 25, 0.5, 0.02) ** 2 * 1000, 16); near(at('g-l-el', 24.6), 20); near(20 * log(sqrt(2) / (sqrt(2) - 1)), 24.6) })
})
describe('تمارين الوحدة 3: RC و RL في دارة واحدة', () => {
  it('البيانو', () => { near(at('g-c-piano', 0), 12); near(at('g-c-piano', 2), 4.44); near(at('g-c-piano', 1, 1), 6.3); near(at('g-c-piano', 1, 1), 100 * rl(12, 120, 0.12, 1e-3)); near(1 / (2 * PI * sqrt(0.12 * 2e-6)), 325) })
  it('المقاومتان المتماثلتان', () => { near(at('g-c-duc', 0), 450); near(-k('g-c-duc'), 50); near(at('g-c-ub', 0), 9); near(at('g-c-ub', 24), 1.8); near(9 / 1.8, 5); near((9 - 1.8) / -k('g-c-ub'), 4); near(at('g-c-ub', 4), 9 - 100 * rl(9, 125, 0.5, 4e-3)) })
  it('مكبر الصوت', () => { near(at('g-c-hi', 0), 60); near(at('g-c-hi', 1), 22.2); near(k('g-c-hln') * 1000, -248); near(exp(2.49), 12); near(at('g-c-hln', 6), 1) })
  it('فرع كامل: القيم الحدية وثابتا الزمن', () => { const f = (t: number) => 3 - 50 * rl(3, 100, 0.4, t), g = (t: number) => { const q = rc(3, 75, 8e-5, t); return 3 - (50 * (3 - q / 8e-5)) / 75 }; near(at('g-c-kit', 0, 1), 3); near(at('g-c-kit', 4, 1), f(4e-3)); near(at('g-c-kit', 4, 1), 2.05); near(at('g-c-kit', 0), 1); near(at('g-c-kit', 6), g(6e-3)); near(at('g-c-kit', 6), 2.26) })
  it('مشتق الشحنة ثم الوشيعة', () => { near(-k('g-c-dq'), 2); near(at('g-c-dq', 0), 12); for (const t of [0, 10, 30]) near(at('g-c-phone', t) + at('g-c-phone', t, 1), 6); near(4 / k('g-c-phone'), 10); near(at('g-c-phone', 10), 20 * rl(6, 30, 0.3, 0.01)) })
  it('الوشيعة الصافية', () => { near(at('g-c-ur2', 1200), 1.48); near(at('g-c-dur', 0), 20); near(at('g-c-dur', 3), 7.4); near((200 * 6) / 2000, 0.6) })
  it('المقاومة المشتركة ولوحة التغذية', () => { near(at('g-c-ia', 15), 1000 * rl(12, 60, 0.9, 0.015)); near(at('g-c-ib', 40), 22.2); near(at('g-c-psu', 6), 1.89); near(at('g-c-psu', 6), 50 * rl(6, 100, 0.6, 6e-3)); near(at('g-c-psu', 3, 1), 1.48); near((50 * 6) / 75, 4) })
  it('كل بيان في الوحدة مستعمل في تمرين', () => { const used = new Set(EXERCISES.flatMap((e) => [...figIds(e.intro), ...e.steps.flatMap((s) => figIds(s.a))])); expect(Object.keys(GR3).filter((id) => !used.has(id))).toEqual([]) })
  it('توزيع التمارين على المحاور', () => { const g = EXERCISES.filter((e) => e.unit === 3).map((e) => e.group); for (const [n, m] of [['عناصر الدارة والقياس', 4], ['ثنائي القطب RC', 4], ['ثنائي القطب RL', 6], ['دارة واحدة فيها RC و RL', 8]] as const) expect(g.filter((x) => x === n).length, n).toBeGreaterThanOrEqual(m) })
  it('ما طلبته الملفات موجود في الدروس', () => { const t = JSON.stringify(LESSONS.filter((l) => l.unit === 3)); for (const w of ['قانون لنز', 'INV', 'الأمبيرمتر', 'اصطلاح الآخذة', 'مولد توتر حقيقي', 'قبل الفتح', 'نواة حديدية', 'E_{th}', 'فرع كامل']) expect(t.includes(w), w).toBe(true) })
})
