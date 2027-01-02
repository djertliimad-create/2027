/** يحمّل نص الدرس أو التمرين عند فتحه فقط، ومعه رسومه. الوعد نفسه يعود في كل مرة، فتستعمله الصفحة مع use() */
import { FIGS, figsOf, restOfFigs } from '../figures/registry'
import { figIds, parseExercises, parseLessons, parseParts, type Block, type Exercise, type Lesson, type Parts } from './blocks'
import { SERVER } from './account'
import { exercise } from './catalog'
import { teaser } from './ideas'
import { PART } from './parts'
import { mend, type Patch } from './strip'
import { PACKS, item, pack, single, take } from './vault'

type Raw = Record<string, () => Promise<string>>
const EX = import.meta.glob(['../content/exercises.md', '../content/x[1-7].md', '../content/bac/b*.md'], { query: '?raw', import: 'default' }) as Raw
const LS = import.meta.glob('../content/u[1-7].md', { query: '?raw', import: 'default' }) as Raw, PS = import.meta.glob('../content/p[1-7].md', { query: '?raw', import: 'default' }) as Raw
/** وعد واحد لكل مفتاح. ما فشل تحميله يُطلب من جديد في المحاولة القادمة */
const kept = new Map<string, Promise<unknown>>()
const once = <T,>(k: string, f: () => Promise<T>): Promise<T> => { let p = kept.get(k) as Promise<T> | undefined; if (!p) { p = f(); kept.set(k, p); p.catch(() => kept.delete(k)) } return p }

const figures = async (ids: string[], ...first: string[]) => { const miss = () => ids.some((i) => !FIGS[i]); for (const k of first) if (miss()) await figsOf(k); if (miss()) await restOfFigs() }
/** الحلول التي تصل من الخادم تدخل في التمارين نفسها */
export const fillEx = (home: Map<string, Exercise>, f?: string) => { const put = (raw: string) => parseExercises(raw).forEach((x) => home.get(x.id)?.steps.forEach((s, i) => { s.a = x.steps[i]?.a ?? s.a })); if (SERVER) take((name, raw) => { if (f ? name === `x/${f}` : name.startsWith('x/')) put(raw); else if (name.startsWith('one/ex-')) put(item(raw).x ?? '') }) }
const file = (f: string) => once(`f:${f}`, async () => { const m = new Map(parseExercises(await EX[`../content/${f}.md`]()).map((e) => [e.id, e])); fillEx(m, f); return m })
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

// ---- نسخة الخادم: ما يصل بعد فتح القفل ----
const whole = (n: number, raw: string) => { const p = parseParts(raw); mend(PART[n].ideas, p.ideas.map((b, i): Patch => [i, b])); mend(PART[n].apps, p.apps.map((b, i): Patch => [i, b])) }
const got = new Map<string, string>()
if (SERVER) take((name, raw) => { if (/^(p\/|one\/(idea|app)-)/.test(name)) got.set(name, raw) })
const fillPart = async (n: number) => { await Promise.all([pack(`p/${n}`), part(n)]); whole(n, got.get(`p/${n}`)!) }
export const allParts = async () => { await Promise.all([1, 2, 3, 4, 5, 6, 7].map(fillPart)) }
/** يطلب ما وراء القفل k ويضعه في مكانه، ومعه رسومه */
export async function unlock(k: string, sub: boolean) {
  if (!SERVER || k.includes('-live-')) return
  if (k.startsWith('ex-')) {
    const id = k.slice(3), m = exercise(id); if (!m) return
    const [es] = await Promise.all([file(m.f), sub ? pack(`x/${m.f}`) : single(k)]), e = es.get(id)
    if (e) await figures(e.steps.flatMap((s) => figIds(s.a)), ...(m.f.startsWith('bac/') ? [m.f.slice(4)] : []), `g${e.unit}`, `u${e.unit}`)
  } else {
    const [kind, n] = k.split('-'); if (!PACKS[`p/${n}`]) return
    if (sub) await fillPart(+n); else { await Promise.all([single(k), part(+n)]); const x = item(got.get(`one/${k}`)!); mend(PART[+n].ideas, x.ideas ?? []); mend(PART[+n].apps, x.apps ?? []) }
    await figures(figIds(PART[+n][kind === 'app' ? 'apps' : 'ideas']), `u${n}`, `g${n}`)
  }
}
const MISS = { t: 'warn' as const, s: 'هذا الجزء غير محفوظ في جهازك بعد. اتصل بالإنترنت ثم أعد فتح الصفحة.' }
/** لم يصل: ملاحظة في مكانه، تُستبدل حين يصل */
export async function missing(k: string) {
  if (k.startsWith('ex-')) { const m = exercise(k.slice(3)), es = m && (await file(m.f).catch(() => undefined)); es?.get(m!.id)?.steps.forEach((s) => { if (!s.a.length) s.a = [MISS] }); return }
  const [kind, n, i, j] = k.split('-'), miss = (b?: Block) => {
    if (b?.t === 'app' && !b.sol.length) b.sol = [MISS]; else if (b?.t === 'demo' && !b.blocks.length) b.blocks = [MISS]; else if (b?.t === 'warn') b.s ||= MISS.s
    else if (b?.t === 'ol') b.items = b.items.map((x, y) => ((j === undefined || y === +j) && !x.endsWith(MISS.s) && (!x || x === teaser(x)) ? `${x} ${MISS.s}`.trim() : x))
  }, bs = PART[+n]?.[kind === 'app' ? 'apps' : 'ideas'] ?? []
  if (i) miss(bs[+i]); else bs.forEach(miss)
}
