import { useSyncExternalStore } from 'react'
import type { Stream } from '../content/units'
import type { Plan } from './coach'
import type { Free } from './free'
import type { Look } from './look'
import type { Mine } from './mine'
import type { Paper } from './paper'
import type { Own } from './own'
import type { Prep } from './prep'
export interface Card { box: number; due: string }
export interface Exam { ids: string[]; stream: Stream; start: number; end?: number; marks: Record<string, number>
  /** التمرين الجاري، ووقت بدايته، والثواني المسجلة لكل تمرين */ on?: number; since?: number; log?: number[]
  /** الموضوع الثاني قبل أن يختار */ alt?: string[]; /** موضوع رسمي: مفتاح دورته */ bac?: string }
/** نتيجة تمرين: العلامة من 0 إلى 1، والوقت بالثواني إن حُل بالوقت، واليوم */
export interface Mark { m: number; t?: number; d: string }
/** سؤال أخطأ فيه: كم مرة أصاب بعد ذلك (3 تعني أنه صُحح)، ويوم عودته، ويوم آخر محاولة، والسبب الذي اختاره */
export interface Err { b: number; due: string; d: string; w?: number }
/** ما عمله في يوم: s أسئلة تمارين، q أسئلة اختبارات، c بطاقات، n بطاقات جديدة منها، l دروس */
export type Day = Partial<Record<'s' | 'q' | 'c' | 'n' | 'l', number>>
export interface State {
  exam?: Exam
  stream: Stream; examDate: string
  done: Record<string, 1>; quiz: Record<string, number>; ex: Record<string, 1>; labs: Record<string, 1>; cards: Record<string, Card>; vids: Record<string, 1>
  /** حجم خط الورقة */ zoom?: number; /** صوت الأستاذ في الشرح: السرعة، وهل أُطفئ */ voice?: { r: number; off?: 1 }; /** عدد الأرقام المعنوية في حسابات المخابر */ sig?: number
  marks: Record<string, Mark>; exams: { d: string; m: number; t: number; s: number }[]
  /** الملف المحفوظ في الجهاز */ role?: 'student' | 'teacher'; name?: string; seen?: 1; plan?: Plan; /** صاحب التقدم المحفوظ هنا */ owner?: string
  /** كراس الأخطاء: ex-<تمرين>:<سؤال> أو q-<درس>:<سؤال> */ errs?: Record<string, Err>; /** أيام الدراسة */ days?: Record<string, Day>
  /** ما فُتح مجانا اليوم */ free?: Free; /** نهاية الاشتراك كما أعطاها الخادم آخر مرة: للعمل دون اتصال */ sub?: number; /** معاينة التطبيق كمشترك في النسخة التي لا خادم لها */ demo?: 1; /** ما أنهاه اليوم وحله مقفل: لا علامة له، لكنه أُنجز في خطة اليوم */ tried?: { d: string; k: string[] }
  /** الورقة التي يعمل عليها الأستاذ، والأوراق التي حفظها */ sheet?: Paper; papers?: Paper[]
  /** تمارينه الخاصة، والتمرين الذي يكتبه الآن ومكانه في الورقة */ mine?: Mine[]; edit?: { m: Mine; at?: [number, number] }
  /** محاكيات الأستاذ */ sims?: Own[]; /** مذكراته، حسب الدرس */ preps?: Record<string, Prep>; /** رأس المذكرة المشترك */ desk?: { school: string; teacher: string; cls: string }
  /** أساتذته المفضلون */ profs?: string[]
  /** تصميم التطبيق كما اختاره */ look?: Look
  /** أعداده في الأوراق الحية، بصيغة الرابط */ live?: Record<string, string>
}
const KEY = 'majal:v1'
const init: State = { stream: 'SE', examDate: '2027-06-07', done: {}, quiz: {}, ex: {}, labs: {}, cards: {}, vids: {}, marks: {}, exams: [] }
let state: State = init
try { state = { ...init, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { /* التخزين غير متاح: نواصل دون حفظ */ }
const subs = new Set<() => void>()
export function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* مثل ما سبق */ }
  subs.forEach((f) => f())
}
/** نسخة من التقدم في ملف، لمن لا حساب له: ينقله إلى هاتف آخر أو يحفظه قبل مسح المتصفح */
export const backup = () => JSON.stringify({ app: 'massar', v: 1, at: day(), data: { ...synced(state), free: undefined } })
/** يدمج النسخة مع ما في الجهاز، ولا يمحو شيئا. false: الملف ليس نسخة من التطبيق */
export function restore(text: string) {
  let o: { app?: string; data?: unknown }; try { o = JSON.parse(text) } catch { return false }
  if (o?.app !== 'massar' || !o.data) return false
  set((s) => merge(synced(s), { ...tidy(o.data), free: undefined })); return true
}
export const get = () => state
/** ما بقي تقريبا من ذاكرة المتصفح لهذا التطبيق، بالحروف */
export const room = () => { try { return 5_100_000 - (localStorage.getItem(KEY)?.length ?? 0) } catch { return 0 } }
export const watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useStore = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state)

