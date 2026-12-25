import { describe, expect, it } from 'vitest'
import { refTitle } from '../src/lib/file'
import { recheck } from '../src/lib/evaltex'
import { build, content, edits, flat, passages, search, stem } from '../src/lib/search'

const refs = (q: string, n = 3, o = {}) => search(q, { stream: 'SE', n, ...o }).hits.map((h) => h.d.ref)
describe('البحث', () => {
  it('كل نتيجة تفتح مكانا موجودا في التطبيق', () => {
    const ds = content().docs; expect(ds.length).toBeGreaterThan(900); expect(new Set(ds.map((d) => d.ref)).size).toBe(ds.length); expect(ds.filter((d) => !refTitle(d.ref)).map((d) => d.ref)).toEqual([]); expect(ds.filter((d) => !d.title.trim())).toEqual([])
  })
  it('السؤال بالعربية والفرنسية والرمز والدارجة يصل إلى الفقرة نفسها', () => {
    const want: [string, string][] = [
      ['زمن نصف العمر', 'formulas/f-2-1'], ['demi-vie', 'formulas/f-2-1'], ['كيفاش نحسب زمن نصف العمر', 'formulas/f-2-1'], ['half-life', 'glossary/t-84'], ['زمن نصف التفاعل', 'formulas/f-1-1'], ['t1/2', 'formulas/f-1-1'], ['temps de demi-réaction', 'formulas/f-1-1'],
      ['ثابت الزمن', 'lesson-rc/h-3'], ['τ', 'lesson-rc/h-3'], ['tau', 'lesson-rc/h-3'], ['constante de temps', 'lesson-rc/h-3'], ['قانون كبلر الثالث', 'formulas/f-5-3'], ['kepler', 'formulas/f-5-3'], ['برهان عبارة السرعة الحدية', 'lesson-fall/h-13'], ['vitesse limite', 'lesson-fall/h-13'],
      ['condensateur', 'glossary/t-44'], ['bobine', 'glossary/t-46'], ['dosage', 'glossary/t-68'], ['pKa', 'lesson-ka/h-0'], ['عمود دانيال', 'lab-pile'], ['طاقة الربط', 'lesson-binding/h-11'], ['معادلة تفاضلية RC', 'formulas/f-rc-ode'], ['oxydoréduction', 'lesson-redox'], ['القمر الجيومستقر', 'lesson-satellite/h-50'], ['CH3COOH', 'lesson-ph/h-25'],
    ]
    expect(want.filter(([q, r]) => !refs(q).includes(r)).map(([q]) => [q, refs(q)])).toEqual([])
  })
  it('يصحح الأخطاء الكتابية', () => {
    const same: [string, string][] = [['سرعه حديه', 'lesson-fall/h-13'], ['كثفة', 'glossary/t-44'], ['condansateur', 'glossary/t-44'], ['condensatuer', 'glossary/t-44'], ['الوشبعة', 'lesson-coil'], ['المعايره', 'glossary/t-68'], ['نشاط اشعاعي', 'lesson-nucleus/h-9']]
    expect(same.filter(([q, r]) => !refs(q).includes(r)).map(([q]) => [q, refs(q)])).toEqual([]); expect(edits('وشبع', 'وشيع', 1)).toBe(1); expect(edits('abc', 'xyz', 1)).toBe(2)
  })
  it('الصيغة المكتوبة باليد تجد القانون', () => {
    const eq: [string, string][] = [['E=mc2', 'formulas/f-einstein'], ['E = m c²', 'formulas/f-einstein'], ['τ=RC', 'formulas/f-rc-tau'], ['q=CU', 'formulas/f-3-0'], ['T=2π√(m/k)', 'formulas/f-7-0'], ['t1/2=ln2/λ', 'formulas/f-2-1'], ['pH = -log[H3O+]', 'formulas/f-4-0']]
    expect(eq.filter(([q, r]) => !refs(q).includes(r)).map(([q]) => [q, flat(q), refs(q)])).toEqual([])
  })
  it('يفهم نوع المطلوب والوحدة، ويصفي', () => {
    expect(search('تمرين عن القذيفة', { stream: 'SE', n: 5 }).hits.every((h) => h.d.kind === 'ex')).toBe(true); expect(search('ملخص الوحدة 3', { stream: 'SE', n: 4 }).hits.every((h) => h.d.unit === 3)).toBe(true)
    expect(search('السرعة', { stream: 'SE', kind: 'formula' }).hits.every((h) => h.d.kind === 'formula')).toBe(true); expect(search('السرعة', { stream: 'SE', unit: 2 }).hits.every((h) => h.d.unit === 2)).toBe(true)
    expect(search('مكث', { stream: 'SE', typing: true, n: 3 }).hits[0].d.title).toContain('مكثف'); expect(search('', {}).hits).toEqual([]); expect(search('zzqxw kjhg', {}).hits).toEqual([]); expect(search('((( \\ $ [', {}).hits).toEqual([])
  })
  it('الجذع والمقتطف', () => {
    for (const [a, b] of [['المكثفات', 'مكثفة'], ['وبالمعادلات', 'معادلة'], ['أعمدة', 'العمود'], ['الأنوية', 'نواة']]) expect([a, stem(b.replace(/ة/g, 'ه'))]).toEqual([a, stem(a.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه'))])
    const h = search('السرعة الحدية', { stream: 'SE', n: 1 }).hits[0]; expect(h.line).toContain('**السرعة**'); for (const x of search('ثابت الزمن', { stream: 'SE', n: 30 }).hits) expect((x.line.match(/\$/g) ?? []).length % 2, x.d.ref).toBe(0)
    expect(build([]).avg).toBe(0)
  })
  it('سريع بما يكفي للكتابة المباشرة', () => { content(); const t = performance.now(); for (const q of ['زمن', 'ثابت الزمن', 'condansateur', 'E=mc2', 'قانون نيوتن الثاني']) search(q, { stream: 'SE', typing: true }); expect((performance.now() - t) / 5).toBeLessThan(120) })
})
describe('ما يقرؤه الأستاذ الذكي', () => {
  it('الفقرات الأقرب، ضمن الحجم، ولا شيء لكلمة موافقة', () => {
    const p = passages('ما هو ثابت الزمن في دارة RC؟', 'SE'); expect(p.map((x) => x.ref)).toContain('lesson-rc/h-3'); expect(p.length).toBeLessThanOrEqual(6); expect(p.reduce((a, x) => a + x.text.length, 0)).toBeLessThanOrEqual(7000); expect(p.every((x) => refTitle(x.ref))).toBe(true)
    for (const q of ['نعم', 'لا', 'أكمل', 'لم أفهم', 'ok', '؟']) expect([q, passages(q, 'SE').length > 1]).toEqual([q, false])
    expect(passages('ثابت الزمن', 'SE', { skip: 'lesson-rc' }).some((x) => x.ref.startsWith('lesson-rc/'))).toBe(false)
  })
  it('الحل النموذجي للأستاذ فقط', () => { const has = (sol: boolean) => passages('تمرين عمر صخرة من كتلة الرصاص', 'SE', { sol }).some((x) => x.text.includes('الحل النموذجي')); expect([has(true), has(false)]).toEqual([true, false]) })
  it('يعيد حساب ما يكتبه النموذج', () => {
    const v = (s: string) => { const r = recheck(s); return [r.n, r.bad.length] }
    expect(v('$\\tau=2\\times10^{3}\\times5\\times10^{-6}=1{,}0\\times 10^{-2}\\ \\mathrm{s}$')).toEqual([1, 0]); expect(v('$\\tau=2\\times10^3\\times5\\times10^{-6}=1,0\\times10^{-3}\\,\\mathrm{s}$')).toEqual([1, 1])
    expect(v('$$u_C=6(1-e^{-1})=3,79\\,\\mathrm V$$')).toEqual([1, 0]); expect(v('$C=5,0\\times10^{-3}\\,\\mathrm{F}=5{,}0\\,\\mathrm{mF}$')[1]).toBe(0); expect(v('$T=3,18\\times10^7\\,\\mathrm{s}\\approx 368\\ \\text{jours}$')).toEqual([1, 0]); expect(v('$\\Delta t=9650\\,\\mathrm s=2\\,\\mathrm h\\ 41\\,\\mathrm{min}$')).toEqual([0, 0]); expect(v('$E=0,5\\times2\\times3^2=6\\ \\text{J}$')).toEqual([1, 1]); expect(v('$v=\\sqrt{2\\times9,8\\times5}\\approx9,9\\ \\text{m/s}$')).toEqual([1, 0]); expect(v('$u_C=E(1-e^{-t/\\tau})$ و $\\tau=RC$')[1]).toBe(0); expect(v('بلا أعداد')).toEqual([0, 0])
  })
})
