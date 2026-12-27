import { describe, expect, it } from 'vitest'
import { EXERCISES } from '../src/lib/content'
import { check, readNumber, targets, type Target } from '../src/lib/result'

const t = (v: number, x: Partial<Target> = {}): Target => ({ sym: 'x', v, unit: '\\mathrm{m}', ...x })
describe('اكتب جوابك', () => {
  it('يقرأ العدد كما يكتبه التلميذ', () => {
    for (const [s, v] of [['3,2', 3.2], ['3.2', 3.2], ['٣٫٢', 3.2], [' - 3,2 ', -3.2], ['−3,2', -3.2], ['3,2×10⁻³', 3.2e-3], ['3.2x10^-3', 3.2e-3], ['3,2 X 10-3', 3.2e-3], ['3,2.10^-3', 3.2e-3], ['3,2·10^(-3)', 3.2e-3], ['3.2e-3', 3.2e-3], ['3,2*10**-3', 3.2e-3], ['10^-4', 1e-4], ['-10^3', -1e3], ['2/3', 2 / 3], [',5', 0.5], ['5,', 5], ['7,9 m/s', 7.9], ['20%', 20], ['3,2×10', 32], ['v=12', 12], ['1,6×10^5 J', 1.6e5]] as const) expect(readNumber(s), s).toBeCloseTo(v, 9)
    for (const s of ['', 'abc', 'm/s', '--3', '1/0', '3,2,1', '×10^3']) expect(readNumber(s), s).toBeUndefined()
  })
  it('يحكم ويدل على مكان الخطأ', () => {
    expect(check(t(7.9), 7.9)).toBe('ok'); expect(check(t(7.9), 8)).toBe('ok'); expect(check(t(7.9), 8.3)).toBe('near'); expect(check(t(7.9), -7.9)).toBe('sign')
    expect(check(t(7.9), 7900)).toBe('ten'); expect(check(t(7.9), 0.079)).toBe('ten'); expect(check(t(2), 120)).toBe('time'); expect(check(t(10), 36)).toBe('time'); expect(check(t(3), 6)).toBe('two'); expect(check(t(3), 5)).toBe('bad')
    const z = t(38, { unit: '', whole: true }); expect(check(z, 38)).toBe('ok'); expect(check(z, 39)).toBe('bad')
    const ph = t(4.8, { sym: '\\mathrm{pK_a}', unit: '' }); expect(check(ph, 4.76)).toBe('ok'); expect(check(ph, 5)).toBe('near'); expect(check(ph, 6)).toBe('bad')
    expect(check(t(138, { graph: true }), 145)).toBe('ok')
  })
  it('لا يعطي الجواب وحده: القيمة المطلوبة نفسها مقبولة، ولا قيمة صفرية', () => {
    let n = 0
    for (const e of EXERCISES) e.steps.forEach((_, i) => { for (const x of targets(e, i)) { n++; expect(Number.isFinite(x.v) && x.v !== 0, `${e.id}:${i} ${x.sym}`).toBe(true); expect(check(x, x.v), `${e.id}:${i} ${x.sym}`).toBe('ok'); expect(readNumber(String(x.v)), `${e.id}:${i}`).toBeCloseTo(x.v, 9) } })
    expect(n).toBeGreaterThan(900)
  })
})
