/** الورقة الحية: تمرين أعداده يغيرها التلميذ أو الأستاذ، وحله وجداوله وبيانه تُحسب من جديد */
import type { ReactNode } from 'react'
import { ex, mid, num, type Check, type Step } from '../lib/num'
import type { Target } from '../lib/result'
import { rng } from '../physics'
import type { Graph } from './Plot'

export type P = Record<string, number>
/** معطى: k مفتاحه، t اسمه، s رمزه، u وحدته، v قيمته في التطبيق الأصلي، r مجاله، st خطوته، xs قيم مناسبة للأعداد الجديدة، opt اختيار من قائمة، fix ثابت لا يتغير مع «أعداد جديدة» */
export interface Par { k: string; t: string; s: string; u?: string; v: number; r: [number, number]; st: number; xs?: number[]; opt?: string[]; fix?: true }
/** سطر من الحل: خطوة محسوبة، أو جملة، أو معادلة، أو جدول أول سطر فيه رأسه */
export type Row = Step | { say: string } | { eq: string; note?: string } | { tab: string[][] }
/** سؤال وحله. النتائج الرئيسية (key) هي ما يُطلب من التلميذ كتابته */
export interface Q { q: string; a: Row[] }
export interface Out { /** معطيات تحت النص: جدول قياسات أو معادلة */ given?: Row[]; qs: Q[]; g?: Graph; /** رسم مع البيان أو بدله. ما يكشف الجواب لا يُرسم إلا مع الحل، والورقة المطبوعة بلا حل لا ترسم القوى */ pic?: (sol: boolean, paper?: boolean) => ReactNode; checks?: Check[] }
export interface Live {
  ps: Par[]
  /** النص، وفيه {k} مكان كل معطى: رمزه وقيمته ووحدته، و{k!} القيمة والوحدة فقط */
  say: string | ((p: P) => string)
  /** رسالة حين لا يكون للقيم معنى فيزيائي أو يفقد السؤال فائدته */
  ok?: (p: P) => string | false | undefined
  do: (p: P) => Out
}
export type Lives = Record<string, Live>

// ---- كتابة مختصرة ----
/** أربعة أرقام معنوية في التعويض، وثلاثة في النتيجة */
export const n4 = (v: number) => mid(v, 4)
export { ex }
/** عدد ثابت الفواصل: عمود قياسات */
export const fx = (v: number, d = 2) => v.toFixed(d).replace('.', ',')
export const par = (k: string, t: string, s: string, u: string, v: number, r: [number, number], st: number, xs?: number[], o: Partial<Par> = {}): Par => ({ k, t, s, ...(u && { u }), v, r, st, ...(xs && { xs }), ...o })
export const pick = (k: string, t: string, opt: string[], v = 0): Par => ({ k, t, s: '', v, r: [0, opt.length - 1], st: 1, opt })
export const st = (t: string, f: string, n: string, v: number, u = '', o: Partial<Step> = {}): Step => ({ t, f, ...(n && { n }), v, ...(u && { u }), ...o })
/** نتيجة مطلوبة: رمزها ما قبل علامة المساواة */
export const ky = (t: string, f: string, n: string, v: number, u = '', o: Partial<Step> = {}): Step => ({ ...st(t, f, n, v, u, o), key: f.split('=')[0].trim() })
export const say = (s: string) => ({ say: s })
export const eq = (s: string, note?: string) => ({ eq: s, ...(note && { note }) })
export const tab = (...rows: string[][]) => ({ tab: rows })
/** صيغة داخل جملة */
export const $ = (s: string) => `$${s}$`
export const ion = (s: string) => `\\mathrm{${s}}`
/** عدد بين علامتي صيغة: قيمة معطاة أو نتيجة */
export const $n = (v: number, u = '') => `$${mid(v, 3)}${unit(u)}$`
export const chk = (t: string, a: [string, number], b: [string, number], u = '', o: Partial<Check> = {}): Check => ({ t, a, b, ...(u && { u }), ...o })
/** حد بمعامله: 2x، والمعامل 1 لا يُكتب */
export const co = (n: number, x: string) => (n === 1 ? x : `${n}\\,${x}`)

