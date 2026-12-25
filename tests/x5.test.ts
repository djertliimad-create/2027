import { describe, expect, it } from 'vitest'
import { EXERCISES, FORMULAS, figIds } from '../src/lib/content'
import { GR5, TC } from '../src/figures/g5'

/** أرقام تمارين الوحدة 5: الكتل تُقارن بكتل الذرات المعروفة ناقص الإلكترونات، والأنصاف الزمنية بالقيم المنشورة، وكل قراءة بيانية بالمنحنى المرسوم. */
const near = (a: number, b: number, rel = 0.02) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-300)
const { LN2, log, exp, log2 } = Math, NA = 6.02e23, Y = 365.25 * 86400, u = 931.5, J = 1.6e-13, me = 0.000549, mp = 1.00728, mn = 1.00866
/** كتل الذرات (u) من جداول الكتل الذرية */
const ATOM: Record<string, [number, number, number]> = { H2: [1, 2, 2.014102], H3: [1, 3, 3.016049], He3: [2, 3, 3.016029], He4: [2, 4, 4.002603], C14: [6, 14, 14.003242], N14: [7, 14, 14.003074], Cl38: [17, 38, 37.968010], Fe56: [26, 56, 55.934936], Kr90: [36, 90, 89.919528], Sr94: [38, 94, 93.915361], Xe140: [54, 140, 139.921646], Ba142: [56, 142, 141.916432], Pb206: [82, 206, 205.974465], Po210: [84, 210, 209.982874], Rn222: [86, 222, 222.017578], Ra226: [88, 226, 226.025410], U234: [92, 234, 234.040952], U235: [92, 235, 235.043930], Pu238: [94, 238, 238.049560], Mo102: [42, 102, 101.910297], Te135: [52, 135, 134.91645], Pu239: [94, 239, 239.052163] }
const nuc = (k: string) => ATOM[k][2] - ATOM[k][0] * me
const El = (k: string, m = nuc(k)) => { const [Z, A] = ATOM[k]; return (Z * mp + (A - Z) * mn - m) * u }
const f = (id: string, x: number, i = 0) => GR5[id].c[i].f(x)
const text = (id: string) => { const e = EXERCISES.find((x) => x.id === id)!; return JSON.stringify([e.intro, e.steps]) }

