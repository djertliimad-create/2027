import { describe, expect, it } from 'vitest'
import { EXERCISES, FORMULAS, LESSONS, TERMS, type Block } from '../src/lib/content'
import { tex } from '../src/lib/tex'
import { SIMS } from '../src/sims/defs'
import { UNITS } from '../src/content/units'

const bad: string[] = []
const inline = (s: string, where: string) => {
  if ((s.match(/\$/g)?.length ?? 0) % 2) bad.push(`${where}: $ فردي → ${s}`)
  for (const m of s.matchAll(/\$([^$]+)\$/g)) check(m[1], where)
}
const check = (t: string, where: string, d = false) => { try { tex(t, d, true) } catch (e) { bad.push(`${where}: ${t} → ${(e as Error).message}`) } }
const walk = (bs: Block[], where: string) => bs.forEach((b) => {
  if (b.t === 'math') check(b.s, where, true)
  else if ('items' in b) b.items.forEach((x) => inline(x, where))
  else if ('head' in b) { [b.head, ...b.rows].forEach((r) => { if (r.length !== b.head.length) bad.push(`${where}: جدول غير منتظم`); r.forEach((c) => inline(c, where)) }) }
  else { inline(b.s, where); if (b.t === 'demo') walk(b.blocks, where) }
})

describe('المحتوى', () => {
  it('كل الصيغ الرياضية تُعرض دون خطأ', () => {
    LESSONS.forEach((l) => { walk(l.blocks, l.id); l.quiz.forEach((q) => [q.q, q.right, q.why, ...q.wrong].forEach((s) => inline(s, l.id + '/quiz'))) })
    EXERCISES.forEach((e) => { walk(e.intro, e.id); e.steps.forEach((s) => { inline(s.q, e.id); walk(s.a, e.id) }) })
    FORMULAS.forEach((f) => { check(f.tex, f.id, true); inline(f.note, f.id) })
    expect(bad).toEqual([])
  })
  it('المعرفات فريدة وصالحة للروابط', () => {
    for (const ids of [LESSONS, EXERCISES, FORMULAS].map((x) => x.map((y) => y.id))) {
      expect(new Set(ids).size).toBe(ids.length); ids.forEach((i) => expect(i).toMatch(/^[a-z0-9-]+$/))
    }
  })
  it('كل سؤال له جواب صحيح وخياران خاطئان على الأقل وشرح', () => LESSONS.forEach((l) => {
    expect(l.quiz.length).toBeGreaterThanOrEqual(3)
    l.quiz.forEach((q) => { expect(q.right && q.why).toBeTruthy(); expect(q.wrong.length).toBeGreaterThanOrEqual(2); expect(new Set([q.right, ...q.wrong]).size).toBe(q.wrong.length + 1) })
  }))
  it('كل مخبر مشار إليه موجود، وكل وحدة لها دروس وتمارين ومخابر', () => {
    const ids = SIMS.map((s) => s.id);
    [...LESSONS, ...EXERCISES].forEach((x) => x.sim && expect(ids).toContain(x.sim))
    UNITS.forEach((u) => { for (const xs of [LESSONS, EXERCISES, SIMS, FORMULAS, TERMS] as { unit: number }[][]) expect(xs.some((x) => x.unit === u.n)).toBe(true) })
  })
  it('تمارين تكفي لموضوع تجريبي لكل شعبة', () => { for (const s of ['SE', 'M', 'TM'] as const) expect(EXERCISES.filter((e) => e.streams.includes(s)).length).toBeGreaterThanOrEqual(10) })
})
