import { describe, expect, it } from 'vitest'
import { EXERCISES, FORMULAS, LESSONS, figIds } from '../src/lib/content'
import { GR6, GR7, eq } from '../src/figures/g6'
import { slopeAt } from '../src/figures/graph'

/** أرقام تمارين الوحدتين 6 و 7: التوازن يُحل من ثابته، والأعمدة من قانون فاراداي، والاهتزازات من أدوارها، وكل قراءة بيانية تُقارن بالمنحنى المرسوم. */
const near = (a: number, b: number, rel = 0.02) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-300)
const { PI, sqrt, cos, sin, acos, log } = Math, F = 96500, RAD = PI / 180
const f6 = (id: string, x: number, i = 0) => GR6[id].c[i].f(x), f7 = (id: string, x: number, i = 0) => GR7[id].c[i].f(x)
/** تقدم الأسترة انطلاقا من أي مزيج: حل عددي لـ Qr = K */
const solve = (a: number, b: number, e: number, w: number, K = 4) => { let lo = -Math.min(e, w), hi = Math.min(a, b); for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if ((e + m) * (w + m) < K * (a - m) * (b - m)) lo = m; else hi = m } return (lo + hi) / 2 }
/** الكتل المولية من الصيغة: عدد C و H و O */
const M = (c: number, h: number, o: number) => 12 * c + h + 16 * o
const ester = (n: number) => 14 * n + 32, alcohol = (n: number) => 14 * n + 18

