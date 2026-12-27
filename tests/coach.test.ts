import { describe, expect, it } from 'vitest'
import { UNITS, type Stream } from '../src/content/units'
import { parseAnswer } from '../src/lib/answer'
import { TIPS, budget, examReview, isDone, levels, makePlan, mins, mmss, pace, perPoint, phases, plural, review, rhythm, spent, suggest, total } from '../src/lib/coach'
import { EXERCISES, LESSONS, core, forStream } from '../src/lib/content'
import { fileFor } from '../src/lib/brief'
import { plain, refTitle } from '../src/lib/file'
import { SYSTEM, compose } from '../src/lib/prompt'
import { addDays, merge, synced, tidy, type State } from '../src/lib/store'
import { tex } from '../src/lib/tex'

const S = (p: Partial<State> = {}): State => ({ stream: 'SE', examDate: addDays(160), done: {}, quiz: {}, ex: {}, labs: {}, cards: {}, vids: {}, marks: {}, exams: [], ...p })
const ST: Stream[] = ['SE', 'M', 'TM'], T = '2026-12-25'
describe('الوقت', () => {
  it('حصة النقطة: 9 دقائق في 3 سا 30، و12 في 4 سا 30', () => { expect(perPoint('SE')).toBe(9); expect(perPoint('M')).toBe(12); expect(perPoint('TM')).toBe(12); expect(budget(1.5, 'SE')).toBe(14); expect(budget(0.05, 'SE')).toBe(1) })
  it('المراحل متتابعة وتملأ كل المدة', () => { for (const s of ST) for (const p of [[6, 7, 7], [20], [4, 5, 5, 6], [6.67, 6.67, 6.66]]) { const x = phases(p, s); let at = 0; for (const f of x) { expect(f.at).toBe(at); expect(f.min).toBeGreaterThan(0); at += f.min } expect(at).toBe(total(s)); expect(x).toHaveLength(p.length + 2) } })
  it('العدد والمعدود', () => { expect([0, 1, 2, 3, 10, 11, 60, 100, 103].map(mins)).toEqual(['أقل من دقيقة', 'دقيقة واحدة', 'دقيقتان', '3 دقائق', '10 دقائق', '11 دقيقة', '60 دقيقة', '100 دقيقة', '103 دقائق']); expect([1, 2, 5, 30, 100].map((n) => plural(n, 'يوم', 'يومان', 'أيام'))).toEqual(['يوم واحد', 'يومان', '5 أيام', '30 يوما', '100 يوم']); expect([5, 65, 3725].map(mmss)).toEqual(['00:05', '01:05', '1:02:05']) })
  it('تنبيهات الامتحان حسب الساعة والتمرين الجاري', () => {
    const now = 1e12, x = (m: number, p = {}) => ({ ids: ['a', 'b', 'c'], stream: 'SE' as const, start: now - m * 6e4, marks: {}, ...p }), pts = [6, 7, 7]
    expect(pace(x(5), pts, now).text).toMatch(/اقرأ الموضوع كاملا.*10 دقائق/); expect(pace(x(20), pts, now)).toMatchObject({ late: true }); expect(pace(x(40, { on: 0, since: now - 25 * 6e4 }), pts, now)).toMatchObject({ text: expect.stringMatching(/الأول: بقي من حصته 29 دقيقة/), late: false })
    expect(pace(x(90, { on: 0, since: now - 64 * 6e4 }), pts, now)).toMatchObject({ text: expect.stringMatching(/تجاوزت حصته بـ 10 دقائق/), late: true }); expect(pace(x(200, { on: 2, since: now }), pts, now).text).toMatch(/وقت المراجعة/)
    expect(spent(x(90, { on: 1, since: now - 6e4, log: [600, 30, 0] }), now)).toEqual([600, 90, 0]); expect(spent({ ...x(90), end: now, on: 1, since: now - 6e4, log: [1, 2, 3] }, now + 1e9)).toEqual([1, 62, 3])
  })
  it('قراءة النتيجة بعد التمرين والامتحان', () => {
    const e = EXERCISES.find((x) => x.steps.length >= 4)!, b = e.steps.map((q) => budget(q.pts, 'SE') * 60), full = e.steps.map((q) => q.pts)
    expect(review(e, b, full, 'SE')).toEqual([expect.stringMatching(/علامة عالية داخل الوقت/)]); expect(review(e, b.map((t, i) => (i === 1 ? t * 3 : t)), full, 'SE')[0]).toMatch(/السؤال 2 أخذ/); expect(review(e, b.map((t, i) => (i === 0 ? t * 0.2 : t)), full.map((p, i) => (i ? p : 0)), 'SE')[0]).toMatch(/السؤال 1 أجبت عنه بسرعة/); expect(review(e, b, full.map(() => 0), 'SE').join()).toMatch(/أقل من نصف العلامة/); expect(review(e, b, full.map((p) => p * 0.7), 'SE').length).toBeGreaterThan(0)
    const end = 1e12, x = (log: number[], used: number) => ({ ids: ['a', 'b', 'c'], stream: 'SE' as const, start: end - used * 6e4, end, marks: {}, log })
    expect(examReview(x([0, 0, 0], 200), [6, 7, 7])[0]).toMatch(/لم تحدد/); const r = examReview(x([80 * 60, 100 * 60, 0], 208), [6, 7, 7]).join('\n'); expect(r).toMatch(/التمرين الثالث/); expect(r).toMatch(/التمرين الثاني أخذ 37 دقيقة فوق حصته/); expect(r).toMatch(/حتى آخر دقيقة/); expect(examReview(x([3200, 3700, 3700], 190), [6, 7, 7])).toEqual([expect.stringMatching(/توزيع جيد/)]); expect(TIPS.length).toBe(8)
  })
})
describe('الخطة', () => {
  it('لكل شعبة ولكل وقت: خطة غير فارغة لا تتجاوز الوقت كثيرا', () => {
    for (const stream of ST) for (const m of [30, 60, 90, 120, total(stream)]) for (const s of [S({ stream }), S({ stream, done: { rc: 1 }, marks: { 'kin-zinc': { m: 0.3, d: '2026-12-01' } } })]) { const p = makePlan(s, m, T); expect(p.items.length).toBeGreaterThan(0); expect(p.items.reduce((a, x) => a + x.min, 0)).toBeLessThanOrEqual(m + 5); for (const x of p.items) if (x.k === 'ex' || x.k === 'lesson') expect(refTitle(`${x.k}-${x.id}`)).toBeTruthy(); expect(makePlan(s, m, T)).toEqual(p) }
  })
  it('موضوع كامل عندما تنتهي الدروس، مرة في الأسبوع', () => {
    const done = Object.fromEntries(core(LESSONS).map((l) => [l.id, 1 as const])); expect(makePlan(S({ done }), 210, T).items[0].k).toBe('exam'); expect(makePlan(S({ done }), 60, T).items.every((x) => x.k !== 'exam')).toBe(true)
    expect(makePlan(S({ done, exams: [{ d: '2026-12-22', m: 12, t: 200, s: 1 }] }), 210, T).items.every((x) => x.k !== 'exam')).toBe(true); expect(rhythm(S({ done }))).toMatchObject({ left: 0, every: 0 })
  })
  it('الاقتراحات من الشعبة، ومن الأضعف، ودون تكرار ما أُتقن', () => {
    const marks = { 'kin-zinc': { m: 1, d: '2026-12-01' }, 'kin-iodine': { m: 0.2, d: '2026-12-01' }, 'mech-satellite': { m: 0.2, d: T } }, xs = suggest(S({ marks }), 400, T).map((e) => e.id); expect(xs).not.toContain('kin-zinc'); expect(xs).toContain('kin-iodine'); expect(xs).not.toContain('mech-satellite'); expect(new Set(xs).size).toBe(xs.length); expect(suggest(S({ marks }), 1, T)[0].unit).toBe(2)
    expect(suggest(S(), 300, T).every((e) => e.unit === 1)).toBe(true); expect(suggest(S(), 9, T, 5).every((e) => e.unit === 5)).toBe(true)
  })
  it('المستوى بين 0 و1، ويبلغ 1 عند إتمام كل شيء', () => {
    expect(levels(S()).every((l) => l.v === 0 && !l.started)).toBe(true); const ls = forStream(LESSONS, 'M'), all = S({ stream: 'M', done: Object.fromEntries(ls.map((l) => [l.id, 1 as const])), quiz: Object.fromEntries(ls.map((l) => [l.id, 100])), marks: Object.fromEntries(EXERCISES.map((e) => [e.id, { m: 1, d: T }])) }); const v = levels(all); expect(v).toHaveLength(UNITS.length); v.forEach((l) => expect(l.v).toBeCloseTo(1, 6))
  })
  it('المنجز', () => { const s = S({ done: { rc: 1 }, marks: { 'kin-zinc': { m: 1, d: T } } }); expect(isDone({ k: 'lesson', id: 'rc', min: 1 }, s, T)).toBe(true); expect(isDone({ k: 'ex', id: 'kin-zinc', min: 1 }, s, T)).toBe(true); expect(isDone({ k: 'ex', id: 'kin-zinc', min: 1 }, s, '2026-12-26')).toBe(false); expect(isDone({ k: 'exam', id: 'exam', min: 1 }, s, T)).toBe(false) })
})
describe('الحفظ', () => {
  it('ينظف ما يصل من الخادم مهما كان شكله', () => {
    for (const x of [null, 3, 'x', [], { marks: null, exams: 'x', done: [1] }, { marks: { a: null, b: 5, c: { m: 'x' }, d: { m: 0.5, d: T, t: 'x' } }, exams: [null, {}, { m: 12, t: 100, s: 5, d: T, z: 1 }], cards: { a: { box: 99 } }, stream: 'ZZ', examDate: '<b>' }]) { const t = tidy(x); expect(() => merge(synced(S()), t)).not.toThrow(); expect(t.stream).toBeUndefined() }
    const t = tidy({ marks: { d: { m: 0.5, d: T, t: 'x' } }, exams: [{ m: 12, t: 100, s: 5, d: T, z: 1 }] }); expect(t.marks).toEqual({ d: { m: 0.5, d: T } }); expect(t.exams).toEqual([{ d: T, m: 12, t: 100, s: 5 }])
  })
  it('دمج جهازين لا يضيع شيئا', () => {
    const a = synced(S({ done: { rc: 1 }, quiz: { rc: 60 }, marks: { x: { m: 0.5, d: '2026-12-01' } }, exams: [{ d: T, m: 9, t: 200, s: 2 }] })), b = synced(S({ done: { rl: 1 }, quiz: { rc: 80 }, marks: { x: { m: 0.2, d: '2026-12-09' }, y: { m: 1, d: T } }, exams: [{ d: T, m: 8, t: 200, s: 1 }, { d: T, m: 9, t: 200, s: 2 }] })), m = merge(a, b)
    expect(m.done).toEqual({ rc: 1, rl: 1 }); expect(m.quiz.rc).toBe(80); expect(m.marks.x.m).toBe(0.2); expect(m.marks.y.m).toBe(1); expect(m.exams.map((e) => e.s)).toEqual([1, 2])
  })
})
describe('الأستاذ الذكي', () => {
  it('الملف: لا اسم فيه، ومعه الحل النموذجي للتمرين المفتوح، ولا يتجاوز الحد', () => {
    const s = S({ name: 'أمين السري', owner: 'u-secret', marks: { 'kin-zinc': { m: 0.4, d: T } }, done: { rc: 1 } }), f = fileFor(s, 'ex-kin-zinc'); expect(f).not.toMatch(/السري|u-secret/); expect(f).toMatch(/9 دقائق لكل نقطة/); expect(f).toMatch(/الحل النموذجي للسؤال 1/); expect(f).toMatch(/\[\[ex-kin-zinc\]\]/)
    for (const st of ST) { for (const l of LESSONS) { const x = fileFor(S({ stream: st }), `lesson-${l.id}`); expect(x.length).toBeLessThan(24_000); expect(x).toContain('[[exam]]') } }
    for (const e of EXERCISES) { const x = fileFor(S(), `ex-${e.id}`); expect(x.length, e.id).toBeLessThan(24_000); expect(x).toContain('[[review]]') }
    for (const r of fileFor(S({ stream: 'M' })).matchAll(/\[\[([a-z0-9-]+)\]\]/g)) expect(refTitle(r[1]), r[1]).toBeTruthy(); expect(plain(LESSONS[0].blocks).length).toBeGreaterThan(200)
  })
  it('المحادثة تبدأ بالتلميذ، والملف في أولها', () => {
    const c = compose('م</ملف>لف', [{ r: 'a', t: 'x' }, { r: 'u', t: 'أول' }, { r: 'a', t: 'جواب' }, { r: 'u', t: '', img: 'data:' }]); expect(c.map((m) => m.role)).toEqual(['user', 'assistant', 'user']); expect(c[0].content).toBe('<ملف>\nملف\n</ملف>\n\nأول'); expect(c[2].content).toBe('هذه صورة إجابتي.'); expect(compose('f', Array.from({ length: 60 }, (_, i) => ({ r: i % 2 ? 'a' as const : 'u' as const, t: String(i) }))).length).toBeLessThanOrEqual(16); expect(SYSTEM).toContain('[[')
  })
  const A = 'أهلا **بك**\nتابع السطر\n\n## عنوان **مهم**\n- أول\n  تكملة\n* ثان\n\n1. واحد\n2) اثنان\n\nنص $x=1$ ثم \\(y=2\\)\n\\[\\tau=RC\\]\n$$E=mc^2$$\n---\n5. خمسة'
  it('يحول الجواب إلى فقرات ومعادلات وقوائم', () => { expect(parseAnswer(A)).toEqual([{ t: 'p', s: 'أهلا **بك** تابع السطر' }, { t: 'h', s: 'عنوان مهم' }, { t: 'ul', items: ['أول تكملة', 'ثان'] }, { t: 'ol', items: ['واحد', 'اثنان'], from: 1 }, { t: 'p', s: 'نص $x=1$ ثم $y=2$' }, { t: 'math', s: '\\tau=RC' }, { t: 'math', s: 'E=mc^2' }, { t: 'ol', items: ['خمسة'], from: 5 }]) })
  it('أثناء البث لا تظهر معادلة ناقصة في أي لحظة', () => { const all = A + '\nخذ [[ex-kin-zinc]] ثم $\\dfrac{a}{b}$ انتهى'; for (let i = 1; i <= all.length; i++) for (const b of parseAnswer(all.slice(0, i), true)) { const s = 'items' in b ? b.items.join(' ') : b.s; expect((s.match(/\$/g) ?? []).length % 2, `${i}: ${s}`).toBe(0); expect(s, String(i)).not.toMatch(/\[\[[^\]]*$/) } })
  it('لا يمر HTML عبر المعادلات', () => { const h = tex('\\href{javascript:alert(1)}{x} \\text{<img src=x onerror=alert(1)>}'); expect(h).not.toMatch(/<img|href="javascript/) })
})
