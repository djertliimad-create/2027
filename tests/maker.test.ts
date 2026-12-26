import { beforeEach, describe, expect, it } from 'vitest'
import { UNITS } from '../src/content/units'
import { EXERCISES, rawEx } from '../src/lib/content'
import { KINDS, LAB, OFFICIAL, TIMES, chem, compose, draw, grade, length, levelOf, partial, planOf, pool, scale, share, solve, spec, swap, work, type Kind, type Want } from '../src/lib/maker'
import { copyOf, find, keep, loose, toEx } from '../src/lib/mine'
import { audit, fix, gradeAll, newPaper, sum, titleOf, yearOf } from '../src/lib/paper'
import { set } from '../src/lib/store'

const rnd = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const by = (ids: string[]) => ids.map((id) => EXERCISES.find((e) => e.id === id)!)
beforeEach(() => set({ mine: undefined }))
describe('مولد الفروض', () => {
  it('الورقة تناسب المدة والوحدات', () => {
    for (const stream of ['SE', 'TM'] as const) for (const [min, units] of [[60, [1]], [60, [3, 4]], [90, [2]], [120, [2, 3]], [120, [1, 5, 6]]] as const) for (let k = 1; k < 6; k++) {
      const w: Want = { stream, units: [...units], min, level: 0 }, es = by(draw(w, [], [], rnd(k * 97))), t = es.reduce((a, e) => a + solve(e, stream), 0)
      expect(es.length).toBeGreaterThan(0); expect(new Set(es).size).toBe(es.length); expect(es.every((e) => (units as readonly number[]).includes(e.unit) && e.streams.includes(stream))).toBe(true)
      expect([stream, min, units, Math.abs(t - work(w)) / work(w) < 0.2]).toEqual([stream, min, units, true]); expect(new Set(es.map((e) => e.unit)).size).toBe(Math.min(units.length, es.length))
    }
  })
  it('المثبت يبقى، والبديل من الوحدة نفسها، والتجريبي يبدل بتجريبي', () => {
    const w: Want = { stream: 'SE', units: [1, 3], min: 120, level: 0 }, a = pool(w)[0].id, ids = draw(w, [a], [], rnd(5)); expect(ids).toContain(a); expect(ids.length).toBeGreaterThan(1)
    const b = swap(w, ids, ids[1], [], rnd(9)); expect(ids).not.toContain(b); expect(by([b])[0].unit).toBe(by([ids[1]])[0].unit)
    for (let k = 1; k < 12; k++) expect(LAB.has(swap(w, ['elec-rc'], 'elec-rc', [], rnd(k)))).toBe(true)
    expect(draw({ ...w, units: [] })).toEqual([]); expect(length({ ...w, min: 0 })).toBe(210)
  })
  it('السلم 20 نقطة بالضبط، ولكل سؤال ربع نقطة على الأقل', () => {
    expect(share([1, 1, 2], 8)).toEqual([2, 2, 4]); expect(share([5, 1], 4)).toEqual([3, 1])
    const r = rnd(11); for (let k = 0; k < 200; k++) { const es = Array.from({ length: 1 + (k % 4) }, () => EXERCISES[Math.floor(r() * EXERCISES.length)]), s = scale(es); expect(s.reduce((a, x) => a + x.pts, 0)).toBe(20); s.forEach((x, i) => { expect([es[i].id, x.steps.reduce((a, b) => a + b, 0)]).toEqual([es[i].id, x.pts]); expect(Math.min(...x.steps)).toBeGreaterThanOrEqual(0.25) }) }
  })
})
describe('هيكلة البكالوريا', () => {
  it('قائمة التمارين التجريبية صحيحة وتغطي كل وحدة', () => { for (const id of LAB) expect([id, !!find(id)]).toEqual([id, true]); expect(new Set([...LAB].map((id) => find(id)!.unit)).size).toBe(7) })
  it('موضوعان على هيكلة الدليل: النقاط، التجريبي في الأخير، وثلث كيمياء', () => {
    expect([OFFICIAL.SE.slice(0, -1).reduce((a, b) => a + b), OFFICIAL.TM.slice(0, -1).reduce((a, b) => a + b)]).toEqual([13, 14])
    for (const stream of ['SE', 'M', 'TM'] as const) for (let k = 1; k < 5; k++) {
      const w: Want = { stream, units: stream === 'SE' ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7], min: 0, level: 0, kind: 'bac' }, two = compose(w, [], rnd(k * 31)), plan = planOf(w)!
      expect(two.length).toBe(2); expect(new Set(two.flat()).size).toBe(plan.length * 2)
      const p = newPaper(stream, { w, subj: two.map((x) => x.map((id) => ({ id }))) }), all = gradeAll(p)
      all.forEach((gs, i) => {
        expect(gs.map((g) => g.pts)).toEqual(plan); expect(sum(gs)).toBe(20); expect(LAB.has(gs.at(-1)!.e.id)).toBe(true)
        const c = gs.filter((g) => chem(g.e)); expect(c.length).toBe(1); expect(c[0]).toBe(chem(gs.at(-1)!.e) ? gs.at(-1) : gs.at(-2))
        const bad = audit(p, i, all).filter((n) => !n.ok).map((n) => n.t); expect([stream, k, bad.filter((t) => /المجموع|الهيكلة|تجريبي|ثلث|تكرار|الطول/.test(t))]).toEqual([stream, k, []])
      })
      expect(chem(all[0].at(-1)!.e)).not.toBe(chem(all[1].at(-1)!.e))
    }
  })
  it('كل نوع يؤلف ورقة سليمة حتى من وحدة واحدة', () => {
    for (const [kind] of KINDS) for (const min of TIMES[kind as Kind]) for (const units of [[1], [2], [4, 5], [1, 2, 3]]) { const w: Want = { stream: 'SE', units, min, level: 0, kind: kind as Kind }, xs = compose(w, [], rnd(7)), gs = grade(xs[0].map((id) => ({ id })), planOf(w)); expect([kind, min, units, sum(gs)]).toEqual([kind, min, units, 20]); if (planOf(w)) expect([units, gs.length]).toEqual([units, planOf(w)!.length]) }
  })
})
describe('تعديل الأستاذ', () => {
  it('ما كتبه لا يتغير، والباقي يكمل إلى 20', () => {
    const ids = ['kin-iodine', 'mech-fall', 'elec-rc'], a = grade(ids.map((id) => ({ id })), [6, 7, 7]); expect(a.map((g) => g.pts)).toEqual([6, 7, 7])
    const q = a[0].steps.map((v) => v * 4); q[0] += 2; const b = grade([{ id: ids[0], q }, { id: ids[1] }, { id: ids[2] }], [6, 7, 7]); expect(b[0].pts).toBe(6.5); expect(sum(b)).toBe(20)
    const c = grade([{ id: ids[0], off: [0, 1] }, { id: ids[1] }]); expect(c[0].on[0]).toBe(2); expect(c[0].steps.length).toBe(c[0].e.steps.length - 2); expect(sum(c)).toBe(20)
    expect(sum(grade([{ id: ids[0], q: q.map(() => 1) }]))).toBe(q.length / 4)
  })
  it('مستوى السؤال من فعله', () => {
    const t: [string, number][] = [['عرّف زمن نصف التفاعل.', 1], ['اكتب معادلة التفاعل الحادث.', 1], ['ما هو نوع النظام؟', 1], ['احسب قيمة $k$.', 2], ['عيّن من البيان ثابت الزمن.', 2], ['ما قيمة السرعة عندئذ؟', 2], ['بيّن أن $v=\\lambda x$.', 3], ['احسب السرعة، ثم استنتج التسارع.', 3], ['لماذا نبرد العينة؟', 3], ['ناقش النتيجة.', 3], ['عرّف زمن نصف التفاعل وبيّن أن $x=1$.', 3], ['احسب المسافة بين النقطتين.', 2]]
    for (const [q, n] of t) expect([q, levelOf(q)]).toEqual([q, n])
    const all = EXERCISES.flatMap((e) => e.steps.map((x) => levelOf(x.q))), f = [1, 2, 3].map((n) => all.filter((x) => x === n).length / all.length); expect(Math.min(...f)).toBeGreaterThan(0.08)
  })
  it('نقاط عناصر الإجابة تساوي نقاط السؤال', () => { for (const e of EXERCISES) for (const x of e.steps) for (const n of [1, 3, 6]) expect(partial(x.a, n).reduce((a, b) => a + b, 0)).toBe(n) })
  it('جدول المواصفات يجمع نفس النقاط', () => { const gs = grade([{ id: 'kin-iodine' }, { id: 'elec-rc', lv: { 0: 3 } }]), t = spec(gs, 'SE'); expect(t.pts).toBe(20); expect(t.sum.reduce((a, b) => a + b, 0)).toBeCloseTo(20); expect(t.chem).toBe(gs[0].pts) })
})
describe('تمارين الأستاذ', () => {
  it('النسخة لا تحمل الأجوبة إلا إذا كان الحل مفتوحا', () => {
    for (const e of EXERCISES) { const r = rawEx(e.id)!; expect([e.id, r.qs.length]).toEqual([e.id, e.steps.length]); const a = toEx(copyOf(e.id, true)), b = copyOf(e.id, false); expect(a.intro).toEqual(e.intro); expect(a.steps.map((x) => [x.q, x.a])).toEqual(e.steps.map((x) => [x.q, x.a])); expect(b.qs.every((x) => x.a === '')).toBe(true) }
    expect(copyOf('kin-iodine', true, [0]).qs.length).toBe(find('kin-iodine')!.steps.length - 1)
  })
  it('نص غير مكتمل لا يعطل الصفحة', () => { for (const s of ['$$ v=1', ':::law بلا نهاية', ': a', '| a | b |', '$x', '']) expect(Array.isArray(loose(s))).toBe(true); expect(loose('$$ v=1')).toEqual([{ t: 'math', s: 'v=1' }]) })
  it('تمرين محفوظ يدخل في الورقة والمراجعة', () => {
    const m = { ...copyOf('elec-rc', false), title: 'تجربتي' }; keep(m); expect(find(m.id)!.title).toBe('تجربتي')
    const p = newPaper('SE', { w: { stream: 'SE', units: [3], min: 60, level: 0, kind: 'quiz' }, subj: [[{ id: m.id }]] }), n = audit(p, 0); expect(sum(gradeAll(p)[0])).toBe(20); expect(n.find((x) => x.t === 'أجوبة تمارينك')!.ok).toBe(false)
    keep({ ...m, title: 'جديد' }); expect(find(m.id)!.title).toBe('جديد')
  })
  it('الورقة المؤلفة آليا تمر من المراجعة حين تُختار كل الوحدات', () => {
    for (const stream of ['SE', 'M', 'TM'] as const) for (const [kind, min] of [['quiz', 60], ['exam', 180], ['bac', 0]] as const) {
      const w: Want = { stream, units: UNITS.filter((u) => u.streams.includes(stream)).map((u) => u.n), min, level: 0, kind }; let n = 0, notes = 0
      for (let k = 1; k < 7; k++) { const p = newPaper(stream, { w, subj: compose(w, [], rnd(k * 131)).map((x) => x.map((id) => ({ id }))) }); p.subj.forEach((_, i) => { n++; notes += audit(p, i).filter((x) => !x.ok).length }) }
      expect([stream, kind, notes <= n * 0.15]).toEqual([stream, kind, true])
    }
  })
  it('ورقة محفوظة من نسخة قديمة تُفتح', () => {
    const p = fix({ w: { stream: 'TM', units: [3], min: 180, level: 1 }, ids: ['elec-rc', 'elec-rl'], title: '', school: 'ثانوية', cls: '', date: '' }, 'SE'); expect([p.w.kind, p.w.stream, p.subj, p.school]).toEqual(['exam', 'TM', [[{ id: 'elec-rc' }, { id: 'elec-rl' }]], 'ثانوية'])
    expect(fix(null, 'SE').subj).toEqual([]); expect(titleOf(newPaper('SE', { term: 2 }))).toBe('الفرض المحروس للفصل الثاني'); expect(yearOf(new Date(2026, 11, 26))).toBe('2026/2027'); expect(yearOf(new Date(2027, 4, 2))).toBe('2026/2027')
  })
})
