/** كل الدروس وأقسام الوحدات دفعة واحدة، دون الرسوم: للبحث وللأستاذ. صفحة الدرس تحمّل وحدتها فقط من load.ts */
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
import { parseLessons, parseParts, type Lesson } from './blocks'
import { PART } from './parts'

;[p1, p2, p3, p4, p5, p6, p7].forEach((r, i) => { PART[i + 1] ??= parseParts(r) })
export { PART }
export const LESSONS: Lesson[] = [u1, u2, u3, u4, u5, u6, u7].flatMap((r, i) => parseLessons(r, i + 1))
export const lesson = (id: string) => LESSONS.find((l) => l.id === id)
/** فهرس صفحات الملخص المرجعي: كل صفحة وأين توجد في التطبيق */
export interface Page { n: number; title: string; at: { lesson: string; h: number; title: string }[] }
export const INDEX: Page[] = iRaw.trim().split('\n').map((l) => {
  const [n, title, ...at] = l.split('|').map((s) => s.trim())
  return { n: +n, title, at: at.map((a) => { const [id, h = ''] = a.split('#').map((s) => s.trim()), bs = LESSONS.find((x) => x.id === id)?.blocks ?? [], k = h ? bs.findIndex((b) => b.t === 'h' && b.s.startsWith(h)) : -1; if (!bs.length || (h && k < 0)) throw new Error(`فهرس الملخص، صفحة ${n}: ${a}`); return { lesson: id, h: k, title: k >= 0 ? (bs[k] as { s: string }).s : LESSONS.find((x) => x.id === id)!.title } }) }
})
