/** مولد الفروض: يختار من تمارين التطبيق ما يناسب الوحدات والمدة، ثم يوزع 20 نقطة على الأسئلة */
import { type Stream } from '../content/units'
import { CHECK, READ, perPoint, total } from './coach'
import { EXERCISES, forStream, type Exercise } from './content'

export interface Want { stream: Stream; units: number[]; /** دقائق، أو 0 لموضوع كامل بمدة البكالوريا */ min: number; /** 1 سهل، 2 متوسط، 3 صعب، 0 منوع */ level: number }
export const TIMES: [number, string][] = [[60, 'فرض، ساعة'], [120, 'اختبار، ساعتان'], [180, '3 ساعات'], [0, 'مدة البكالوريا']]
export const length = (w: Want) => w.min || total(w.stream)
/** وقت الحل الفعلي: دون القراءة والمراجعة. الموضوع القصير يحتاج منهما أقل */
export const work = (w: Want) => { const t = length(w); return t - Math.round(((READ + CHECK) * t) / total(w.stream)) }
/** تقدير بنقاط التمرين الأصلية: 9 دقائق للنقطة، أو 12 لشعبتي الرياضيات */
export const solve = (e: Exercise, s: Stream) => Math.round(e.pts * perPoint(s))
export const pool = (w: Want) => forStream(EXERCISES, w.stream).filter((e) => w.units.includes(e.unit))
const need = (w: Want) => (length(w) <= 60 ? [1, 2] : length(w) <= 120 ? [2, 3] : [3])
/** يجرب تركيبات عشوائية ويأخذ أقربها إلى المدة، وأكثرها تغطية للوحدات. keep: تمارين يثبتها الأستاذ */
export function draw(w: Want, keep: string[] = [], avoid: string[] = [], rnd = Math.random): string[] {
  const all = pool(w), fixed = keep.flatMap((id) => EXERCISES.find((e) => e.id === id) ?? []), free = all.filter((e) => !keep.includes(e.id) && !avoid.includes(e.id)), aim = work(w), sizes = need(w)
  if (!free.length) return keep
  let best = fixed, cost = Infinity
  for (let k = 0; k < 900; k++) {
    const n = Math.max(fixed.length + 1, sizes[k % sizes.length]), xs = [...fixed]
    while (xs.length < n) { const used = new Set(xs.map((e) => e.unit)), fresh = free.filter((e) => !xs.includes(e) && !used.has(e.unit)), from = fresh.length ? fresh : free.filter((e) => !xs.includes(e)); if (!from.length) break; xs.push(from[Math.floor(rnd() * from.length)]) }
    const t = xs.reduce((a, e) => a + solve(e, w.stream), 0), units = new Set(xs.map((e) => e.unit)).size, miss = Math.max(0, Math.min(w.units.length, xs.length) - units) * 0.8 + Math.max(0, Math.min(w.units.length, sizes.at(-1)!) - units) * 0.35, hard = w.level ? xs.reduce((a, e) => a + Math.abs(e.level - w.level), 0) / xs.length : 0
    const c = (Math.abs(t - aim) / aim) * (t > aim ? 5 : 3.5) + miss + hard * 0.7; if (c < cost) { cost = c; best = xs }
  }
  return best.sort((a, b) => w.units.indexOf(a.unit) - w.units.indexOf(b.unit)).map((e) => e.id)
}
/** تمرين بديل من الوحدة نفسها وبطول قريب */
export function swap(w: Want, ids: string[], id: string, seen: string[] = [], rnd = Math.random): string {
  const e = EXERCISES.find((x) => x.id === id)!, xs = forStream(EXERCISES, w.stream).filter((x) => x.unit === e.unit && !ids.includes(x.id)), fresh = xs.filter((x) => !seen.includes(x.id)), from = (fresh.length ? fresh : xs).sort((a, b) => Math.abs(a.pts - e.pts) - Math.abs(b.pts - e.pts)).slice(0, 6)
  return from.length ? from[Math.floor(rnd() * from.length)].id : id
}
/** يقسم عددا من الأجزاء حسب الأوزان، ولكل سؤال جزء واحد على الأقل */
export function share(ws: number[], parts: number): number[] {
  const sum = ws.reduce((a, b) => a + b, 0), out = ws.map(() => 1); let left = parts - ws.length
  if (left < 0) return out
  const raw = ws.map((x) => (x / sum) * parts - 1).map((x) => Math.max(0, x)), k = left / (raw.reduce((a, b) => a + b, 0) || 1), f = raw.map((x) => x * k)
  f.forEach((x, i) => { out[i] += Math.floor(x); left -= Math.floor(x) })
  f.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => out[i]++)
  return out
}
/** سلم من 20: نقاط كل تمرين بأنصاف النقاط، ونقاط كل سؤال بأرباعها */
export function scale(es: Exercise[]): { pts: number; steps: number[] }[] {
  if (!es.length) return []
  const min = es.map((e) => Math.ceil(e.steps.length / 2)), xs = share(es.map((e) => e.pts), 40)
  // تمرين كثير الأسئلة يحتاج ربع نقطة لكل سؤال على الأقل
  xs.forEach((_, i) => { while (xs[i] < min[i]) { const j = xs.reduce((b, x, k) => (x - min[k] > xs[b] - min[b] ? k : b), 0); if (xs[j] <= min[j]) break; xs[j]--; xs[i]++ } })
  return es.map((e, i) => ({ pts: xs[i] / 2, steps: share(e.steps.map((s) => s.pts), xs[i] * 2).map((x) => x / 4) }))
}