describe('تمارين الوحدة 5: كتل الأنوية المعطاة صحيحة', () => {
  it('كل كتلة مكتوبة في التمارين كتلة نواة لا كتلة ذرة', () => {
    const given: [string, string, number][] = [['nu-polonium-ln', 'Po210', 209.9368], ['nu-polonium-ln', 'Pb206', 205.9295], ['nu-radon-gas', 'Ra226', 225.9771], ['nu-radon-gas', 'Rn222', 221.9704], ['nu-pacemaker', 'Pu238', 237.998], ['nu-pacemaker', 'U234', 233.9905], ['nu-binding', 'Cl38', 37.9587], ['nu-binding', 'Fe56', 55.9207], ['nu-binding', 'U235', 234.9934], ['nu-kr', 'Kr90', 89.8998], ['nu-kr', 'Ba142', 141.8857], ['nu-levels', 'Sr94', 93.8945], ['nu-levels', 'Xe140', 139.892], ['nu-fusion', 'H2', 2.01355], ['nu-fusion', 'H3', 3.0155], ['nu-fusion', 'He3', 3.01493], ['nu-fusion', 'He4', 4.00151]]
    for (const [ex, k, m] of given) { expect(Math.abs(m - nuc(k)), `${ex} ${k}`).toBeLessThan(3e-4); expect(text(ex), `${ex} ${k}`).toContain(String(m).replace('.', ',')) }
  })
  it('طاقات الربط والطاقات المحررة', () => {
    near(El('Po210'), 1645, 1e-3); near(El('Pb206'), 1622, 1e-3); near(El('Rn222') / 222, 7.69, 2e-3); near(El('Cl38'), 323, 2e-3); near(El('Fe56') / 56, 8.79, 1e-3); near(El('U235') / 235, 7.59, 1e-3); near(El('Sr94') / 94, 8.59, 1e-3); near(El('Xe140') / 140, 8.29, 1e-3); near(El('C14'), 105.3, 2e-3)
    near((nuc('Ra226') - nuc('Rn222') - nuc('He4')) * u, 4.84, 0.02); near((nuc('Pu238') - nuc('U234') - nuc('He4')) * u, 5.58, 0.01)
    near((nuc('U235') + mn - nuc('Kr90') - nuc('Ba142') - 4 * mn) * u, 169, 5e-3); near((nuc('U235') + mn - nuc('Sr94') - nuc('Xe140') - 2 * mn) * u, 185, 5e-3)
    near((nuc('H2') + nuc('H3') - nuc('He4') - mn) * u, 17.6, 3e-3); near((2 * nuc('He3') - nuc('He4') - 2 * mp) * u, 12.8, 6e-3)
    // طاقات الربط المقربة في نص البلوتونيوم تعطي قيمة قريبة من حساب الكتل
    near((nuc('Pu239') + mn - nuc('Mo102') - nuc('Te135') - 3 * mn) * u, 205, 0.06)
  })
  it('كتلة الذرة بدل كتلة النواة تعطي طاقة خاطئة', () => { near(El('C14', 14.00324), 102.2, 2e-3); near((nuc('U235') + mn - 89.9195 - 141.9164 - 4 * mn) * u, 122.4, 5e-3) })
})
describe('تمارين الوحدة 5: التناقص والبيانات', () => {
  it('القراءات تقع على المنحنيات', () => {
    const at: [string, number, number, number?][] = [['g-n-u', 4.5, 2.5], ['g-n-u', 6.5, 1.85], ['g-n-u', 1.5, 3.97], ['g-n-na', 15, 6], ['g-n-na', 30, 3], ['g-nd-na', 15, 0.785], ['g-n-i', 8, 0.5], ['g-n-i', 24, 0.125], ['g-m-co', 5.3, 1], ['g-m-co', 10.6, 0.5], ['g-md-pu', 88, 0.6], ['g-ln-po', 138, LN2], ['g-ln-po', 101.7, log(5 / 3)], ['g-ln-rn', 3.8, -LN2], ['g-ln-pu', 2.4, 0.69], ['g-r-ar', 1.3, 1], ['g-r-ar', 4.5, 10], ['g-r-pb', 4.5, 0.865], ['g-a-n', 10, 3.21], ['g-dnd', 0, 3.21]]
    for (const [id, x, y] of at) near(f(id, x), y, 0.015); expect(Math.abs(f('g-dnd', 10))).toBeLessThan(1e-9)
    for (const [t, A] of [1000, 762, 581, 442, 337, 257, 196].entries()) { near(exp(f('g-ln-ba', t)), A, 3e-3) }
  })
  it('كل إسقاط في رسوم الحل على المنحنى', () => { for (const g of Object.values(GR5)) for (const [x, y] of g.pr ?? []) near(g.c[0].f(x), y, 0.012) })
  it('أنصاف الأعمار قريبة من القيم المنشورة', () => { for (const [a, b] of [[4.5e9, 4.468e9], [15, 14.96], [8, 8.02], [5.3, 5.27], [138, 138.4], [3.8, 3.82], [88, 87.7], [2.41e4, 2.411e4], [1.3e9, 1.25e9], [6, 6.007], [122, 122.2], [12, 12.32], [1600, 1600], [30, 30.05], [3.65, 3.72], [2.55, 2.55], [32.32, 32.32], [14.02, 14.33]]) near(a, b, 0.045) })
  it('الصوديوم: حجم الدم ونشاط العينة', () => { const l = LN2 / 54000; near((l * 1.57e8 * 2 ** (-5 / 15)) / 8, 200); near((1.2e21 * 24) / NA, 4.8e-2); near(l * 3e20, 3.8e15); near(15 * log2(5), 34.8) })
  it('الكوبالت والبلوتونيوم 241', () => { const l = LN2 / (5.3 * Y); near((l * 2 * NA) / 60, 8.3e13); const k = log(3.4 / 3.08) / 2; near(k, 0.049); near(3.4e9 * exp(3 * k), 3.94e9); near(((k / Y) * 1e-3 * NA) / 241, 3.9e9) })
  it('الرادون', () => { const n = 0.02 / (8.32 * 303), l = LN2 / (3.8 * 86400); near(n, 7.9e-6); near(l * n * NA, 1e13); near(l * n * NA * 2 ** (-100 / 3.8), 1.2e5); near((2 ** (-4 / 3.8) * 1e-3 * 22.4) / 222, 4.9e-5); near(3.8 * log2(10), 12.6); const a = LN2 / (3.9 * 86400); near(((5e3 / a) * 222) / NA, 9e-13); near(3.9 * log2(5000 / 300), 15.8) })
  it('التكنيسيوم: ثلاثة بيانات', () => { near(LN2 / TC / 3600, 6); near(555e6 / TC, 1.73e13); near((555e6 / TC) * 99 / NA, 2.84e-9); near(log(1 / 0.63) / TC / 3600, 4); near(1 / TC / 3600, 8.7) })
  it('التريتيوم والراديوم', () => { near((LN2 / (12 * Y)) * 1e12 / 32, 57); const l = LN2 / (1600 * Y); near((3.7e10 * 226) / (l * NA), 1, 0.02); near(3.7e10 * 3600 * 4.84 * J, 103) })
  it('الطب النووي', () => { const l = LN2 / (8 * 86400); near((3.2e9 / l * 131) / NA, 6.96e-7); near(3.2e9 / 256, 1.25e7); near(8 * log2(32), 40); near((4e9 / 2.2e-6) * exp(-0.19 * 4.8), 7.3e14); const o = LN2 / 122; near(3.7e7 / o / ((5 / 18) * NA), 3.9e-14); near(log(1 / 0.0015) / o / 60, 19) })
  it('منظم القلب', () => { const A = 0.056 / (5.58 * J), l = LN2 / (88 * Y); near(A, 6.27e10); near((A / l) * 238 / NA, 9.9e-2); near(0.056 * 2 ** (-50 / 88), 0.038); near(2000 / (5.58 * J), 2.2e15, 0.03) })
  it('التأريخ', () => { near((1.3e9 / LN2) * log(11), 4.5e9); near((4.5e9 / LN2) * log(1 + (0.1 * 238) / (10 * 206)), 7.5e7); const l = LN2 / (5730 * Y), N = (2.093e-12 / 14) * NA; near(l * N, 0.345, 5e-3); near((5730 / LN2) * log(0.352 / 0.345), 166, 5e-3); near((5730 / LN2) * log(0.352 / 0.3485), 83) })
  it('السيزيوم', () => { const A0 = 0.4 * 2 ** (28 / 30), l = LN2 / (30 * Y); near(A0, 0.764); near((A0 - 0.4) / l, 5e8) })
})
describe('تمارين الوحدة 5: الطاقة', () => {
  it('المستويات والمفاعل', () => { const a = (92 * mp + 144 * mn) * u, b = (234.9934 + mn) * u, c = (93.8945 + 139.892 + 2 * mn) * u; expect([a, b, c].map(Math.round)).toEqual([221619, 219836, 219651]); near((a - c - 140 * 8.29) / 94, 8.59, 2e-3); const n = 3e9 / ((b - c) * J); near(n, 1e20); near((n * Y * 235) / NA, 1.25e6) })
  it('الوقود خلال شهر', () => { const E = 30e6 * 30 * 86400, e = 176.5 * J; near(((E / 0.3 / e) * 235) / NA, 3.6e3); near((E * 0.3 / e) * 235 / NA, 320, 0.03) })
  it('البلوتونيوم 239', () => { const E = 102 * 8.6 + 135 * 8.3 - 239 * 7.5, g = (NA / 239) * E * J; near(E, 205); near(g, 8.3e10); near((0.3 * g) / 30e6 / 60, 14); near((g * 1e3) / 7.5e6, 1.1e7) })
  it('الاندماج مقابل البترول', () => { near(NA * 17.6 * J, 1.7e12); near((NA * 17.6 * J) / 42e6, 4e4) })
  it('كل بيان مستعمل في تمرين، والقوانين المضافة موجودة', () => {
    const used = new Set(EXERCISES.flatMap((e) => [...figIds(e.intro), ...e.steps.flatMap((s) => figIds(s.a))])); expect(Object.keys(GR5).filter((id) => !used.has(id))).toEqual([])
    for (const id of ['rock-age', 'two-act', 'dnd', 'm-act', 'fuel', 'p-act', 'm-nuc']) expect(FORMULAS.some((x) => x.id === id), id).toBe(true)
    expect(EXERCISES.filter((e) => e.unit === 5).length).toBeGreaterThanOrEqual(33)
  })
})
