/** فهرس خفيف: عناوين الدروس والتمارين دون نصوصها. تبدأ به كل صفحة، والنص يأتي من load.ts عند فتحه */
import { E, F, L } from 'virtual:catalog'
import { UNITS, unit as unitOf } from '../content/units'
import { SIMS } from '../sims/defs'
import { PARTS, streams, type ExMeta, type LessonMeta } from './blocks'
export { PARTS, core, forStream, theory, type ExMeta, type LessonMeta, type Part } from './blocks'

export const LESSONS: LessonMeta[] = L.map(([unit, id, title, fr, minutes, sim, st, ex]) => ({ id, unit, title, fr, minutes: +minutes, sim, streams: streams(st), extra: ex === 'extra' || !!unitOf(unit).extra }))
export const EXERCISES: ExMeta[] = E.map(([f, n, pts, id, title, u, st, level, sim, group, source]) => ({ id, title, unit: +u, streams: streams(st), level: +level, sim, group, source, extra: !!unitOf(+u).extra, pts, n, f }))
/** معرّفات القوانين: لعدّ البطاقات المستحقة */
export const FORMULAS = F.map(([id, h]) => { const [n, ex] = h.split(' '); return { id, unit: +n, extra: ex === 'extra' || !!unitOf(+n).extra } })
const EX = new Map(EXERCISES.map((e) => [e.id, e])), LS = new Map(LESSONS.map((l) => [l.id, l]))
export const exercise = (id: string) => EX.get(id)
export const lesson = (id: string) => LS.get(id)
/** عنوان درس أو تمرين أو مخبر أو وحدة. العناوين الداخلية والقوانين في file.ts */
export function titleOf(ref: string): string | null {
  const [a, b] = ref.split('/'), id = a.slice(a.indexOf('-') + 1)
  if (a.startsWith('ex-')) return EX.get(id)?.title ?? null
  if (a.startsWith('lesson-')) return LS.get(id)?.title ?? null
  if (a.startsWith('lab-')) return SIMS.find((x) => x.id === id)?.title ?? null
  if (a.startsWith('unit-')) { const u = UNITS[+id - 1], p = PARTS.find(([k]) => k === b); return u ? (p ? `${p[1]}، ${u.short}` : u.title) : null }
  return null
}