describe('الوحدة 6: الصيغ والكتل المولية', () => {
  it('الصيغ العامة', () => { for (const n of [2, 3, 4, 5, 7]) { expect(M(n, 2 * n, 2)).toBe(ester(n)); expect(M(n, 2 * n + 2, 1)).toBe(alcohol(n)) } expect([ester(4), ester(7), ester(3), alcohol(4), alcohol(5)]).toEqual([88, 130, 74, 74, 88]) })
  it('الصابون والزيت', () => { expect(M(57, 104, 6)).toBe(884); expect(M(18, 33, 2) + 23).toBe(304); expect(884 + 3 * 40).toBe(3 * 304 + M(3, 8, 3)); near((3 * 884 * 304) / 884, 912) })
  it('النسب الكتلية', () => { near(32 / 0.364, 88, 2e-3); near(48 / 88, 0.545, 1e-3); near(1.48 / 0.02, 74) })
})
describe('الوحدة 6: الأسترة', () => {
  it('حل المعادلة المغلق يطابق الحل العددي', () => { for (const [a, b, K] of [[1, 2, 4], [1, 3, 4], [0.3, 0.9, 4], [0.184, 0.525, 4]]) near(eq(a, b, K), solve(a, b, 0, 0, K), 1e-6) })
  it('المردود لكل مزيج', () => {
    near(eq(1, 2), 0.85, 6e-3); near(eq(1, 3), 0.9, 4e-3); near(eq(1, 5), 0.945, 1e-3); near(eq(0.3, 0.9), 0.27, 4e-3); near(eq(0.184, 0.525), 0.165, 2e-3); near(eq(0.184, 0.525) / 0.184, 0.9, 5e-3); near(eq(1, 5.46), 0.95, 1e-3)
    near(sqrt(2.25) / (1 + sqrt(2.25)), 0.6); near(solve(0, 0, 0.5, 0.5, 4), -1 / 6, 1e-6)
  })
  it('الأمزجة التي فيها المركبات الأربعة', () => {
    near(solve(1, 1, 1, 1), 1 / 3, 1e-6); expect(Math.abs(solve(1, 1, 2, 2))).toBeLessThan(1e-9); near(-solve(0.5, 1, 3, 1.5), 0.22); near(-solve(1, 1, 3, 3), 1 / 3, 1e-6)
    near(0.2 + solve(0.2, 0.1, 0.2, 0.2), 0.226, 2e-3); near(0.2 + solve(0.1, 0.1, 0.2, 0), 0.246, 3e-3); near(-solve(0, 0, 0.5, 5), 0.377, 2e-3)
  })
  it('البيانات تعطي القراءات المكتوبة', () => {
    near(f6('g-es-prim', 20), 0.2, 1e-3); near(slopeAt(GR6['g-es-prim'].c[0].f, 0, 1e-4), 0.4 / 30, 2e-3); expect(f6('g-es-prim', 160, 1)).toBeLessThan(0.36); near(f6('g-es-prim', 400, 1), 0.4, 0.011)
    near(f6('g-es-acid', 5), 0.35, 1e-3); near(slopeAt(GR6['g-es-acid'].c[0].f, 0, 1e-5), -0.04, 2e-3); near(f6('g-es-acid', 200), 0.2)
    for (const [t, V] of [[0, 25], [1, 18.8], [2, 15], [3, 12.5], [4, 11], [6, 9.4], [8, 8.8]]) expect(Math.abs((50 - f6('g-es-titr', t)) / 2 - V), `t=${t}`).toBeLessThan(0.08)
    near(f6('g-es-titr', 1.5), 16.65, 1e-3); near(f6('g-es-meet', 80), 1 / 3, 5e-3); near(f6('g-es-meet', 80, 1), 1 / 3, 5e-3)
    near(f6('g-es-shift', 45), 0.2, 0.01); near(f6('g-es-shift', 80, 1), 0.226, 5e-3); near(f6('g-es-dean', 12), 1.7, 1e-3); near(3.4 / 18, 0.189); near(26.6 / 74, 0.36)
    expect([0, 1, 2].map((i) => +f6('g-es-four', 140, i).toFixed(2))).toEqual([0.27, 0.2, 0.18]); expect(f6('g-es-four', 60, 3)).toBeLessThan(f6('g-es-four', 60, 1))
  })
  it('الناقلية أثناء التصبن', () => { near(10 * (5 + 20) * 1e-3, f6('g-es-sigma', 0)); near(10 * (5 + 4.1) * 1e-3, 0.091); near(f6('g-es-sigma', 8), 0.1705, 1e-3); near((0.25 - 0.131) / 0.159, 0.75, 5e-3); near(f6('g-es-sigma', 24), 0.131, 5e-3) })
  it('الكتل والأحجام', () => { near((0.81 * 20) / 88, 0.184); near((1.05 * 30) / 60, 0.525); near(18 / (0.184 * 130), 0.75, 5e-3); near(9.25 / (36 + 5 + 28 + 35.5 - 12), 0.1); near(15.5 / (3 * 0.02 * 304), 0.85) })
})
describe('الوحدة 6: الأعمدة', () => {
  it('عمود الفضة وعمود دانيال على البيان', () => {
    const I = ((f6('g-pl-ag', 2.5) / 2.5 / 3600) * F) / 107.9; near(I, 0.1, 0.01); near((2 * 0.01 * F) / 0.1 / 3600, 5.36, 5e-3)
    const J = ((f6('g-pl-cu', 0) - f6('g-pl-cu', 3)) / 3 / 3600) * 0.05 * 2 * F; near(J, 0.27, 0.01); expect(Math.abs(f6('g-pl-cu', 5))).toBeLessThan(1e-9); near((2 * 0.025 * F) / J / 3600, 5, 1e-3)
  })
  it('عمود الألمنيوم', () => { const x = 216 / (6 * F); near(x, 3.73e-4); near(2 * x * 27, 0.02, 0.01); near(3 * x * 63.5, 0.071); near(0.5 + (2 * x) / 0.05, 0.515, 1e-3); near(0.5 - (3 * x) / 0.05, 0.478, 1e-3) })
  it('القصدير والرصاص: ثابت التوازن يوافق الكمونات المعروفة', () => { near(10 ** ((2 * (-0.1262 + 0.1375)) / 0.05916), 2.4, 0.02); const y = 0.14 / 3.4; near(y, 0.041); near((0.1 + y) / (0.1 - y), 2.4, 1e-6); near(2 * y * 0.1 * F, 7.9e2, 0.01) })
  it('المعدن المجهول والمصباح وعمود الساعة والطلاء', () => {
    near(0.327 / (0.318 / 63.5), 65.4, 5e-3); near((2 * 5e-3 * F) / 0.1, 9650); near((2 * 0.1 * F) / 0.02 / 3600, 268, 1e-3); near(3.3 * 2 * 0.1 * F, 6.4e4, 6e-3)
    near(25000 / 8766, 2.9, 0.02); near((540 / (2 * F)) * 65.4, 0.18, 0.02); near(((1.05 / 107.9) * F) / 0.5 / 60, 31.3, 0.01); near(0.5 / 50, 0.01)
  })
  it('تحليل الماء', () => { const n = (0.5 * 1930) / F; near(n, 0.01); near((n / 2) * 24, 0.12); near((n / 4) * 24, 0.06) })
})
describe('الوحدة 7: الاهتزازات', () => {
  it('البيانات تعطي القراءات المكتوبة', () => {
    near(f7('g-os-x', 0.4), 4, 1e-9); near(f7('g-os-x', 0.2), -4, 1e-9); near(f7('g-os-e', 0.1), 40, 1e-9); near(f7('g-os-e', 0.2, 1), 40, 1e-9); near(f7('g-os-t2m', 0.5), 0.99, 5e-3); near(f7('g-os-damp', 0.5), 4, 1e-9); near(f7('g-os-damp', 1), 3.2, 1e-9)
    near(f7('g-os-l', 1), 4.03, 2e-3); near(f7('g-os-th', 1.8), 0.15, 1e-9); near(f7('g-os-u', 2), 6, 1e-9); near(f7('g-os-lce', 1), 18, 1e-9); near(f7('g-os-lce', 0.5, 1), 18, 1e-9); near(f7('g-os-tc', 2), 7.9, 1e-3); near(f7('g-os-rlc', 4), 6, 1e-9); near(f7('g-os-rlc', 8), 4.5, 1e-9)
    // القمم المقروءة هي فعلا قمم المنحنى المتخامد
    for (const [id, T] of [['g-os-damp', 0.5], ['g-os-rlc', 4]] as const) { let m = 0; for (let t = 0.8 * T; t < 1.2 * T; t += T / 2000) m = Math.max(m, f7(id, t)); near(f7(id, T), m, 2e-3) }
  })
  it('النواس المرن', () => {
    const T = (m: number, k: number) => 2 * PI * sqrt(m / k); near(T(0.2, 49), 0.4, 5e-3); near(T(0.2, 50), 0.4, 0.01); near(T(0.25, 25), 0.63, 5e-3); near(T(0.25, 40), 0.5, 0.01); near(T(0.1, 20), 0.44, 0.01); near(T(0.3, 20), 0.77, 5e-3)
    near(0.5 * 50 * 0.04 ** 2, 0.04); near(Math.hypot(0.03, 0.04), 0.05); const p = acos(0.6); near(p, 0.93, 5e-3); near(-10 * 0.05 * sin(p), -0.4, 1e-6); near((PI / 2 - p) / 10, 0.064, 0.01); near(1 - 0.8 ** 2, 0.36)
    // المعادلة الزمنية تحقق المعادلة التفاضلية عدديا
    const x = (t: number) => 0.05 * cos(10 * t + p), h = 1e-4; for (const t of [0.1, 0.33]) near((x(t + h) - 2 * x(t) + x(t - h)) / h ** 2, -100 * x(t), 1e-4)
  })
  it('النواس البسيط', () => {
    near((9.8 * 1.8 ** 2) / (4 * PI ** 2), 0.8, 6e-3); near(0.15 / RAD, 8.6, 2e-3); near(1 - cos(8.6 * RAD), 0.01124, 1e-3); near(sqrt(2 * 9.8 * (1 - cos(30 * RAD))), 1.62, 5e-3); near(0.98 * (3 - 2 * cos(30 * RAD)), 1.24, 5e-3); near(acos(0.735) / RAD, 43, 0.01)
    // الدور الحقيقي: المتوسط الحسابي الهندسي
    const ratio = (deg: number) => { let a = 1, b = cos((deg * RAD) / 2); for (let i = 0; i < 8; i++) [a, b] = [(a + b) / 2, sqrt(a * b)]; return 1 / a }
    for (const [d, r] of [[5, 1], [10, 1.002], [30, 1.017], [60, 1.073]]) expect(Math.abs(ratio(d) - r), `${d}°`).toBeLessThan(6e-4)
  })
  it('الدارة RLC', () => {
    const T = (L: number, C: number) => 2 * PI * sqrt(L * C); near(T(0.1, 1e-6), 2e-3, 0.01); near(T(0.2, 2e-6), 4e-3, 0.01); near(T(0.025, 1e-6), 1e-3, 0.01); near(6 * sqrt(1e-6 / 0.1), 1.9e-2, 5e-3); near(1e-6 * 6 * ((2 * PI) / 2e-3), 1.9e-2, 0.01)
    near(2 * sqrt(0.1 / 1e-6), 632, 1e-3); near(1 - (6 / 8) ** 2, 0.44, 0.01)
    // مقاومة 70 أوم تعطي تخامد المنحنى (2)، و900 أوم أكبر من المقاومة الحرجة
    near(-log(f7('g-os-three', 2, 1) / 6) / 2, 70 / (2 * 0.1) / 1000, 1e-6); expect(900).toBeGreaterThan(2 * sqrt(0.1 / 1e-6))
  })
})
describe('الوحدتان 6 و 7: اكتمال المحتوى', () => {
  const ex = (u: number) => EXERCISES.filter((e) => e.unit === u)
  it('التمارين القديمة بقيت بمعرفاتها، ولكل تمرين مجموعة ومصدر', () => { for (const id of ['chem-daniell', 'chem-ester', 'osc-spring', 'osc-rlc']) expect(EXERCISES.some((e) => e.id === id)).toBe(true); for (const e of [...ex(6), ...ex(7)]) { expect(e.group && e.source, e.id).toBeTruthy(); expect(e.pts, e.id).toBeGreaterThanOrEqual(e.id.startsWith('bac') ? 4 : 5); /* التمرين الأول والثاني في موضوع ر/تر الرسمي على 4 */ expect(e.steps.every((s) => s.a.length > 0)).toBe(true) } })
  it('كل بيان مستعمل في تمرين، ورسم الحل في الجواب فقط', () => {
    for (const [G, u] of [[GR6, 6], [GR7, 7]] as const) for (const [id, g] of Object.entries(G)) { expect(ex(u).some((e) => figIds([...e.intro, ...e.steps.flatMap((s) => s.a)]).includes(id)), id).toBe(true); if (g.pr) { expect(ex(u).some((e) => figIds(e.intro).includes(id + '-s')), id).toBe(false); expect(ex(u).some((e) => e.steps.some((s) => figIds(s.a).includes(id + '-s'))), id).toBe(true) } }
  })
  it('كل إسقاط في رسوم الحل على المنحنى', () => { for (const g of [...Object.values(GR6), ...Object.values(GR7)]) for (const [x, y] of g.pr ?? []) expect(Math.min(...g.c.map((c) => Math.abs(c.f(x) - y))), `${x}, ${y}`).toBeLessThan(g.d[1] * 0.03) })
  it('الدروس والقوانين', () => { expect(LESSONS.filter((l) => l.unit === 7).every((l) => l.blocks.length > 15 && l.quiz.length >= 4)).toBe(true); expect(FORMULAS.filter((f) => f.unit === 6).length).toBeGreaterThanOrEqual(15); expect(FORMULAS.filter((f) => f.unit === 7).length).toBeGreaterThanOrEqual(10) })
})
