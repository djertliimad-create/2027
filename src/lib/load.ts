/** يحمّل نص الدرس أو التمرين عند فتحه فقط، ومعه رسومه. الوعد نفسه يعود في كل مرة، فتستعمله الصفحة مع use() */
import { FIGS, figsOf, restOfFigs } from '../figures/registry'
import { figIds, parseExercises, parseLessons, parseParts, type Exercise, type Lesson, type Parts } from './blocks'
import { exercise } from './catalog'
import { PART } from './parts'

type Raw = Record<string, () => Promise<string>>
const EX = import.meta.glob(['../content/exercises.md', '../content/x[1-7].md', '../content/bac/b*.md'], { query: '?raw', import: 'default' }) as Raw
const LS = import.meta.glob('../content/u[1-7].md', { query: '?raw', import: 'default' }) as Raw, PS = import.meta.glob('../content/p[1-7].md', { query: '?raw', import: 'default' }) as Raw
/** وعد واحد لكل مفتاح. ما فشل تحميله يُطلب من جديد في المحاولة القادمة */
const kept = new Map<string, Promise<unknown>>()
const once = <T,>(k: string, f: () => Promise<T>): Promise<T> => { let p = kept.get(k) as Promise<T> | undefined; if (!p) { p = f(); kept.set(k, p); p.catch(() => kept.delete(k)) } return p }

const figures = async (ids: string[], ...first: string[]) => { const miss = () => ids.some((i) => !FIGS[i]); for (const k of first) if (miss()) await figsOf(k); if (miss()) await restOfFigs() }
const file = (f: string) => once(`f:${f}`, async () => new Map(parseExercises(await EX[`../content/${f}.md`]()).map((e) => [e.id, e])))
/** تمارين بنصوصها وحلولها ورسومها، بالترتيب المطلوب. ما لا يوجد يُحذف */
export const loadEx = (ids: string[]): Promise<Exercise[]> => once(`e:${ids.join()}`, async () => {
  const xs = await Promise.all(ids.map(async (id) => { const m = exercise(id), e = m && (await file(m.f)).get(id); if (e) await figures([...figIds(e.intro), ...e.steps.flatMap((s) => figIds(s.a))], ...(m!.f.startsWith('bac/') ? [m!.f.slice(4)] : []), `g${e.unit}`, `u${e.unit}`); return e }))
  return xs.filter((e) => !!e)
})
/** أقسام الوحدة: الملخص والبيانات والأفكار والتطبيقات */
const part = (n: number) => once(`p:${n}`, async (): Promise<Parts> => (PART[n] ??= parseParts(await PS[`../content/p${n}.md`]())))
/** نص الأفكار دون رسومها: للعدّ وللروابط */
export const loadParts = (ns = [1, 2, 3, 4, 5, 6, 7]) => once(`ps:${ns.join()}`, async () => { await Promise.all(ns.map(part)); return PART })
/** أسئلة الاختبارات القصيرة لبعض الوحدات، دون رسوم */
export const loadQuiz = (ns: number[]): Promise<Lesson[]> => once(`q:${ns.join()}`, async () => (await Promise.all(ns.map(async (n) => parseLessons(await LS[`../content/u${n}.md`](), n)))).flat())
export const loadUnit = (n: number) => once(`u:${n}`, async (): Promise<{ lessons: Lesson[]; part: Parts }> => { const [r, p] = await Promise.all([LS[`../content/u${n}.md`](), part(n), figsOf(`u${n}`)]), lessons = parseLessons(r, n); await figures([...lessons.flatMap((l) => figIds(l.blocks)), ...Object.values(p).flatMap(figIds)], `g${n}`); return { lessons, part: p } })