export const isStep = (r: Row): r is Step => 'f' in r
export const steps = (o: Out) => o.qs.flatMap((q) => q.a.filter(isStep))
export const base = (l: Live): P => Object.fromEntries(l.ps.map((x) => [x.k, x.v]))
/** ما يقبله الحقل: داخل المجال، والاختيار عدد صحيح */
export const clamp = (d: Par, v: number) => { const x = Math.max(d.r[0], Math.min(d.r[1], v)); return d.opt ? Math.round(x) : +x.toPrecision(6) }
export const snap = (d: Par, v: number) => clamp(d, +(Math.round(v / d.st) * d.st).toPrecision(10))
export const same = (a: P, b: P) => Object.keys(b).every((k) => a[k] === b[k])
/** القيم صالحة والحل كله أعداد */
export function solve(l: Live, p: P): { o: Out; bad?: undefined } | { bad: string; o?: undefined } {
  const m = l.ok?.(p); if (m) return { bad: m }
  const o = l.do(p); return steps(o).every((s) => Number.isFinite(s.v)) ? { o } : { bad: 'لا يوجد حل بهذه القيم. غيّر أحد المعطيات.' }
}
/** قيمة تشبه ما يكتبه أستاذ: من القيم المناسبة إن وُجدت، وإلا مضاعف بسيط للقيمة الأصلية */
const nice = (d: Par, r: () => number) => {
  if (d.opt) return Math.floor(r() * d.opt.length)
  if (d.fix) return d.v
  const xs = d.xs ?? [0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 2.5].map((k) => snap(d, +(d.v * k).toPrecision(2))).filter((x) => x > 0 === d.v > 0)
  return clamp(d, xs[Math.floor(r() * xs.length)])
}
/** أعداد جديدة: نفس البذرة تعطي نفس الورقة دائما */
export function fresh(l: Live, seed: number, now = base(l)): P {
  const r = rng(seed * 7919 + 17), only = l.ps.every((d) => d.opt || d.fix), keep = Object.fromEntries(l.ps.filter((d) => d.fix || (d.opt && !only)).map((d) => [d.k, now[d.k]]))
  for (let i = 0; i < 60; i++) { const p = { ...Object.fromEntries(l.ps.map((d) => [d.k, nice(d, r)])), ...keep }; if (!same(p, now) && !same(p, base(l)) && !solve(l, p).bad) return p }
  return now
}
/** الوحدة كما تكتب داخل صيغة */
export const unit = (u?: string) => (!u ? '' : /[\u0600-\u06ff]/.test(u) ? `\\ ${u.startsWith('\\') ? u : `\\text{${u}}`}` : u === '^\\circ' ? '^\\circ' : u === '\\%' ? '\\,\\%' : `\\,\\mathrm{${u}}`)
/** المطلوب عدديا في سؤال، بالوحدة التي تظهر في الحل */
export const asked = (q: Q): Target[] => q.a.filter(isStep).filter((s) => s.key).slice(0, 4).map((s) => ({ sym: s.key!, v: s.to ? s.v * s.to[0] : s.v, unit: unit(s.to?.[1] ?? s.u).replace(/^\\[, ]/, ''), ...(s.int && { whole: true as const }), ...(s.read && { graph: true as const }) }))

