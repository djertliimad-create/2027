import { beforeEach, describe, expect, it } from 'vitest'
import { LESSONS } from '../src/lib/content'
import { NEW_CARDS, calendar, cardsToday, dueErrs, isDone, makePlan, pickMix } from '../src/lib/coach'
import { FIXED, addDays, answered, backup, because, day, get, merge, nextCard, reset, restore, set, studied, synced, tidy } from '../src/lib/store'

beforeEach(() => reset())
const late = (k: string, d = addDays(-1)) => set((s) => ({ errs: { ...s.errs, [k]: { ...s.errs![k], due: d } } }))
describe('كراس الأخطاء', () => {
  it('الخطأ يدخل، ويعود غدا، ويخرج بعد 3 إصابات في أيامها', () => {
    answered('ex-a:0', true); expect(get().errs ?? {}).toEqual({})
    answered('ex-a:0', false); because('ex-a:0', 2); expect(get().errs!['ex-a:0']).toEqual({ b: 0, d: day(), due: addDays(1), w: 2 }); expect(dueErrs(get())).toEqual([])
    answered('ex-a:0', true); expect(get().errs!['ex-a:0'].b).toBe(0) // قبل يومه لا يُحسب
    for (let i = 1; i <= FIXED; i++) { late('ex-a:0'); expect(dueErrs(get())).toEqual(['ex-a:0']); answered('ex-a:0', true); expect(get().errs!['ex-a:0']).toMatchObject({ b: i, w: 2 }) }
    late('ex-a:0'); expect(dueErrs(get())).toEqual([]); answered('ex-a:0', false); expect(get().errs!['ex-a:0'].b).toBe(0)
  })
  it('من ضغط «خاطئة» ثم صحح ضغطته لا يبقى خطؤه', () => { answered('ex-a:1', false); answered('ex-a:1', true, true); expect(get().errs).toEqual({}) })
  it('لا يكبر بلا حد', () => { for (let i = 0; i < 450; i++) answered(`q-x:${i}`, false); expect(Object.keys(get().errs!).length).toBe(400) })
  it('جهازان: آخر محاولة تغلب، وأيام الدراسة لا تنقص', () => {
    const a = synced(get()), e = { b: 0, d: '2026-12-01', due: '2026-12-02' }, m = merge({ ...a, errs: { k: e }, days: { '2026-12-01': { s: 3, c: 1 } } }, { errs: { k: { b: 1, d: '2026-12-03', due: '2026-12-06' }, z: e }, days: { '2026-12-01': { s: 1, q: 4 } } })
    expect(m.errs).toEqual({ k: { b: 1, d: '2026-12-03', due: '2026-12-06' }, z: e }); expect(m.days).toEqual({ '2026-12-01': { s: 3, c: 1, q: 4 } })
    expect(tidy({ errs: { a: { b: 9, d: 'x', due: 1 }, b: e }, days: { x: { s: 'a', q: 2, z: 1 } } })).toMatchObject({ errs: { b: e }, days: { x: { q: 2 } } })
  })
  it('الخطة تبدأ بما حل يومه', () => { set({ cards: {} }); answered('q-x:0', false); late('q-x:0'); const p = makePlan(get(), 60), it = p.items.find((x) => x.k === 'errs')!; expect(it).toBeTruthy(); expect(isDone(it, get())).toBe(false); answered('q-x:0', true); expect(isDone(it, get())).toBe(true) })
})
describe('بطاقات اليوم', () => {
  it('عشر جديدة في اليوم لا أكثر، من الوحدات التي بدأها، ثم ما يُطلب', () => {
    const c = cardsToday(get()); expect(c.fresh.length).toBe(NEW_CARDS); expect(c.due).toEqual([]); expect(c.later).toBeGreaterThan(0)
    for (const id of c.fresh) { studied('n'); set((s) => ({ cards: { ...s.cards, [id]: nextCard(undefined, true) } })) }
    expect(cardsToday(get()).fresh).toEqual([]); expect(cardsToday(get(), day(), 0, 10).fresh.length).toBe(Math.min(10, c.later)); expect(cardsToday(get(), addDays(1)).fresh.length).toBe(Math.min(NEW_CARDS, c.later)); expect(cardsToday(get(), addDays(1)).due.length).toBe(NEW_CARDS)
  })
})
describe('تدريب مختلط', () => {
  it('10 أسئلة مختلفة، وما حل يومه بينها، ولا وحدة مرتين متتاليتين', () => {
    const ls = LESSONS.filter((l) => [1, 2, 3, 4].includes(l.unit)), k = `q-${ls[0].id}:0`, s = { errs: { [k]: { b: 0, d: addDays(-2), due: addDays(-1) } }, done: {} }
    for (let i = 0; i < 40; i++) { const qs = pickMix(ls, s); expect(qs.length).toBe(10); expect(new Set(qs.map((q) => q.k)).size).toBe(10); expect(qs.some((q) => q.k === k)).toBe(true); expect(new Set(qs.map((q) => q.unit)).size).toBe(4); qs.forEach((q, j) => { if (j) expect(q.unit).not.toBe(qs[j - 1].unit) }) }
    const one = pickMix(LESSONS.filter((l) => l.unit === 7), { done: {} }); expect(one.length).toBeGreaterThan(5)
  })
})
describe('أيام الدراسة ونسخة التقدم', () => {
  it('5 أسابيع كاملة من الأحد إلى السبت، وفيها اليوم', () => {
    studied('s'); studied('s'); studied('l'); const c = calendar(get()), d = c.find((x) => x.k === day())!
    expect(c.length).toBe(35); expect(new Date(c[0].k + 'T12:00').getDay()).toBe(0); expect(d.v).toBe(5); expect(d.later).toBe(false)
  })
  it('النسخة تُدمج ولا تمحو، والملف الغريب يُرفض', () => {
    set({ marks: { a: { m: 0.5, d: '2026-12-01' } }, done: { x: 1 } }); answered('ex-a:0', false); const f = backup(); reset(); set({ done: { y: 1 } })
    expect(restore(f)).toBe(true); expect(get().done).toEqual({ x: 1, y: 1 }); expect(get().marks.a.m).toBe(0.5); expect(Object.keys(get().errs!)).toEqual(['ex-a:0'])
    for (const bad of ['', '{}', '[]', 'null', '{"app":"x","data":{}}']) expect(restore(bad), bad).toBe(false)
  })
})