export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return day(d) }
export function daysTo(iso: string) {
  const [y, m, d] = iso.split('-').map(Number), n = new Date()
  return Math.round((new Date(y, m - 1, d).getTime() - new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime()) / 864e5)
}
/** صناديق لايتنر: 1، 2، 4، 8، 16 يوما */
export const nextCard = (c: Card | undefined, ok: boolean): Card => {
  const box = ok ? Math.min(5, (c?.box ?? 0) + 1) : 1
  return { box, due: ok ? addDays(2 ** (box - 1)) : day() }
}

/** سؤال أخطأ فيه يعود غدا، ثم بعد 3 أيام، ثم بعد أسبوع. بعد 3 إصابات يُعدّ مصححا */
export const FIXED = 3
export const nextErr = (e: Err | undefined, ok: boolean): Err => { const b = ok ? Math.min(FIXED, (e?.b ?? 0) + 1) : 0; return { ...(e?.w !== undefined && { w: e.w }), b, d: day(), due: addDays(b === 0 ? 1 : b === 1 ? 3 : 7) } }
const cap = <T,>(o: Record<string, T>, n: number, by: (k: string, v: T) => string) => { const xs = Object.entries(o); return xs.length <= n ? o : Object.fromEntries(xs.sort((a, b) => (by(...a) < by(...b) ? 1 : -1)).slice(0, n)) }
/** نتيجة سؤال: الخطأ يدخل الكراس، والإصابة تقدم ما كان فيه إن حل يومه. undo: ضغط على «خاطئة» ثم صحح ضغطته */
export const answered = (k: string, ok: boolean, undo = false) => set((s) => { const e = s.errs?.[k]; if (ok && undo && e?.b === 0 && e.d === day()) { const { [k]: _, ...rest } = s.errs!; return { errs: rest } } return (ok ? !e || e.b >= FIXED || e.due > day() : false) ? {} : { errs: cap({ ...s.errs, [k]: nextErr(e, ok) }, 400, (_, x) => x.d) } })
/** سبب الخطأ كما اختاره التلميذ */
export const because = (k: string, w: number) => set((s) => (s.errs?.[k] ? { errs: { ...s.errs, [k]: { ...s.errs[k], w } } } : {}))
/** يسجل عملا في يوم الدراسة */
export const studied = (k: keyof Day, n = 1) => set((s) => { const t = day(), d = s.days?.[t] ?? {}; return { days: cap({ ...s.days, [t]: { ...d, [k]: (d[k] ?? 0) + n } }, 150, (x) => x) } })

