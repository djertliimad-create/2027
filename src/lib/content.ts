import { unit as unitOf, type Stream } from '../content/units'
import u1 from '../content/u1.md?raw'
import u2 from '../content/u2.md?raw'
import u3 from '../content/u3.md?raw'
import u4 from '../content/u4.md?raw'
import u5 from '../content/u5.md?raw'
import u6 from '../content/u6.md?raw'
import u7 from '../content/u7.md?raw'
import exRaw from '../content/exercises.md?raw'
import fRaw from '../content/formulas.md?raw'
import gRaw from '../content/glossary.md?raw'

export type Block =
  | { t: 'h' | 'p' | 'math' | 'tip' | 'warn'; s: string }
  | { t: 'ul' | 'ol'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'demo'; s: string; blocks: Block[] }
export interface Question { q: string; right: string; wrong: string[]; why: string }
export interface Lesson { id: string; unit: number; title: string; fr: string; minutes: number; sim: string; streams: Stream[]; extra: boolean; blocks: Block[]; quiz: Question[] }
export interface Step { pts: number; q: string; a: Block[] }
export interface Exercise { id: string; title: string; unit: number; streams: Stream[]; level: number; sim: string; extra: boolean; intro: Block[]; steps: Step[]; pts: number }
export interface Formula { id: string; unit: number; extra: boolean; name: string; tex: string; note: string }
export interface Term { ar: string; fr: string; en: string; def: string; unit: number }

const num = (s: string) => parseFloat(s.replace(',', '.'))
const streams = (s: string): Stream[] => (s === 'all' ? ['SE', 'M', 'TM'] : (s.split(',') as Stream[]))
const cells = (l: string) => l.trim().slice(1, -1).split('|').map((c) => c.trim())

export function parseBlocks(lines: string[]): Block[] {
  const out: Block[] = []
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim()
    if (!l) continue
    const last = out[out.length - 1]
    if (l.startsWith('## ')) out.push({ t: 'h', s: l.slice(3) })
    else if (l.startsWith('$$')) out.push({ t: 'math', s: l.replace(/^\$\$|\$\$$/g, '').trim() })
    else if (l.startsWith(':::demo')) {
      const end = lines.findIndex((x, j) => j > i && x.trim() === ':::')
      if (end < 0) throw new Error('demo غير مغلق: ' + l)
      out.push({ t: 'demo', s: l.slice(7).trim(), blocks: parseBlocks(lines.slice(i + 1, end)) })
      i = end
    } else if (l.startsWith('> ')) out.push({ t: 'tip', s: l.slice(2) })
    else if (l.startsWith('! ')) out.push({ t: 'warn', s: l.slice(2) })
    else if (l.startsWith('- ')) last?.t === 'ul' ? last.items.push(l.slice(2)) : out.push({ t: 'ul', items: [l.slice(2)] })
    else if (/^\d+\. /.test(l)) { const s = l.replace(/^\d+\. /, ''); last?.t === 'ol' ? last.items.push(s) : out.push({ t: 'ol', items: [s] }) }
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
export const LESSONS: Lesson[] = [u1, u2, u3, u4, u5, u6, u7].flatMap((r, i) => parseLessons(r, i + 1))
export const EXERCISES: Exercise[] = split(exRaw, '@ex').map((chunk) => {
  const [first, ...qs] = chunk.split(/^@q /m)
  const [head, ...intro] = first.split('\n')
  const [id, title, u, st, level, sim] = head.split('|').map((s) => s.trim())
  const steps = qs.map((c) => {
    const [h, ...a] = c.split('\n'), k = h.indexOf('|')
    return { pts: num(h.slice(0, k)), q: h.slice(k + 1).trim(), a: parseBlocks(a) }
  })
  return { id, title, unit: +u, streams: streams(st), level: +level, sim, extra: !!unitOf(+u).extra, intro: parseBlocks(intro), steps, pts: steps.reduce((s, x) => s + x.pts, 0) }
})
export const FORMULAS: Formula[] = split(fRaw, '@unit').flatMap((c) => {
  const [head, ...ls] = c.trim().split('\n'), [n, ex] = head.split(' ')
  return ls.map((l) => { const [id, name, t, note] = l.split('|').map((s) => s.trim()); return { id, unit: +n, extra: ex === 'extra' || !!unitOf(+n).extra, name, tex: t, note } })
})
export const TERMS: Term[] = gRaw.trim().split('\n').map((l) => { const [ar, fr, en, def, u] = l.split('|').map((s) => s.trim()); return { ar, fr, en, def, unit: +u } })
/** ما ورد في الملخص المرجعي: عليه يُحسب التقدم والمراجعة والموضوع التجريبي */
export const core = <T extends { extra: boolean }>(xs: T[]) => xs.filter((x) => !x.extra)
export const lesson = (id: string) => LESSONS.find((l) => l.id === id)
export const forStream = <T extends { streams: Stream[] }>(xs: T[], s: Stream) => xs.filter((x) => x.streams.includes(s))
