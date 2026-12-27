import { unit as unitOf, type Stream } from '../content/units'
import u1 from '../content/u1.md?raw'
import u2 from '../content/u2.md?raw'
import u3 from '../content/u3.md?raw'
import u4 from '../content/u4.md?raw'
import u5 from '../content/u5.md?raw'
import u6 from '../content/u6.md?raw'
import u7 from '../content/u7.md?raw'
import p1 from '../content/p1.md?raw'
import p2 from '../content/p2.md?raw'
import p3 from '../content/p3.md?raw'
import p4 from '../content/p4.md?raw'
import p5 from '../content/p5.md?raw'
import p6 from '../content/p6.md?raw'
import p7 from '../content/p7.md?raw'
import iRaw from '../content/index.md?raw'
import exRaw from '../content/exercises.md?raw'
import x1 from '../content/x1.md?raw'
import x2 from '../content/x2.md?raw'
import x3 from '../content/x3.md?raw'
import x4 from '../content/x4.md?raw'
import x5 from '../content/x5.md?raw'
import x6 from '../content/x6.md?raw'
import x7 from '../content/x7.md?raw'
import fRaw from '../content/formulas.md?raw'
import gRaw from '../content/glossary.md?raw'

export type Block =
  | { t: 'h' | 'p' | 'tip' | 'warn'; s: string }
  /** معادلة، ومعها إن وُجد سبب الخطوة */
  | { t: 'math'; s: string; note?: string }
  /** from: رقم أول عنصر إن لم يكن 1. refs: تمارين البكالوريا الرسمية التي جاءت فيها كل فكرة، بعد @@ في آخر السطر */
  | { t: 'ul' | 'ol'; items: string[]; from?: number; refs?: string[][] }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'demo'; s: string; blocks: Block[] }
  /** رسوم متجاورة: الشرح ثم ما نقرأه من الرسم */
  | { t: 'figs'; figs: Fig[] }
  /** بطاقات قوانين: الصيغة ودلالة كل رمز ووحدته */
  | { t: 'laws'; laws: { s: string; blocks: Block[] }[] }
  | { t: 'legend'; syms: [string, string, string][] }
  | { t: 'app'; s: string; blocks: Block[]; sol: Block[] }
export interface Fig { id: string; cap: string; more: string[] }
export interface Question { q: string; right: string; wrong: string[]; why: string }
export interface Lesson { id: string; unit: number; title: string; fr: string; minutes: number; sim: string; streams: Stream[]; extra: boolean; blocks: Block[]; quiz: Question[] }
export interface Step { pts: number; q: string; a: Block[] }
export interface Exercise { id: string; title: string; unit: number; streams: Stream[]; level: number; sim: string; group: string; source: string; extra: boolean; intro: Block[]; steps: Step[]; pts: number; /** رسم وضعه الأستاذ في تمرينه */ img?: string }
export interface Formula { id: string; unit: number; extra: boolean; name: string; tex: string; note: string }
export interface Term { ar: string; fr: string; en: string; def: string; unit: number }

const num = (s: string) => parseFloat(s.replace(',', '.'))
const streams = (s: string): Stream[] => (s === 'all' ? ['SE', 'M', 'TM'] : (s.split(',') as Stream[]))
const cells = (l: string) => l.trim().slice(1, -1).split('|').map((c) => c.trim())

