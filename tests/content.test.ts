import { describe, expect, it } from 'vitest'
import { EXERCISES, FORMULAS, INDEX, LESSONS, PART, PARTS, TERMS, core, figIds, strings, type Block } from '../src/lib/content'
import { FIGS } from '../src/figures'
import { pieces, tex } from '../src/lib/tex'
import { SIMS } from '../src/sims/defs'
import { UNITS } from '../src/content/units'

const bad: string[] = []
const inline = (s: string, where: string) => {
  if ((s.match(/\$/g)?.length ?? 0) % 2) bad.push(`${where}: $ فردي → ${s}`)
  for (const m of s.matchAll(/\$([^$]+)\$/g)) check(m[1], where)
}
/** نفس الصيغة تتكرر آلاف المرات: تُعرض مرة واحدة */
const seen = new Set<string>()
const check = (t: string, where: string, d = false) => { if (seen.has(d + t)) return; seen.add(d + t); try { tex(t, d, true) } catch (e) { bad.push(`${where}: ${t} → ${(e as Error).message}`) } }
/** كل الكتل بما فيها المتداخلة */
const flat = (bs: Block[]): Block[] => bs.flatMap((b) => [b, ...(b.t === 'demo' ? flat(b.blocks) : b.t === 'app' ? flat([...b.blocks, ...b.sol]) : b.t === 'laws' ? b.laws.flatMap((l) => flat(l.blocks)) : [])])
const walk = (bs: Block[], where: string) => {
  strings(bs).forEach((x) => (x.math ? pieces(x.s).forEach((t) => check(t, where, true)) : inline(x.s, where)))
  flat(bs).forEach((b) => b.t === 'table' && [b.head, ...b.rows].forEach((r) => { if (r.length !== b.head.length) bad.push(`${where}: جدول غير منتظم → ${r.join(' | ')}`) }))
}
const parts = Object.entries(PART).flatMap(([n, p]) => Object.entries(p).map(([k, bs]) => ({ n: +n, k, bs })))

describe('المحتوى', () => {
  it('كل الصيغ الرياضية تُعرض دون خطأ', () => {
    LESSONS.forEach((l) => { walk(l.blocks, l.id); l.quiz.forEach((q) => [q.q, q.right, q.why, ...q.wrong].forEach((s) => inline(s, l.id + '/quiz'))) })
    EXERCISES.forEach((e) => { walk(e.intro, e.id); e.steps.forEach((s) => { inline(s.q, e.id); walk(s.a, e.id) }) })
    FORMULAS.forEach((f) => { check(f.tex, f.id, true); inline(f.note, f.id) })
    parts.forEach((p) => walk(p.bs, `p${p.n}/${p.k}`))
    expect(bad).toEqual([])
  }, 30_000)
  it('عنوان التمرين ومصدره نص عادي دون صيغ', () => { expect(EXERCISES.filter((e) => /[$*]/.test(e.title + e.source)).map((e) => e.id)).toEqual([]) })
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
  it('كل وحدة لها الأقسام الستة مملوءة', () => {
    expect(PARTS.map((p) => p[1])).toEqual(['الدرس', 'ملخص الدرس', 'البيانات', 'أهم الأفكار', 'التطبيقات', 'المحاكاة', 'فيديوهات و PDF'])
    UNITS.forEach((u) => {
      const p = PART[u.n], apps = p.apps.filter((b) => b.t === 'app')
      for (const k of ['summary', 'data', 'ideas', 'apps'] as const) expect(p[k].length, `${u.n}/${k}`).toBeGreaterThan(u.extra ? 1 : 7)
      expect(apps.length, `تطبيقات ${u.n}`).toBeGreaterThanOrEqual(u.extra ? 2 : 8)
      apps.forEach((a) => expect(a.sol.length, a.s).toBeGreaterThan(1))
      // ملخص الدرس يغطي كل درس من الوحدة بعنوان أو أكثر، والبيانات كلها رسوم وجداول
      expect(p.data.filter((b) => b.t === 'figs' || b.t === 'table').length).toBeGreaterThan(2)
      expect(SIMS.some((d) => d.unit === u.n)).toBe(true)
    })
  })
  it('كل رسم مستعمل موجود، وكل رسم موجود مستعمل، ولكل رسم في درس شرح', () => {
    const inLessons = LESSONS.flatMap((l) => figIds(l.blocks)), all = [...inLessons, ...parts.flatMap((p) => figIds(p.bs)), ...EXERCISES.flatMap((e) => figIds([...e.intro, ...e.steps.flatMap((s) => s.a)]))]
    expect(all.filter((id) => !FIGS[id])).toEqual([])
    expect(Object.keys(FIGS).filter((id) => !all.includes(id))).toEqual([])
    for (const bs of [...LESSONS.map((l) => l.blocks), ...parts.map((p) => p.bs), ...EXERCISES.flatMap((e) => [e.intro, ...e.steps.map((s) => s.a)])]) flat(bs).forEach((b) => b.t === 'figs' && b.figs.forEach((f) => expect(f.cap, f.id).not.toBe('')))
  })
  it('فهرس الملخص يغطي الصفحات 1–59 ويمر على كل درس أساسي', () => {
    expect(INDEX.map((p) => p.n)).toEqual(Array.from({ length: 59 }, (_, i) => i + 1))
    INDEX.forEach((p) => expect(p.at.length, `ص ${p.n}`).toBeGreaterThan(0))
    const seen = new Set(INDEX.flatMap((p) => p.at.map((a) => a.lesson)))
    expect(core(LESSONS).filter((l) => !seen.has(l.id)).map((l) => l.id)).toEqual([])
  })
  it('تقسيم الصيغ لا يفتح قوسا ولا يحذف حدا', () => {
    expect(pieces('a=b\\Rightarrow c=d')).toEqual(['a=b', '\\Rightarrow c=d'])
    expect(pieces('a\\quad b\\qquad c')).toEqual(['a', 'b', 'c'])
    expect(pieces('\\left(a\\quad b\\right)\\frac{x\\Rightarrow y}2')).toHaveLength(1)
    const bare = (s: string) => s.replace(/\\q?quad|\s/g, '')
    for (const l of LESSONS) for (const x of strings(l.blocks)) if (x.math) expect(bare(pieces(x.s).join(''))).toBe(bare(x.s))
  })
})
