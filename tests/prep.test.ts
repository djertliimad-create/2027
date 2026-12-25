import { describe, expect, it } from 'vitest'
import { EXERCISES, LESSONS } from '../src/lib/content'
import { DUR, REFS, board, fit, plan, related, sections, steps } from '../src/lib/prep'
import { tex } from '../src/lib/tex'

describe('تحضير الدروس', () => {
  it('لكل درس أهداف ومكتسبات وسؤال انطلاق مع إجابته، والصيغ سليمة', () => {
    expect(Object.keys(REFS).sort()).toEqual(LESSONS.map((l) => l.id).sort())
    for (const [id, r] of Object.entries(REFS)) { expect([id, r.goals.length >= 3, r.prior.length >= 2, r.ask.length > 20, r.ans.length > 20]).toEqual([id, true, true, true, true]); for (const s of [...r.goals, ...r.prior, r.ask, r.ans]) { expect((s.match(/\$/g) ?? []).length % 2).toBe(0); for (const m of s.matchAll(/\$([^$]+)\$/g)) expect([m[1], tex(m[1]).includes('katex-error')]).toEqual([m[1], false]) } }
  })
  it('مجموع المراحل يساوي مدة الحصة بالضبط، ولا قسم أقل من 5 دقائق', () => {
    for (const l of LESSONS) for (const [min] of DUR) for (const ex of [undefined, '']) {
      const p = plan(l, { min, ex }, 'M'); expect([l.id, min, p.phases.reduce((a, x) => a + x.min, 0)]).toEqual([l.id, min, min]); expect(p.tight).toBe(0); expect(p.heads.length).toBeGreaterThan(0)
      for (const x of p.phases) { expect(x.min).toBeGreaterThanOrEqual(5); expect(x.min % 5).toBe(0); expect(x.teacher.length).toBeGreaterThan(0); expect(x.pupil.length).toBeGreaterThan(0); for (const s of [...x.teacher, ...x.pupil]) { expect(s).not.toMatch(/undefined|: $/); expect((s.match(/\$/g) ?? []).length % 2).toBe(0) } }
      expect(p.heads.length + p.left.length).toBe(sections(l).length)
    }
  })
  it('أقسام أكثر من الوقت: تنبيه واضح', () => { const l = LESSONS.find((x) => x.id === 'titration')!; expect(plan(l, { min: 60, heads: sections(l).map((s) => s.i) }, 'SE').tight).toBeGreaterThan(0) })
  it('الحصة الموالية تبدأ حيث توقفت الأولى', () => { const l = LESSONS.find((x) => x.id === 'fall')!, a = fit(l, 60), b = fit(l, 60, a.length); expect(b[0]).toBe(sections(l)[a.length].i); expect(a.some((x) => b.includes(x))).toBe(false) })
  it('التمرين المقترح من نفس الوحدة وقريب من الدرس', () => {
    for (const l of LESSONS) { const r = related(l, 'M'); expect(r.every((e) => e.unit === l.unit)).toBe(true); expect(r.length).toBeGreaterThan(0); expect(steps(r[0], 10, 'M')).toBeGreaterThan(0) }
    const top = (id: string) => related(LESSONS.find((x) => x.id === id)!, 'SE').slice(0, 3).map((e) => e.sim); expect(top('projectile')).toContain('projectile'); expect(top('satellite')).toContain('satellite'); expect(EXERCISES.length).toBeGreaterThan(200)
  })
  it('ما يبقى على السبورة ليس فارغا', () => { for (const l of LESSONS) for (const s of sections(l)) expect([l.id, s.title, board(s).length > 0]).toEqual([l.id, s.title, true]) })
})
