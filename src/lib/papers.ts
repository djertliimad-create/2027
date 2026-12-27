/** مواضيع البكالوريا الرسمية: كل دورة بموضوعيها ونقاط كل تمرين، وأين حله في التطبيق */
import raw from '../content/bac/papers.md?raw'
import type { Stream } from '../content/units'

/** at: تمارين التطبيق المقابلة للتمرين الرسمي (اثنان حين جمع الموضوع فكرتين منفصلتين) */
export interface Part { pts: number; at: string[] }
export interface Bac { key: string; y: number; /** TM: موضوع مشترك بين رياضيات وتقني رياضي */ st: 'SE' | 'TM'; /** 2: الدورة الاستثنائية أو الثانية */ n: number; subj: Part[][] }
export const PAPERS: Bac[] = raw.trim().split('\n').map((l) => {
  const [head, pts, ...subj] = l.split('|').map((x) => x.trim()), [y, st, n = '1'] = head.split(' '), sets = pts.split('/').map((p) => p.trim().split(' ').map((v) => +v.replace(',', '.')))
  return { key: `${y}-${st === 'SE' ? 'se' : 'm'}${n === '2' ? '-2' : ''}`, y: +y, st: st as Bac['st'], n: +n, subj: subj.map((s, k) => s.split(',').map((x, i) => ({ pts: (sets[k] ?? sets[0])[i], at: x.trim().split('+').map((id) => `bac${y.slice(2)}-${id}`) }))) }
}).sort((a, b) => b.y - a.y || b.n - a.n)
export const sideOf = (s: Stream): Bac['st'] => (s === 'SE' ? 'SE' : 'TM')
export const bacOf = (key = '') => PAPERS.find((p) => p.key === key)
export const NAMES = { SE: 'علوم تجريبية', TM: 'رياضيات وتقني رياضي' } as const
export const session = (p: Bac) => (p.n === 1 ? '' : p.y === 2017 ? 'الدورة الاستثنائية' : 'الدورة الثانية')
export const nameOf = (p: Bac) => `بكالوريا ${p.y}${p.n > 1 ? ` (${session(p)})` : ''}`
export const idsOf = (p: Bac) => p.subj.map((s) => s.flatMap((x) => x.at))
/** التمرين الأخير في كل موضوع هو التمرين التجريبي */
export const EXPERIMENT = PAPERS.flatMap((p) => p.subj.flatMap((s) => s.at(-1)!.at))
/** أين جاء التمرين: الدورة ورقم الموضوع ورقم التمرين */
const WHERE = new Map(PAPERS.flatMap((p) => p.subj.flatMap((s, k) => s.flatMap((x, i) => x.at.map((id) => [id, { p, k, i }] as const)))))
export const placeIn = (id: string) => WHERE.get(id)
/** نقاط التمرين في الموضوع الرسمي، لا في التطبيق حيث قد يختلف التنقيط */
export const worth = (id: string) => { const w = WHERE.get(id); if (!w) return 0; const x = w.p.subj[w.k][w.i]; return x.pts / x.at.length }
/** صفحتا الموضوع والتصحيح الرسميين في أرشيف eddirasa.com */
export function official(p: Bac): [string, string] {
  const s = p.st === 'SE', two = p.n > 1 ? '-2' : '', base = 'https://eddirasa.com/'
  if (p.y >= 2012) { const x = `bac-${s ? 'se' : 'math'}-physique-${p.y}${two}/`; return [base + x, `${base}correction-${x}`] }
  const pre = p.y >= 2010 ? 'eddirasa-com' : 'eddirasa', x = `bac-${s ? 'sci' : 'math'}-physique-${p.y}/`
  return [`${base}${pre}-${x}`, `${base}${pre}-correction-${x}`]
}
/** نصيب كل وحدة: في كم موضوع جاءت، ومتوسط نقاطها في الموضوع الواحد */
export function shares(st: Bac['st'], unitOf: (id: string) => number | undefined, from = 0) {
  const subj = PAPERS.filter((p) => p.st === st && p.y >= from).flatMap((p) => p.subj), m = new Map<number, { in: Set<number>; pts: number }>()
  subj.forEach((s, k) => s.forEach((x) => x.at.forEach((id) => { const u = unitOf(id); if (!u) return; const o = m.get(u) ?? { in: new Set(), pts: 0 }; o.in.add(k); o.pts += x.pts / x.at.length; m.set(u, o) })))
  return { of: subj.length, rows: [...m].map(([n, o]) => ({ n, times: o.in.size, pts: o.pts / subj.length })).sort((a, b) => b.pts - a.pts) }
}
