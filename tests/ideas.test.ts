import { describe, expect, it } from 'vitest'
import { EXERCISES, PART, strings } from '../src/lib/content'
import { ideasIn, taughtOf, teachHref } from '../src/lib/ideas'
import { PAPERS, placeIn } from '../src/lib/papers'

const units = [1, 2, 3, 4, 5, 6, 7], rows = units.flatMap((u) => taughtOf(u).ideas.map((x, i) => ({ u, no: i + 1, x })))
const bac = rows.filter((r) => r.x.refs), unitOf = new Map(EXERCISES.map((e) => [e.id, e.unit]))
describe('أفكار تتكرر في البكالوريا', () => {
  it('خمس أفكار على الأقل في كل وحدة، بعد الأفكار الأساسية', () => {
    for (const u of units) { const xs = taughtOf(u).ideas, first = xs.findIndex((x) => x.refs); expect([u, xs.length - first >= 5, xs.slice(first).every((x) => x.refs)]).toEqual([u, true, true]) }
    expect(bac.length).toBe(39)
  })
  it('كل مرجع تمرين رسمي من نفس الوحدة، دون تكرار، والأحدث أولا', () => {
    for (const { u, no, x } of bac) {
      expect([u, no, x.refs!.filter((id) => unitOf.get(id) !== u || !placeIn(id))]).toEqual([u, no, []])
      expect([u, no, new Set(x.refs).size]).toEqual([u, no, x.refs!.length]); expect([u, no, x.refs!.length > 2]).toEqual([u, no, true])
      const y = x.refs!.map((id) => placeIn(id)!.p.y); expect([u, no, y]).toEqual([u, no, [...y].sort((a, b) => b - a)])
    }
  })
  it('أغلب المواضيع الرسمية فيها فكرة متكررة واحدة على الأقل', () => {
    const with1 = PAPERS.flatMap((p) => p.subj).filter((s) => s.flatMap((e) => e.at).some((id) => ideasIn(id, unitOf.get(id)!).length)).length
    expect(with1 / PAPERS.flatMap((p) => p.subj).length).toBeGreaterThan(0.9)
  })
  it('الترقيم يواصل القائمة الأولى، والمراجع لا تظهر في النص ولا في البحث', () => {
    for (const u of units) {
      const ols = PART[u].ideas.flatMap((b) => (b.t === 'ol' ? [b] : [])), k = ols.findIndex((b) => b.refs)
      expect([u, k, ols[k].from]).toEqual([u, 1, ols[0].items.length + 1]); expect(ols[k].refs!.length).toBe(ols[k].items.length)
      const text = strings(PART[u].ideas).map((x) => x.s).join('\n'); expect(ols[k].refs!.flat().map((id) => id.slice(3)).concat('@@').filter((x) => text.includes(x))).toEqual([]); expect(ols[0].from).toBeUndefined()
    }
  })
  it('كل فكرة لها رابط شرح، وتمرينها يعود إليها', () => { for (const { u, no, x } of bac) { expect(teachHref(x.k)).toBe(`teach/idea/${u}/${no}`); expect(ideasIn(x.refs![0], u)).toContain(x) } })
})
