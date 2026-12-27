import { describe, expect, it } from 'vitest'
import { EXERCISES, PART, type Block } from '../src/lib/content'
import { PER_DAY, leftToday, opened, placeOf, spend, subscribed } from '../src/lib/free'
import { appKey, ideaRows, ideasOf } from '../src/lib/ideas'
import { merge, tidy } from '../src/lib/store'

const D = '2026-12-26', E = '2026-12-27', N = [1, 2, 3, 4, 5, 6, 7]
describe('المجاني كل يوم', () => {
  it('شيء واحد في اليوم، ويتجدد في اليوم الموالي', () => {
    expect(PER_DAY).toBe(1); expect(leftToday({}, D)).toBe(1)
    const a = { free: spend({}, 'ex-a', 'تمرين', D) }; expect(opened(a, 'ex-a', D)).toBe(true); expect(leftToday(a, D)).toBe(0)
    expect(spend(a, 'idea-1-0-2', 'فكرة', D)).toBe(a.free); expect(spend(a, 'ex-a', 'تمرين', D)).toBe(a.free)
    expect(opened(a, 'ex-a', E)).toBe(false); expect(leftToday(a, E)).toBe(1); expect(spend(a, 'idea-1-0-2', 'فكرة', E)).toEqual({ d: E, k: ['idea-1-0-2'], t: 'فكرة' })
  })
  it('يتبع الحساب من جهاز إلى آخر، ولا يقبل بيانات غريبة', () => {
    const t = tidy({ free: { d: D, k: ['ex-a', 5, 'x', 'ex-<b>', 'app-1-2'], t: 'ع' } }); expect(t.free).toEqual({ d: D, k: ['ex-a', 'app-1-2'], t: 'ع' })
    for (const x of [null, 'x', { d: 'x', k: [] }, { d: D, k: 'ex-a' }]) expect(tidy({ free: x }).free).toBeUndefined()
    const s = (free: unknown) => tidy({ stream: 'M', examDate: '2027-06-13', done: {}, quiz: {}, ex: {}, labs: {}, cards: {}, vids: {}, marks: {}, exams: [], free }) as Parameters<typeof merge>[0], f = (k: string, d = D) => ({ d, k: [k], t: k })
    expect(merge(s(f('ex-a')), s(f('ex-b'))).free?.k).toEqual(['ex-a', 'ex-b']); expect(merge(s(f('ex-a')), s(f('ex-b', E))).free).toEqual(f('ex-b', E)); expect(merge(s(f('ex-a', E)), s(f('ex-b'))).free).toEqual(f('ex-a', E))
    expect(merge(s(undefined), s(f('ex-b'))).free).toEqual(f('ex-b')); expect(merge(s(f('ex-a')), s(undefined)).free).toEqual(f('ex-a'))
  })
  it('من هو المشترك؟', () => {
    const late = Date.now() + 1e6, old = Date.now() - 1e6, u = (until: number) => ({ until }) as never
    expect(subscribed({}, { state: 'guest', user: null }, false)).toBe(false); expect(subscribed({ demo: 1 }, { state: 'guest', user: null }, false)).toBe(true)
    expect(subscribed({ demo: 1 }, { state: 'guest', user: null }, true)).toBe(false)
    expect(subscribed({}, { state: 'in', user: u(late) }, true)).toBe(true); expect(subscribed({ sub: late, owner: 'x' }, { state: 'in', user: u(old) }, true)).toBe(false)
    for (const state of ['offline', 'wait'] as const) { expect(subscribed({ sub: late, owner: 'x' }, { state, user: null }, true)).toBe(true); expect(subscribed({ sub: old, owner: 'x' }, { state, user: null }, true)).toBe(false); expect(subscribed({ sub: late }, { state, user: null }, true)).toBe(false) }
    expect(subscribed({ sub: late, owner: 'x' }, { state: 'guest', user: null }, true)).toBe(false)
  })
})
describe('أقفال المحتوى', () => {
  it('كل فكرة لها قفل فريد وعنوان لا يكشف شرحها', () => {
    const all = N.flatMap(ideasOf), ks = [...all.map((x) => x.k), ...EXERCISES.map((e) => `ex-${e.id}`), ...N.flatMap((n) => PART[n].apps.filter((b) => b.t === 'app').map((b) => appKey(n, b)))]
    expect(new Set(ks).size).toBe(ks.length); ks.forEach((k) => expect(tidy({ free: { d: D, k: [k], t: '' } }).free?.k, k).toEqual([k]))
    all.forEach((x) => { expect(x.t.trim(), x.k).toBeTruthy(); expect((x.t.match(/\$/g)?.length ?? 0) % 2, x.t).toBe(0); const p = x.bs[0]; if (p.t === 'p') expect(x.t.length, x.t).toBeLessThan(p.s.length) })
    N.forEach((n) => expect(ideasOf(n).length, `الوحدة ${n}`).toBeGreaterThan(8))
  })
  it('كل كتل الأفكار إما عنوان وإما وراء قفل', () => {
    for (const n of N) { const bs = PART[n].ideas, seen = new Set<Block>(), rows = ideaRows(n, bs); rows.forEach((r) => { if ('h' in r) { expect(r.h.t, `الوحدة ${n}`).toBe('h'); seen.add(r.h) } else if ('k' in r) r.bs.forEach((b) => seen.add(b)) }); const lists = rows.flatMap((r) => ('list' in r ? r.list : [])).length; expect(bs.filter((b) => !seen.has(b)).reduce((a, b) => a + (b.t === 'ol' ? b.items.length : 1000), 0)).toBe(lists) }
  })
  it('من القفل إلى صفحته', () => { expect(placeOf('ex-abc-1')).toBe('ex-abc-1'); expect(placeOf('idea-3-2-1')).toBe('unit-3/ideas'); expect(placeOf('app-4-0')).toBe('unit-4/apps') })
})