/** ما يُحفظ في الحساب وينتقل بين الأجهزة */
const SYNC = ['stream', 'examDate', 'done', 'quiz', 'ex', 'labs', 'cards', 'vids', 'marks', 'exams', 'free', 'errs', 'days'] as const
export type Synced = Pick<State, (typeof SYNC)[number]>
export const synced = (s: State): Synced => Object.fromEntries(SYNC.map((k) => [k, s[k]])) as unknown as Synced
/** بيانات وصلت من الخادم: نقبل الأشكال المعروفة فقط، حتى لا يعطل ملف تالف صفحة التلميذ أو أستاذه */
export function tidy(v: unknown): Partial<Synced> {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>, out: Record<string, unknown> = {}
  const rec = (k: string, f: (x: any) => unknown) => { const r = o[k]; out[k] = r && typeof r === 'object' && !Array.isArray(r) ? Object.fromEntries(Object.entries(r).flatMap(([i, x]) => { const y = f(x); return y === undefined ? [] : [[i, y]] })) : {} }
  const num = (x: unknown, max: number) => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= max, date = (x: unknown) => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x)
  for (const k of ['done', 'ex', 'labs', 'vids']) rec(k, (x) => (x ? 1 : undefined))
  rec('quiz', (x) => (num(x, 100) ? x : undefined)); rec('cards', (x) => (x && num(x.box, 5) && date(x.due) ? { box: x.box, due: x.due } : undefined))
  rec('marks', (x) => (x && num(x.m, 1) && date(x.d) ? { m: x.m, d: x.d, ...(num(x.t, 1e6) && { t: x.t }) } : undefined))
  rec('errs', (x) => (x && num(x.b, FIXED) && date(x.due) && date(x.d) ? { b: x.b, due: x.due, d: x.d, ...(num(x.w, 9) && { w: x.w }) } : undefined))
  rec('days', (x) => (x && typeof x === 'object' ? Object.fromEntries(['s', 'q', 'c', 'n', 'l'].flatMap((i) => (num(x[i], 1e4) && x[i] ? [[i, x[i]]] : []))) : undefined))
  out.exams = (Array.isArray(o.exams) ? o.exams : []).filter((x) => x && num(x.m, 20) && num(x.t, 1e4) && num(x.s, 1e14) && date(x.d)).map(({ d, m, t, s }) => ({ d, m, t, s }))
  if (['SE', 'M', 'TM'].includes(o.stream as string)) out.stream = o.stream
  if (date(o.examDate)) out.examDate = o.examDate
  const f = o.free as Free | undefined
  if (f && date(f.d) && Array.isArray(f.k)) out.free = { d: f.d, k: f.k.filter((x) => typeof x === 'string' && /^(ex|app|idea)-[a-z0-9-]{1,60}$/.test(x)).slice(0, 8), t: String(f.t ?? '').slice(0, 120) }
  return out as Partial<Synced>
}
/** دمج جهازين: لا يضيع درس منجز ولا علامة */
export function merge(a: Synced, b: Partial<Synced>): Synced {
  const best = <T,>(x: Record<string, T>, y: Record<string, T> = {}, f: (p: T, q: T) => T) => { const o = { ...y, ...x }; for (const k in o) if (k in x && k in y) o[k] = f(x[k], y[k]); return o }
  const one = (x: Record<string, 1>, y?: Record<string, 1>) => ({ ...y, ...x })
  // مجاني اليوم من جهازين: يُحسب ما فُتح في كليهما
  const f = a.free, g = b.free, free = !f || !g ? (f ?? g) : f.d === g.d ? { ...f, k: [...new Set([...f.k, ...g.k])] } : f.d > g.d ? f : g
  const most = (p: Day, q: Day): Day => ({ ...p, ...Object.fromEntries((Object.keys(q) as (keyof Day)[]).map((i) => [i, Math.max(p[i] ?? 0, q[i]!)])) })
  return { free, errs: best(a.errs ?? {}, b.errs, (p, q) => (p.d === q.d ? (p.b >= q.b ? p : q) : p.d > q.d ? p : q)), days: best(a.days ?? {}, b.days, most), stream: b.stream ?? a.stream, examDate: b.examDate ?? a.examDate, done: one(a.done, b.done), ex: one(a.ex, b.ex), labs: one(a.labs, b.labs), vids: one(a.vids, b.vids), quiz: best(a.quiz, b.quiz, Math.max), marks: best(a.marks, b.marks, (p, q) => (p.d === q.d ? (p.m >= q.m ? p : q) : p.d > q.d ? p : q)), cards: best(a.cards, b.cards, (p, q) => (p.due >= q.due ? p : q)), exams: [...new Map([...(b.exams ?? []), ...a.exams].map((e) => [e.s, e])).values()].sort((x, y) => x.s - y.s).slice(-40) }
}
export const reset = () => set({ ...init, exam: undefined, sheet: undefined, papers: undefined, mine: undefined, edit: undefined, sims: undefined, preps: undefined, desk: undefined, profs: undefined, live: undefined, plan: undefined, name: undefined, role: undefined, owner: undefined, free: undefined, errs: undefined, days: undefined, sub: undefined, demo: undefined, tried: undefined, seen: 1 })
