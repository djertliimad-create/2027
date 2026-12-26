/** تمارين كتبها الأستاذ بنفسه، أو نسخة عدّلها من تمارين التطبيق. محفوظة في جهازه */
import { EXERCISES, parseBlocks, rawEx, type Block, type Exercise } from './content'
import { get, set } from './store'

export interface Mine { id: string; unit: number; title: string; intro: string; /** رسم أو صورة صغيرة */ img?: string; qs: { q: string; a: string }[] }
/** نص حر من الأستاذ: إذا لم يُفهم تنسيقه يظهر كما كتبه */
/** سطر معادلة لم يُغلق بعد: نغلقه حتى لا يضيع */
const shut = (l: string) => (/^\s*\$\$/.test(l) && l.trim().lastIndexOf('$$') < 2 ? l + ' $$' : l)
export const loose = (s: string): Block[] => { try { return parseBlocks(s.replace(/\r/g, '').split('\n').map(shut)) } catch { return s.split('\n').filter((l) => l.trim()).map((l) => ({ t: 'p', s: l.trim() })) } }
export const toEx = (m: Mine): Exercise => { const e = m.qs.filter((x) => x.q.trim()).map((x) => ({ pts: 1, q: x.q.trim().replace(/\n+/g, ' '), a: loose(x.a) })); return { id: m.id, title: m.title.trim() || 'تمرين من عندي', unit: m.unit, streams: ['SE', 'M', 'TM'], level: 2, sim: '', group: '', source: '', extra: true, intro: loose(m.intro), steps: e, pts: e.length, img: m.img } }
const cache = new WeakMap<Mine, Exercise>()
const known = new Map(EXERCISES.map((e) => [e.id, e]))
export const isMine = (id: string) => id.startsWith('my-')
export function find(id: string): Exercise | undefined {
  if (!isMine(id)) return known.get(id)
  const m = get().mine?.find((x) => x.id === id); if (!m) return
  let e = cache.get(m); if (!e) cache.set(m, (e = toEx(m))); return e
}
export const blank = (unit: number): Mine => ({ id: `my-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`, unit, title: '', intro: '', qs: [{ q: '', a: '' }] })
/** نسخة قابلة للتعديل من تمرين في التطبيق. الأجوبة تُنسخ فقط إذا كان الحل مفتوحا */
export function copyOf(id: string, open: boolean, off: number[] = []): Mine {
  const m = get().mine?.find((x) => x.id === id); if (m) return { ...m, id: blank(1).id, qs: m.qs.filter((_, i) => !off.includes(i)) }
  const e = known.get(id)!, r = rawEx(id)!
  return { ...blank(e.unit), title: e.title, intro: r.intro, qs: r.qs.flatMap((x, i) => (off.includes(i) ? [] : [{ q: x.q, a: open ? x.a : '' }])) }
}
export const keep = (m: Mine) => set((s) => ({ mine: s.mine?.some((x) => x.id === m.id) ? s.mine.map((x) => (x.id === m.id ? m : x)) : [m, ...(s.mine ?? [])].slice(0, 60) }))
export const drop = (id: string) => set((s) => ({ mine: s.mine?.filter((x) => x.id !== id) }))