// ---- النص ----
export const words = (l: Live, p: P) => (typeof l.say === 'function' ? l.say(p) : l.say)
/** قطع النص: نص عادي، أو معطى. ما بين علامتي صيغة لا يُمس: فيه أقواس TeX */
export const parts = (s: string) => s.split(/(\$[^$]*\$|\{\w+!?\})/).filter(Boolean).reduce<(string | { k: string; bare: boolean })[]>((out, x) => { const m = /^\{(\w+)(!?)\}$/.exec(x), last = out.length - 1; if (m) out.push({ k: m[1], bare: !!m[2] }); else if (typeof out[last] === 'string') out[last] += x; else out.push(x); return out }, [])
export const show = (d: Par, v: number, bare = false) => (d.opt ? d.opt[v] : `$${bare || !d.s ? '' : `${d.s}=`}${ex(v)}${unit(d.u)}$`)
/** النص بأعداده، والمخفي نقاط */
export const text = (l: Live, p: P, hide: string[] = []) => parts(words(l, p)).map((x) => { if (typeof x === 'string') return x; const d = l.ps.find((y) => y.k === x.k)!; return hide.includes(x.k) ? (d.s && !d.opt ? `$${d.s}=\\dots$` : '……') : show(d, p[x.k], x.bare) }).join('')
const res = (s: Step) => { const v = s.int ? mid(s.v, 3) : num(s.v, Math.max(3, s.sig ?? 0)); return `${v}${unit(s.u)}${s.to ? `=${num(s.v * s.to[0], Math.max(3, s.sig ?? 0))}${unit(s.to[1])}` : ''}` }
/** سطور الحل بتنسيق تمارين التطبيق، لتدخل ورقة الأستاذ */
export const lines = (rs: Row[]) => rs.map((r) => (isStep(r) ? `$$ ${r.f}${r.n ? `=${r.n}` : ''}=${res(r)} $$${r.t ? ` ${r.t}` : ''}` : 'say' in r ? r.say : 'eq' in r ? `$$ ${r.eq} $$${r.note ? ` ${r.note}` : ''}` : r.tab.map((x) => `| ${x.join(' | ')} |`).join('\n'))).join('\n')

// ---- ماذا لو؟ ----
/** معطى واحد يتضاعف (أو ينقص إلى النصف) وما عداه ثابت: كيف تتغير نتيجة؟ */
export interface Ask { d: Par; to: number; up: boolean; s: Step; a: number; b: number; /** 0 يتضاعف، 1 إلى النصف، 2 ثابت، 3 غير ذلك */ k: 0 | 1 | 2 | 3 }
export const CHOICE = ['يتضاعف', 'ينقص إلى النصف', 'لا يتغير', 'يتغير بنسبة أخرى']
const near = (r: number, x: number) => Math.abs(r / x - 1) < 0.004
export function asks(l: Live, p: P): Ask[] {
  const now = solve(l, p); if (now.bad !== undefined) return []
  const ks = steps(now.o).filter((s) => s.key && s.v && !/p(H|K)|pK|\\alpha|\\theta/.test(s.key)), out: Ask[] = []
  for (const d of l.ps) {
    if (d.opt || d.fix || !p[d.k]) continue
    const hit = [2, 0.5].map((f) => ({ f, v: +(p[d.k] * f).toPrecision(6) })).find(({ v }) => v >= d.r[0] && v <= d.r[1] && !solve(l, { ...p, [d.k]: v }).bad); if (!hit) continue
    const then = steps(l.do({ ...p, [d.k]: hit.v }))
    for (const s of ks) { const y = then.find((x) => x.key === s.key && x.t === s.t); if (!y) continue; const r = y.v / s.v; out.push({ d, to: hit.v, up: hit.f === 2, s, a: s.v, b: y.v, k: near(r, 2) ? 0 : near(r, 0.5) ? 1 : near(r, 1) ? 2 : 3 }) }
  }
  return out
}

// ---- الرابط ----
/** ما يحمله رابط الأستاذ: القيم، والمعطيات المخفية، وهل الحل مخفي */
export interface Share { p: P; hide: string[]; nosol: boolean }
export const pack = (l: Live, s: Share) => [...l.ps.filter((d) => s.p[d.k] !== d.v).map((d) => `${d.k}=${s.p[d.k]}`), ...(s.hide.length ? [`hide=${s.hide.join('.')}`] : []), ...(s.nosol ? ['nosol=1'] : [])].join('&') || 'o'
export function unpack(l: Live, code = ''): Share {
  const m = new Map(code.split('&').map((x) => x.split('=') as [string, string])), p = base(l)
  for (const d of l.ps) { const v = m.has(d.k) ? Number(m.get(d.k)) : NaN; if (Number.isFinite(v)) p[d.k] = clamp(d, v) }
  return { p, hide: (m.get('hide') ?? '').split('.').filter((k) => l.ps.some((d) => d.k === k)), nosol: m.get('nosol') === '1' }
}
