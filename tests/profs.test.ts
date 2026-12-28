import { describe, expect, it } from 'vitest'
import { DO, PROFS, READ, SORTS, count, crowd, lenOf, listsFor, rank, unitsOf, type Sort } from '../src/lib/profs'
import { VIDEOS } from '../src/lib/videos'

describe('الأساتذة وقنواتهم', () => {
  it('كل سطر مكتوب كما يجب', () => {
    expect(READ).toMatch(/^\d{4}-\d\d-\d\d$/); expect(PROFS.length).toBeGreaterThan(35)
    for (const p of PROFS) {
      expect(p.ch, p.id).toMatch(/^UC[\w-]{22}$/); expect(p.note.length, p.id).toBeGreaterThan(30); expect(p.note).not.toMatch(/—|\*\*/)
      expect(p.fans > 1 && p.vids > 0 && p.len > 0 && p.len < 120, p.id).toBe(true); expect(p.last, p.id).toMatch(/^20\d\d-(0\d|1[0-2])$/); expect(p.last <= READ.slice(0, 7), p.id).toBe(true); expect(p.since, p.id).toMatch(/^(20\d\d)?$/)
      expect(p.lists.length, p.id).toBeGreaterThan(0)
      for (const l of p.lists) { expect(l.id, p.id).toMatch(/^(PL[\w-]{10,40}|[\w-]{11})$/); expect(l.k in DO, l.id).toBe(true); expect(l.n > 0 && Number.isInteger(l.n), l.id).toBe(true); expect(l.t.length, l.id).toBeGreaterThan(2); for (const u of l.units) expect(u >= 1 && u <= 7, l.id).toBe(true) }
      // روابط صفحات فقط، لا بريد ولا رقم هاتف
      for (const l of p.links) { expect(['ig', 'fb', 'tg', 'web']).toContain(l.k); expect(l.at, p.id).toMatch(/^[\w.?=/-]+$/); expect(l.at).not.toMatch(/^0[567]\d{8}$/) }
    }
  })
  it('لا أستاذ ولا قائمة مكررة', () => { for (const xs of [PROFS.map((p) => p.id), PROFS.map((p) => p.ch), PROFS.flatMap((p) => p.lists.map((l) => l.id))]) expect(new Set(xs).size).toBe(xs.length) })
  it('أسماء الفيديوهات المرتبة في التطبيق موجودة فعلا', () => { for (const p of PROFS) if (p.by) expect(VIDEOS.some((v) => v.by === p.by), p.by).toBe(true) })
  it('لكل وحدة أساتذة كافون للاختيار', () => { for (let u = 1; u <= 7; u++) expect(rank({ u }, 'many').length, `الوحدة ${u}`).toBeGreaterThanOrEqual(u < 6 ? 12 : 4) })
  it('الترتيب تنازلي في كل معيار، والشروط تُحترم', () => {
    const v: Record<Sort, (x: ReturnType<typeof rank>[number]) => number> = { fans: (x) => x.p.fans, many: (x) => count(x.ls), cover: (x) => unitsOf(x.p).length, now: (x) => count(x.p.lists.filter((l) => l.now)) }
    for (const by of Object.keys(SORTS) as Sort[]) { const xs = rank({ u: 2 }, by).map(v[by]); expect(xs).toEqual([...xs].sort((a, b) => b - a)) }
    for (const { p, ls } of rank({ u: 3, k: 'd', len: 's', now: true }, 'fans')) { expect(lenOf(p)).toBe('s'); expect(ls.every((l) => l.now && l.units.includes(3) && 'dm'.includes(l.k))).toBe(true) }
    expect(listsFor(PROFS[0], {}).length).toBe(PROFS[0].lists.length)
  })
  it('الأعداد تُقرأ بالعربية', () => { expect(crowd(1450)).toBe('1,45 مليون'); expect(crowd(98.2)).toBe('98 ألف') })
})
