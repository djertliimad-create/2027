/** القوانين والمصطلحات */
import fRaw from '../content/formulas.md?raw'
import gRaw from '../content/glossary.md?raw'
import { unit as unitOf } from '../content/units'
import { split, type Formula, type Term } from './blocks'

export const FORMULAS: Formula[] = split(fRaw, '@unit').flatMap((c) => {
  const [head, ...ls] = c.trim().split('\n'), [n, ex] = head.split(' ')
  return ls.map((l) => { const [id, name, t, note] = l.split('|').map((s) => s.trim()); return { id, unit: +n, extra: ex === 'extra' || !!unitOf(+n).extra, name, tex: t, note } })
})
export const TERMS: Term[] = gRaw.trim().split('\n').map((l) => { const [ar, fr, en, def, u] = l.split('|').map((s) => s.trim()); return { ar, fr, en, def, unit: +u } })