const unitTex = (u: string) => (!u || u.includes('$') || /[\u0600-\u06ff]/.test(u) ? u : `$\\mathrm{${u.replace(/\*/g, '\\cdot ').replace(/°C/g, '{}^\\circ C').replace(/Ω/g, '\\Omega ').replace(/ /g, '\\ ')}}$`)
export function parseBlocks(lines: string[]): Block[] {
  const out: Block[] = []
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim()
    if (!l) continue
    const last = out[out.length - 1]
    if (l.startsWith('## ')) out.push({ t: 'h', s: l.slice(3) })
    else if (l.startsWith('$$')) { const e = l.lastIndexOf('$$'), note = l.slice(e + 2).trim(); out.push({ t: 'math', s: l.slice(2, e).trim(), ...(note && { note }) }) }
    else if (l.startsWith(':::')) {
      const end = lines.findIndex((x, j) => j > i && x.trim() === ':::'), m = l.match(/^:::(demo|law|app) (.+)$/)
      if (end < 0 || !m) throw new Error('كتلة غير مغلقة أو غير معروفة: ' + l)
      const body = lines.slice(i + 1, end), [, k, title] = m
      if (body.some((x) => x.trim().startsWith(':::'))) throw new Error('كتل متداخلة: ' + l)
      if (k === 'demo') out.push({ t: 'demo', s: title, blocks: parseBlocks(body) })
      else if (k === 'law') { const x = { s: title, blocks: parseBlocks(body) }; last?.t === 'laws' ? last.laws.push(x) : out.push({ t: 'laws', laws: [x] }) }
      else { const c = body.findIndex((x) => x.trim() === '==='); if (c < 0) throw new Error('تطبيق بلا حل: ' + l); out.push({ t: 'app', s: title, blocks: parseBlocks(body.slice(0, c)), sol: parseBlocks(body.slice(c + 1)) }) }
      i = end
    } else if (l.startsWith('~ ')) { const k = l.indexOf('|'), [cap, ...more] = (k < 0 ? '' : l.slice(k + 1)).split(';;').map((x) => x.trim()), f = { id: l.slice(2, k < 0 ? undefined : k).trim(), cap, more }; last?.t === 'figs' ? last.figs.push(f) : out.push({ t: 'figs', figs: [f] }) }
    else if (l.startsWith(': ')) {
      const xs = l.slice(2).split(' ; ').map((x) => { const [a, b, c = ''] = x.split('|').map((y) => y.trim()); if (!b) throw new Error('دلالة رمز ناقصة: ' + l); return [a.includes('$') ? a : `$${a}$`, b, unitTex(c)] as [string, string, string] })
      last?.t === 'legend' ? last.syms.push(...xs) : out.push({ t: 'legend', syms: xs })
    } else if (l.startsWith('> ')) out.push({ t: 'tip', s: l.slice(2) })
    else if (l.startsWith('! ')) out.push({ t: 'warn', s: l.slice(2) })
    else if (l.startsWith('- ')) last?.t === 'ul' ? last.items.push(l.slice(2)) : out.push({ t: 'ul', items: [l.slice(2)] })
    else if (/^\d+\. /.test(l)) {
      const [s, at] = l.replace(/^\d+\. /, '').split(' @@ '), no = parseInt(l), ol = last?.t === 'ol' ? last : { t: 'ol' as const, items: [] as string[], refs: undefined as string[][] | undefined, ...(no > 1 && { from: no }) }
      ol.items.push(s); if (at) (ol.refs ??= [])[ol.items.length - 1] = at.trim().split(/\s+/).map((x) => 'bac' + x)
      if (ol !== last) out.push(ol)
    }
    else if (l.startsWith('|') && l.endsWith('|')) last?.t === 'table' ? last.rows.push(cells(l)) : out.push({ t: 'table', head: cells(l), rows: [] })
    else out.push({ t: 'p', s: l })
  }
  return out
}
function parseQuiz(lines: string[]): Question[] {
  const out: Question[] = []
  for (const raw of lines) {
    const l = raw.trim(), s = l.slice(2), q = out[out.length - 1]
    if (l.startsWith('? ')) out.push({ q: s, right: '', wrong: [], why: '' })
    else if (l.startsWith('+ ')) q.right = s
    else if (l.startsWith('- ')) q.wrong.push(s)
    else if (l.startsWith('= ')) q.why = s
    else if (l) throw new Error('سطر غير مفهوم في الاختبار: ' + l)
  }
  return out
}
const split = (raw: string, tag: string) => raw.split(new RegExp(`^${tag} `, 'm')).slice(1)

