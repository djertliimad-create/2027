import { describe, expect, it } from 'vitest'
import { tex } from '../src/lib/tex'
import { CALC, esterExact, gap, mid, num } from '../src/sims/calc'
import { SIMS, est } from '../src/sims/defs'
import { sample } from '../src/physics'
import { defaults, type P } from '../src/sims/types'
import { texeval } from './texeval'

/** قيم عشوائية ثابتة البذرة، بأربعة أرقام معنوية، كما يكتبها التلميذ */
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const cases = (d: (typeof SIMS)[number]): P[] => {
  const base = defaults(d), pick = () => Object.fromEntries(d.params.map((x) => [x.key, x.options || x.int ? x.min + Math.floor(rnd() * (x.max - x.min + 1)) : +(x.min + rnd() * (x.max - x.min)).toPrecision(4)]))
  return [base, ...(d.presets ?? []).map((q) => ({ ...base, ...q.p })), ...d.params.flatMap((x) => [{ ...base, [x.key]: x.min }, { ...base, [x.key]: x.max }]), ...d.params.filter((x) => x.options).flatMap((x) => x.options!.map((_, i) => ({ ...base, [x.key]: i }))), ...Array.from({ length: 25 }, pick)]
}
describe('حساب المخابر', () => {
  it('لكل مخبر معادلاته وحسابه', () => expect(Object.keys(CALC).sort()).toEqual(SIMS.map((d) => d.id).sort()))
  for (const d of SIMS) it(`${d.id}: التعويض بالأرقام يعطي النتيجة المعروضة`, () => {
    let seen = 0
    for (const p of cases(d)) {
      const T = d.timeline?.max(p) ?? 0
      for (const t of [0, T * 0.137, T / 2, T * 0.83, T]) {
        for (const [sig, tol] of [[3, 4e-3], [6, 4e-6]] as const) {
          const c = CALC[d.id](p, t, sig)
          for (const s of c.steps) {
            const at = `${d.id} «${s.t}» ${s.n} ${JSON.stringify(p)} t=${t}`
            expect(Number.isFinite(s.v), at).toBe(true)
            if (!s.n) continue
            const w = texeval(s.n); seen++
            expect(Math.abs(w - s.v), `${at} → ${w} ≠ ${s.v}`).toBeLessThanOrEqual(tol * Math.max(Math.abs(s.v), s.ref ?? 0) + 1e-29)
          }
          for (const k of c.checks) { expect(Number.isFinite(gap(k)), `${d.id} ${k.t}`).toBe(true); if (!k.why) expect(gap(k), `${d.id} «${k.t}» ${JSON.stringify(p)} t=${t}: ${k.a[1]} / ${k.b[1]}`).toBeLessThan(0.01) }
        }
      }
    }
    expect(seen).toBeGreaterThan(100)
  })
  it('كل المعادلات والتعويضات تُرسم بلا خطأ', () => {
    for (const d of SIMS) for (const p of cases(d).slice(0, 14)) { const c = CALC[d.id](p, (d.timeline?.max(p) ?? 0) * 0.3, 3); for (const x of [...c.eqs.map((e) => e.s), ...c.steps.flatMap((s) => [s.f, s.n ?? '', `\\mathrm{${s.u ?? ''}}`]), ...c.checks.flatMap((k) => [k.a[0], k.b[0]])]) expect(() => tex(x, true, true), `${d.id} ${x}`).not.toThrow() }
  })
  it('الأسترة: الحل العددي يوافق الحل المضبوط في حدود 0,5%', () => {
    const d = SIMS.find((x) => x.id === 'ester')!
    for (const p of cases(d)) for (const t of [0.5, 3, 10]) { const s = est(p); expect(Math.abs(sample(s.tab, s.T, t) - esterExact(p, t).x) / s.xmax, JSON.stringify(p)).toBeLessThan(0.005) }
  })
  it('كتابة الأعداد', () => { expect(num(0.632, 3)).toBe('0,632'); expect(num(12345, 3)).toBe('1,23\\times10^{4}'); expect(num(12345.6, 6)).toBe('12345,6'); expect(num(0.00456, 3)).toBe('4,56\\times10^{-3}'); expect(num(9.996, 3)).toBe('10,00'); expect(mid(1.2, 5)).toBe('1,2'); expect(mid(200, 5)).toBe('200'); expect(mid(0.003, 5)).toBe('3\\times10^{-3}'); expect(mid(1.20004, 5)).toBe('1,2000') })
})
