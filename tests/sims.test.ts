import { describe, expect, it } from 'vitest'
import { SIMS } from '../src/sims/defs'
import { defaults, type P } from '../src/sims/types'

/** القيم الافتراضية والحدود الدنيا والقصوى والأوضاع الجاهزة: لا NaN في أي قراءة أو منحنى */
const cases = (d: (typeof SIMS)[number]): P[] => {
  const base = defaults(d)
  return [base, Object.fromEntries(d.params.map((x) => [x.key, x.min])), Object.fromEntries(d.params.map((x) => [x.key, x.max])),
    ...(d.presets ?? []).map((q) => ({ ...base, ...q.p })), ...d.params.flatMap((x) => [{ ...base, [x.key]: x.min }, { ...base, [x.key]: x.max }])]
}
describe('المخابر', () => {
  for (const d of SIMS) it(d.id, () => {
    for (const p of cases(d)) {
      const T = d.timeline?.max(p) ?? 0
      expect(Number.isFinite(T)).toBe(true)
      for (const t of [0, T / 3, T]) {
        for (const r of d.readouts(p, t)) expect(r.value, `${d.id} ${r.label} ${JSON.stringify(p)}`).not.toMatch(/NaN|undefined/)
        for (const c of d.charts(p, t)) {
          expect(c.x.max).toBeGreaterThan(c.x.min ?? 0)
          const xs = [0, 0.25, 0.5, 1].map((u) => (c.x.min ?? 0) + u * (c.x.max - (c.x.min ?? 0)))
          for (const s of c.series) if (!s.dash) for (const x of xs) expect(Number.isFinite(s.f(x)), `${d.id}/${c.id}/${s.sym} x=${x} ${JSON.stringify(p)}`).toBe(true)
        }
      }
    }
    for (const q of d.presets ?? []) for (const k of Object.keys(q.p)) expect(d.params.map((x) => x.key)).toContain(k)
  })
})
