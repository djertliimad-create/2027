import { describe, expect, it } from 'vitest'
import { EXERCISES } from '../src/lib/content'
import { draw, length, pool, scale, share, solve, swap, work, type Want } from '../src/lib/maker'

const rnd = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const by = (ids: string[]) => ids.map((id) => EXERCISES.find((e) => e.id === id)!)
describe('مولد الفروض', () => {
  it('الورقة تناسب المدة والوحدات', () => {
    for (const stream of ['SE', 'TM'] as const) for (const [min, units] of [[60, [1]], [60, [3, 4]], [120, [2, 3]], [120, [1, 5, 6]], [180, [1, 2, 3]], [0, [1, 2, 3, 4, 5, 6]]] as const) for (let k = 1; k < 6; k++) {
      const w: Want = { stream, units: [...units], min, level: 0 }, es = by(draw(w, [], [], rnd(k * 97))), t = es.reduce((a, e) => a + solve(e, stream), 0)
      expect(es.length).toBeGreaterThan(0); expect(new Set(es).size).toBe(es.length); expect(es.every((e) => (units as readonly number[]).includes(e.unit) && e.streams.includes(stream))).toBe(true)
      expect([stream, min, units, Math.abs(t - work(w)) / work(w) < 0.2]).toEqual([stream, min, units, true]); expect(new Set(es.map((e) => e.unit)).size).toBe(Math.min(units.length, es.length))
    }
  })
  it('المثبت يبقى، والبديل من الوحدة نفسها', () => {
    const w: Want = { stream: 'SE', units: [1, 3], min: 120, level: 0 }, a = pool(w)[0].id, ids = draw(w, [a], [], rnd(5)); expect(ids).toContain(a); expect(ids.length).toBeGreaterThan(1)
    const b = swap(w, ids, ids[1], [], rnd(9)); expect(ids).not.toContain(b); expect(by([b])[0].unit).toBe(by([ids[1]])[0].unit)
    expect(draw({ ...w, units: [] })).toEqual([]); expect(length({ ...w, min: 0 })).toBe(210)
  })
  it('السلم 20 نقطة بالضبط، ولكل سؤال ربع نقطة على الأقل', () => {
    expect(share([1, 1, 2], 8)).toEqual([2, 2, 4]); expect(share([5, 1], 4)).toEqual([3, 1])
    const r = rnd(11); for (let k = 0; k < 200; k++) { const es = Array.from({ length: 1 + (k % 4) }, () => EXERCISES[Math.floor(r() * EXERCISES.length)]), s = scale(es); expect(s.reduce((a, x) => a + x.pts, 0)).toBe(20); s.forEach((x, i) => { expect([es[i].id, x.steps.reduce((a, b) => a + b, 0)]).toEqual([es[i].id, x.pts]); expect(Math.min(...x.steps)).toBeGreaterThanOrEqual(0.25) }) }
  })
})