function parseLessons(raw: string, unit: number): Lesson[] {
  return split(raw, '@lesson').map((chunk) => {
    const [head, ...rest] = chunk.split('\n')
    const [id, title, fr, minutes, sim, st, ex] = head.split('|').map((s) => s.trim())
    const q = rest.findIndex((l) => l.trim() === '@quiz')
    return { id, unit, title, fr, minutes: +minutes, sim, streams: streams(st), extra: ex === 'extra' || !!unitOf(unit).extra, blocks: parseBlocks(rest.slice(0, q)), quiz: parseQuiz(rest.slice(q + 1)) }
  })
}
/** كل النصوص والصيغ داخل الكتل: للاختبارات وللفهرس */
export const strings = (bs: Block[]): { s: string; math?: boolean }[] => bs.flatMap((b) => {
  switch (b.t) {
    case 'math': return [{ s: b.s, math: true }, ...(b.note ? [{ s: b.note }] : [])]
    case 'ul': case 'ol': return b.items.map((s) => ({ s }))
    case 'table': return [b.head, ...b.rows].flat().map((s) => ({ s }))
    case 'demo': return [{ s: b.s }, ...strings(b.blocks)]
    case 'app': return [{ s: b.s }, ...strings(b.blocks), ...strings(b.sol)]
    case 'laws': return b.laws.flatMap((l) => [{ s: l.s }, ...strings(l.blocks)])
    case 'legend': return b.syms.flat().map((s) => ({ s }))
    case 'figs': return b.figs.flatMap((f) => [f.cap, ...f.more].map((s) => ({ s })))
    default: return [{ s: b.s }]
  }
})
export const figIds = (bs: Block[]): string[] => bs.flatMap((b) => (b.t === 'figs' ? b.figs.map((f) => f.id) : b.t === 'demo' ? figIds(b.blocks) : b.t === 'app' ? [...figIds(b.blocks), ...figIds(b.sol)] : b.t === 'laws' ? b.laws.flatMap((l) => figIds(l.blocks)) : []))
/** أقسام الوحدة. الدرس والمحاكاة والفيديوهات من ملفاتها، والأربعة الباقية هنا */
export const PARTS = [['lesson', 'الدرس', 'book'], ['summary', 'ملخص الدرس', 'text'], ['data', 'البيانات', 'chart'], ['ideas', 'أهم الأفكار', 'bulb'], ['apps', 'التطبيقات', 'pen'], ['labs', 'المحاكاة', 'cube'], ['videos', 'فيديوهات و PDF', 'play']] as const
export type Part = (typeof PARTS)[number][0]
const parts = (raw: string) => Object.fromEntries(raw.split(/^@/m).slice(1).map((c) => { const [h, ...ls] = c.split('\n'); return [h.trim(), parseBlocks(ls)] })) as Record<'summary' | 'data' | 'ideas' | 'apps', Block[]>
export const PART: Record<number, ReturnType<typeof parts>> = Object.fromEntries([p1, p2, p3, p4, p5, p6, p7].map((r, i) => [i + 1, parts(r)]))
export const LESSONS: Lesson[] = [u1, u2, u3, u4, u5, u6, u7].flatMap((r, i) => parseLessons(r, i + 1))
/** تمارين مواضيع البكالوريا: ملف لكل دورة، من الأحدث إلى الأقدم */
const BAC = import.meta.glob('../content/bac/b*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const exText = () => split([exRaw, x1, x2, x3, x4, x5, x6, x7, ...Object.keys(BAC).sort().reverse().map((k) => BAC[k])].join('\n'), '@ex')
/** نص التمرين كما كُتب: ليعدّل الأستاذ نسخة منه */
export function rawEx(id: string): { intro: string; qs: { q: string; a: string }[] } | undefined {
  const c = exText().find((x) => x.slice(0, x.indexOf('|')).trim() === id); if (!c) return
  const [first, ...qs] = c.split(/^@q /m), cut = (s: string) => [s.split('\n')[0], s.split('\n').slice(1).join('\n').trim()]
  return { intro: cut(first)[1], qs: qs.map((x) => { const [h, a] = cut(x); return { q: h.slice(h.indexOf('|') + 1).trim(), a } }) }
}
export const EXERCISES: Exercise[] = exText().map((chunk) => {
  const [first, ...qs] = chunk.split(/^@q /m)
  const [head, ...intro] = first.split('\n')
  const [id, title, u, st, level, sim, group = '', source = ''] = head.split('|').map((s) => s.trim())
  const steps = qs.map((c) => {
    const [h, ...a] = c.split('\n'), k = h.indexOf('|')
    return { pts: num(h.slice(0, k)), q: h.slice(k + 1).trim(), a: parseBlocks(a) }
  })
  return { id, title, unit: +u, streams: streams(st), level: +level, sim, group, source, extra: !!unitOf(+u).extra, intro: parseBlocks(intro), steps, pts: steps.reduce((s, x) => s + x.pts, 0) }
})
export const FORMULAS: Formula[] = split(fRaw, '@unit').flatMap((c) => {
  const [head, ...ls] = c.trim().split('\n'), [n, ex] = head.split(' ')
  return ls.map((l) => { const [id, name, t, note] = l.split('|').map((s) => s.trim()); return { id, unit: +n, extra: ex === 'extra' || !!unitOf(+n).extra, name, tex: t, note } })
})
export const TERMS: Term[] = gRaw.trim().split('\n').map((l) => { const [ar, fr, en, def, u] = l.split('|').map((s) => s.trim()); return { ar, fr, en, def, unit: +u } })
/** فهرس صفحات الملخص المرجعي: كل صفحة وأين توجد في التطبيق */
export interface Page { n: number; title: string; at: { lesson: string; h: number; title: string }[] }
export const INDEX: Page[] = iRaw.trim().split('\n').map((l) => {
  const [n, title, ...at] = l.split('|').map((s) => s.trim())
  return { n: +n, title, at: at.map((a) => { const [id, h = ''] = a.split('#').map((s) => s.trim()), bs = LESSONS.find((x) => x.id === id)?.blocks ?? [], k = h ? bs.findIndex((b) => b.t === 'h' && b.s.startsWith(h)) : -1; if (!bs.length || (h && k < 0)) throw new Error(`فهرس الملخص، صفحة ${n}: ${a}`); return { lesson: id, h: k, title: k >= 0 ? (bs[k] as { s: string }).s : LESSONS.find((x) => x.id === id)!.title } }) }
})
/** ما ورد في الملخص المرجعي: عليه يُحسب التقدم والمراجعة والموضوع التجريبي */
export const core = <T extends { extra: boolean }>(xs: T[]) => xs.filter((x) => !x.extra)
/** الأسئلة النظرية للمراجعة: تُحل قطعة قطعة، ولا تدخل في موضوع بالوقت ولا في ورقة يختارها التطبيق */
export const theory = (e: { id: string }) => e.id.startsWith('th-')
export const lesson = (id: string) => LESSONS.find((l) => l.id === id)
export const forStream = <T extends { streams: Stream[] }>(xs: T[], s: Stream) => xs.filter((x) => x.streams.includes(s))
