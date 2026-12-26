/** محاكاة ينشئها الأستاذ: من مختبر جاهز بقيمه وأسئلته، أو من معادلاته الخاصة */
import { sim } from '../sims/defs'
import { defaults, type Chart, type P, type Readout, type SimDef } from '../sims/types'
import { badName, compile, type Fun } from './expr'
import { fmt, nz } from './format'

export interface OwnParam { k: string; n: string; u: string; min: number; max: number; def: number; /** يغيّره التلميذ */ open: boolean }
export interface OwnY { s: string; n: string; u: string; e: string }
export interface OwnQ { q: string; /** الجواب المشروح */ a: string; /** جواب عددي يُصحَّح تلقائيا */ v?: number; u?: string }
export interface Own {
  id: string; title: string; text: string; kind: 'lab' | 'move' | 'vals'; unit: number
  /** من مختبر جاهز */ lab?: string; start?: P; open?: string[]; /** الطبقات الظاهرة */ show?: string[]; reads: boolean; charts: boolean
  /** من معادلات */ ps: OwnParam[]; tu: string; T: string; pos: [string, string, string]; lu: string; ys: OwnY[]
  qs: OwnQ[]; at: number
}
export const CAP = 40, TU = ['s', 'ms', 'min', 'h', 'jour', 'an']
const p = (k: string, n: string, u: string, min: number, max: number, def: number, open = true): OwnParam => ({ k, n, u, min, max, def, open })
type Tpl = Omit<Own, 'id' | 'at'>
const base: Tpl = { title: '', text: '', kind: 'move', unit: 2, reads: true, charts: true, ps: [], tu: 's', T: '5', pos: ['', '', ''], lu: 'm', ys: [], qs: [] }
/** قوالب جاهزة: كل واحد يعمل فورا، ثم يغيره الأستاذ كما يريد */
export const TEMPLATES: { key: string; name: string; hint: string; own: Tpl }[] = [
  { key: 'throw', name: 'قذيفة', hint: 'x(t) و y(t)', own: { ...base, title: 'قذيفة من ارتفاع h', text: 'غيّر زاوية القذف وراقب المدى والذروة.', ps: [p('v0', 'السرعة الابتدائية', 'm/s', 2, 30, 12), p('a', 'زاوية القذف', '°', 0, 85, 45), p('h', 'ارتفاع القذف', 'm', 0, 10, 1), p('g', 'شدة الجاذبية', 'm/s²', 1.6, 10, 9.8, false)], T: '(v0*sin(a)+sqrt((v0*sin(a))^2+2*g*h))/g', pos: ['v0*cos(a)*t', 'h+v0*sin(a)*t-g*t^2/2', ''], qs: [{ q: 'ضع $h=0$ و $v_0=20\\,\\mathrm{m/s}$ و $\\alpha=45^\\circ$. ما المدى بالمتر؟', a: 'المدى $\\dfrac{v_0^2\\sin2\\alpha}{g}=\\dfrac{400}{9,8}=40,8\\,\\mathrm m$.', v: 40.8, u: 'm' }, { q: 'أي زاوية تعطي أكبر مدى عندما يكون $h=0$؟', a: 'الزاوية $45^\\circ$، لأن $\\sin2\\alpha$ يكون أعظميا.', v: 45, u: '°' }] } },
  { key: 'spring', name: 'نواس مرن', hint: 'x = X cos(ωt)', own: { ...base, unit: 7, title: 'كتلة مشدودة إلى نابض', text: 'قارن الدور عندما تتغير الكتلة، ثم عندما تتغير السعة.', ps: [p('X', 'السعة', 'm', 0.02, 0.2, 0.1), p('k', 'ثابت الصلابة', 'N/m', 5, 100, 20), p('m', 'الكتلة', 'kg', 0.05, 1, 0.2)], T: '4*2*pi*sqrt(m/k)', pos: ['X*cos(sqrt(k/m)*t)', '', ''], qs: [{ q: 'ضاعف السعة $X$. ماذا يحدث للدور؟', a: 'لا يتغير: $T_0=2\\pi\\sqrt{m/k}$ لا يتعلق بالسعة.' }, { q: 'احسب الدور الذاتي من أجل $m=0,2\\,\\mathrm{kg}$ و $k=20\\,\\mathrm{N/m}$.', a: '$T_0=2\\pi\\sqrt{0,2/20}=0,628\\,\\mathrm s$.', v: 0.628, u: 's' }] } },
  { key: 'orbit', name: 'قمر في مدار دائري', hint: 'x(t) و z(t)', own: { ...base, title: 'حركة دائرية منتظمة', text: 'السرعة ثابتة القيمة، والتسارع يتجه دائما نحو المركز.', ps: [p('r', 'نصف القطر', 'm', 0.5, 5, 2), p('T0', 'الدور', 's', 1, 20, 6)], T: '2*T0', pos: ['r*cos(2*pi*t/T0)', '', 'r*sin(2*pi*t/T0)'], qs: [{ q: 'احسب السرعة من أجل $r=2\\,\\mathrm m$ و $T_0=6\\,\\mathrm s$.', a: '$v=\\dfrac{2\\pi r}{T_0}=2,09\\,\\mathrm{m/s}$.', v: 2.09, u: 'm/s' }] } },
  { key: 'drag', name: 'سقوط باحتكاك', hint: 'سرعة حدية', own: { ...base, title: 'سقوط كرية في سائل', text: 'تزداد السرعة ثم تثبت عند السرعة الحدية.', ps: [p('H', 'الارتفاع الابتدائي', 'm', 0.5, 5, 2), p('vl', 'السرعة الحدية', 'm/s', 0.1, 2, 0.5), p('τ', 'الزمن المميز', 's', 0.05, 1, 0.4)], T: '6*τ', pos: ['', 'H-vl*(t-τ*(1-exp(-t/τ)))', ''], qs: [{ q: 'من منحنى السرعة: كم تبلغ السرعة عند $t=\\tau$ من أجل $v_{lim}=0,5\\,\\mathrm{m/s}$؟', a: '$v(\\tau)=0,63\\,v_{lim}=0,32\\,\\mathrm{m/s}$ نحو الأسفل.', v: 0.316, u: 'm/s' }] } },
  { key: 'rc', name: 'شحن مكثفة', hint: 'uC و uR', own: { ...base, kind: 'vals', unit: 3, title: 'شحن مكثفة عبر ناقل أومي', text: 'التوتران يتغيران ومجموعهما ثابت ويساوي E.', ps: [p('E', 'توتر المولد', 'V', 1, 12, 6), p('R', 'المقاومة', 'kΩ', 1, 50, 10), p('C', 'السعة', 'µF', 1, 200, 100)], tu: 'ms', T: '6*R*C', ys: [{ s: 'uC', n: 'توتر المكثفة', u: 'V', e: 'E*(1-exp(-t/(R*C)))' }, { s: 'uR', n: 'توتر الناقل الأومي', u: 'V', e: 'E*exp(-t/(R*C))' }], qs: [{ q: 'احسب ثابت الزمن بالميلي ثانية من أجل $R=10\\,\\mathrm{k\\Omega}$ و $C=100\\,\\mathrm{\\mu F}$.', a: '$\\tau=RC=10^4\\times10^{-4}=1\\,\\mathrm s=1000\\,\\mathrm{ms}$.', v: 1000, u: 'ms' }, { q: 'ما قيمة $u_C+u_R$ في كل لحظة؟', a: 'تساوي $E$ دائما: قانون جمع التوترات.' }] } },
  { key: 'decay', name: 'تفكك إشعاعي', hint: 'N و N₀−N', own: { ...base, kind: 'vals', unit: 5, title: 'تناقص عدد الأنوية', text: 'بعد كل زمن نصف عمر يبقى النصف.', ps: [p('N0', 'عدد الأنوية الابتدائي', '', 100, 1000, 800), p('T0', 'زمن نصف العمر', 'jour', 1, 30, 8)], tu: 'jour', T: '5*T0', ys: [{ s: 'N', n: 'أنوية الأب الباقية', u: '', e: 'N0*2^(-t/T0)' }, { s: 'Nd', n: 'أنوية الابن', u: '', e: 'N0*(1-2^(-t/T0))' }], qs: [{ q: 'كم نواة تبقى بعد ثلاثة أزمنة نصف عمر من أجل $N_0=800$؟', a: '$N=\\dfrac{800}{2^3}=100$ نواة.', v: 100 }] } },
]
export const blank = (kind: Own['kind']): Tpl => ({ ...base, kind, title: 'محاكاتي', ...(kind === 'vals' ? { ps: [p('A', 'القيمة الابتدائية', '', 1, 10, 5)], ys: [{ s: 'y', n: 'المقدار', u: '', e: 'A*exp(-t)' }] } : { ps: [p('v', 'السرعة', 'm/s', 1, 10, 2)], pos: ['v*t', '', ''] }) })
export const fromLab = (d: SimDef): Tpl => ({ ...base, kind: 'lab', lab: d.id, unit: d.unit, title: d.title, text: d.blurb, start: defaults(d), open: d.params.map((x) => x.key), show: d.layers.filter((x) => x.def).map((x) => x.key), qs: d.tasks.slice(0, 2).map((x) => ({ q: `${x.do} ماذا تلاحظ؟`, a: x.see })) })
export const newId = (t = Date.now()) => 's' + t.toString(36) + Math.floor(Math.random() * 1296).toString(36)

/** الزوايا تُكتب بالدرجات في الجدول وتُحسب بالراديان */
const rad = (o: Own) => o.ps.filter((x) => x.u === '°').map((x) => x.k)
export interface Model { at(p: P, t: number): [number, number, number]; vals: Fun[]; T(p: P): number; ys: OwnY[]; o: Own }
export interface Trouble { where: string; msg: string }
/** يترجم المعادلات ويجرّبها على القيم الابتدائية والحدود. المشاكل تُعرض بجانب خانتها */
export function check(o: Own): { m?: Model; bad: Trouble[] } {
  const bad: Trouble[] = [], names = o.ps.map((x) => x.k)
  if (!o.title.trim()) bad.push({ where: 'title', msg: 'اكتب عنوانا' })
  if (o.kind === 'lab') { if (!sim(o.lab ?? '')) bad.push({ where: 'lab', msg: 'المختبر غير موجود' }); return { bad } }
  o.ps.forEach((x, i) => { const e = badName(x.k, names.filter((_, j) => j < i)) || (![x.min, x.max, x.def].every(Number.isFinite) ? 'اكتب أعدادا' : x.min >= x.max ? 'الأدنى أصغر من الأقصى' : x.def < x.min || x.def > x.max ? 'القيمة خارج المجال' : ''); if (e) bad.push({ where: `p${i}`, msg: e }) })
  const deg = rad(o), comp = (src: string, where: string): Fun | undefined => { try { return compile(src, names) } catch (e) { bad.push({ where, msg: (e as Error).message }); return undefined } }
  const env = (q: P, t: number) => { const v: P = { t }; for (const k of names) v[k] = deg.includes(k) ? (q[k] * Math.PI) / 180 : q[k]; return v }
  const T = comp(o.T, 'T'), pos = o.kind === 'move' ? o.pos.map((e, i) => (e.trim() ? comp(e, `pos${i}`) : () => 0)) : [], ys = o.kind === 'vals' ? o.ys.map((y, i) => comp(y.e, `y${i}`)) : []
  if (o.kind === 'move' && !o.pos.some((e) => e.trim())) bad.push({ where: 'pos0', msg: 'اكتب معادلة واحدة على الأقل' })
  if (o.kind === 'vals' && !o.ys.length) bad.push({ where: 'ys', msg: 'أضف مقدارا واحدا على الأقل' })
  if (bad.length) return { bad }
  const num = (f: Fun, q: P, t: number) => { const v = f(env(q, t)); return Number.isFinite(v) ? v : 0 }
  const m: Model = { o, ys: o.ys, T: (q) => { const v = num(T!, q, 0); return v > 0 ? v : 1e-6 }, at: (q, t) => pos.map((f) => num(f!, q, t)) as [number, number, number], vals: ys.map((f) => (v: P) => num(f!, v, v.t)) }
  // تجربة: قيمة غير معرفة عند القيم الابتدائية خطأ حقيقي، أما عند الحدود فنعوضها بصفر
  const q0 = Object.fromEntries(o.ps.map((x) => [x.k, x.def])), d = T!(env(q0, 0))
  if (!(Number.isFinite(d) && d > 0)) return { bad: [{ where: 'T', msg: 'المدة يجب أن تكون عددا موجبا' }] }
  const test = (fs: (Fun | undefined)[], w: string) => fs.forEach((f, i) => { for (let j = 0; j <= 20; j++) if (!Number.isFinite(f!(env(q0, (d * j) / 20)))) { bad.push({ where: w + i, msg: `لا قيمة لها عند t = ${fmt((d * j) / 20)}` }); return } })
  test(pos, 'pos'); test(ys, 'y'); if (bad.length) return { bad }
  return { m, bad }
}
/** المشتقان العدديان: السرعة والتسارع */
export function motion(m: Model, q: P, t: number, T = m.T(q)) {
  const h = T * 3e-4, c = Math.max(h, Math.min(T - h, t)), a = m.at(q, c - h), b = m.at(q, c), d = m.at(q, c + h)
  return { r: m.at(q, t), v: b.map((_, i) => (d[i] - a[i]) / (2 * h)) as [number, number, number], a: b.map((_, i) => (d[i] - 2 * b[i] + a[i]) / (h * h)) as [number, number, number] }
}
const nice = (d: number) => { const e = 10 ** Math.floor(Math.log10(d / 100)), f = d / 100 / e; return e * (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) }
/** v0 تُكتب v₀ على الشاشة */
const low = (k: string) => k.replace(/(?<=\D)\d+$/, (d) => [...d].map((c) => '₀₁₂₃₄₅₆₇₈₉'[+c]).join(''))
const AX = ['x', 'y', 'z'], NAME = ['الفاصلة', 'الارتفاع', 'العمق']
/** يحول المحاكاة إلى مختبر عادي: نفس المشهد والقراءات والمنحنيات */
export function defOf(o: Own): SimDef | null {
  if (o.kind === 'lab') return sim(o.lab ?? '') ?? null
  const { m } = check(o); if (!m) return null
  const ps = o.ps.map((x) => ({ key: x.k, label: x.n || x.k, sym: low(x.k), unit: x.u, min: x.min, max: x.max, step: nice(x.max - x.min), def: x.def })), on = o.pos.flatMap((e, i) => (o.kind === 'move' && e.trim() ? [i] : []))
  const vu = `${o.lu}/${o.tu}`, au = `${o.lu}/${o.tu}²`, tl = { sym: 't', unit: o.tu, max: (q: P) => m.T(q), seconds: 7, loop: true }, X = (q: P) => ({ sym: 't', unit: o.tu, max: m.T(q) })
  const color = (i: number) => ((i % 3) + 1) as 1 | 2 | 3
  const env = (q: P, t: number) => { const v: P = { t }, deg = rad(o); for (const x of o.ps) v[x.k] = deg.includes(x.k) ? (q[x.k] * Math.PI) / 180 : q[x.k]; return v }
  const readouts = (q: P, t: number): Readout[] => o.kind === 'vals' ? o.ys.map((y, i) => ({ label: y.n || y.s, sym: y.s, value: fmt(m.vals[i](env(q, t))), unit: y.u, hot: !i }))
    : (() => { const T = m.T(q), k = motion(m, q, t, T), v = Math.hypot(...k.v), a = Math.hypot(...k.a), big = Math.max(...[0, 0.25, 0.5, 0.75, 1].map((u) => Math.hypot(...motion(m, q, u * T, T).v))); return [...on.map((i) => ({ label: NAME[i], sym: AX[i], value: fmt(nz(k.r[i], 1)), unit: o.lu })), { label: 'السرعة', sym: 'v', value: fmt(nz(v, big)), unit: vu, hot: true }, { label: 'التسارع', sym: 'a', value: fmt(a < (big / T) * 1e-5 ? 0 : a), unit: au }] })()
  const charts = (q: P): Chart[] => {
    if (o.kind === 'vals') { const us = [...new Set(o.ys.map((y) => y.u))]; return us.map((u) => { const g = o.ys.map((y, i) => ({ y, i })).filter((z) => z.y.u === u); return { id: `y-${u}`, title: `${g.map((z) => z.y.s).join('، ')} بدلالة الزمن`, x: X(q), y: { sym: g.map((z) => z.y.s).join(', '), unit: u }, series: g.map((z) => ({ name: z.y.n || z.y.s, sym: z.y.s, color: color(z.i), f: (t: number) => m.vals[z.i](env(q, t)) })) } }) }
    const T = m.T(q), out: Chart[] = [{ id: 'pos', title: 'الموضع', x: X(q), y: { sym: on.map((i) => AX[i]).join(', '), unit: o.lu }, series: on.map((i, j) => ({ name: NAME[i], sym: AX[i], color: color(j), f: (t: number) => m.at(q, t)[i] })) },
      { id: 'vel', title: 'السرعة', x: X(q), y: { sym: 'v', unit: vu }, series: on.length === 1 ? [{ name: 'السرعة', sym: `v${AX[on[0]]}`, color: 1, f: (t) => motion(m, q, t, T).v[on[0]] }] : [{ name: 'قيمة السرعة', sym: 'v', color: 1, f: (t) => Math.hypot(...motion(m, q, t, T).v) }] }]
    return out
  }
  return { id: `own-${o.id}`, unit: o.unit, title: o.title, fr: '', blurb: o.text, params: ps, timeline: tl, readouts, charts, tasks: [], camera: o.kind === 'vals' ? { pos: [2.6, 4, 9.6], look: [0, 1.9, 0] } : { pos: [2.4, 4.2, 10], look: [0, 1.9, 0] },
    layers: o.kind === 'vals' ? [{ key: 'tags', label: 'التسميات', def: true }] : [{ key: 'path', label: 'المسار', def: true }, { key: 'dots', label: 'مواضع متتالية', def: true }, { key: 'v', label: 'شعاع السرعة', def: true }, { key: 'a', label: 'شعاع التسارع', def: false }, { key: 'tags', label: 'التسميات', def: true }],
    scene: async () => { const s = await import('../three/own'); return o.kind === 'vals' ? s.columns(m, (q, t) => env(q, t)) : s.moving(m) } }
}
/** ما يفتحه التلميذ: القيم الابتدائية والمقادير التي يغيرها */
export const startOf = (o: Own): P => (o.kind === 'lab' ? { ...o.start } : Object.fromEntries(o.ps.map((x) => [x.k, x.def])))
export const opens = (o: Own, k: string) => (o.kind === 'lab' ? !!o.open?.includes(k) : !!o.ps.find((x) => x.k === k)?.open)
export const layersOf = (o: Own, d: SimDef) => Object.fromEntries(d.layers.map((l) => [l.key, o.show ? o.show.includes(l.key) : l.def]))
/** جواب عددي: نقبل فرق 2 في المئة */
export const right = (q: OwnQ, s: string) => { const x = parseFloat(s.replace(',', '.').replace('−', '-')); return q.v !== undefined && Number.isFinite(x) && Math.abs(x - q.v) <= Math.max(Math.abs(q.v) * 0.02, 1e-9) }

/* المشاركة: المحاكاة كلها داخل الرابط، دون خادم */
const b64 = (s: string) => { let r = ''; for (const c of new TextEncoder().encode(s)) r += String.fromCharCode(c); return btoa(r).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
export const pack = (o: Own) => { const { id: _, at: __, ...x } = o; return 'c' + b64(JSON.stringify(x.kind === 'lab' ? { ...x, ps: [], ys: [] } : { ...x, lab: undefined, start: undefined })) }
/** قراءة رابط وصل من شخص آخر: لا نثق بشيء، نقبل الأشكال المعروفة وحدها */
export function unpack(code: string): Own | null {
  try {
    const c = code.trim().replace(/^.*#sim\//, ''); if (!/^c[\w-]{20,24000}$/.test(c)) return null
    return clean(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(c.slice(1).replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0)))), 'link')
  } catch { return null }
}
export function clean(v: unknown, id: string): Own | null {
  const x = (v && typeof v === 'object' ? v : {}) as Record<string, any>, str = (s: unknown, n: number) => (typeof s === 'string' ? s.slice(0, n) : ''), num = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? n : 0), list = (a: unknown, n: number): any[] => (Array.isArray(a) ? a.filter((y) => y && typeof y === 'object').slice(0, n) : [])
  if (!['lab', 'move', 'vals'].includes(x.kind)) return null
  const d = x.kind === 'lab' ? sim(str(x.lab, 30)) : undefined; if (x.kind === 'lab' && !d) return null
  const o: Own = { ...base, id, at: 0, kind: x.kind, title: str(x.title, 90), text: str(x.text, 900), unit: Math.min(7, Math.max(1, Math.round(num(x.unit)) || 1)), reads: x.reads !== false, charts: x.charts !== false, tu: TU.includes(x.tu) ? x.tu : 's', T: str(x.T, 300), lu: str(x.lu, 12) || 'm', pos: [0, 1, 2].map((i) => str(x.pos?.[i], 300)) as Own['pos'],
    ps: list(x.ps, 8).map((y) => ({ k: str(y.k, 5), n: str(y.n, 40), u: str(y.u, 12), min: num(y.min), max: num(y.max), def: num(y.def), open: y.open !== false })), ys: list(x.ys, 3).map((y) => ({ s: str(y.s, 6), n: str(y.n, 40), u: str(y.u, 12), e: str(y.e, 300) })),
    qs: list(x.qs, 12).map((y) => ({ q: str(y.q, 500), a: str(y.a, 700), ...(typeof y.v === 'number' && Number.isFinite(y.v) && { v: y.v, ...(str(y.u, 12) && { u: str(y.u, 12) }) }) })) }
  if (d) { const s = x.start && typeof x.start === 'object' ? x.start : {}; o.lab = d.id; o.start = Object.fromEntries(d.params.map((q) => [q.key, typeof s[q.key] === 'number' && s[q.key] >= q.min && s[q.key] <= (q.options ? q.options.length - 1 : q.max) ? s[q.key] : q.def])); o.open = d.params.map((q) => q.key).filter((k) => !Array.isArray(x.open) || x.open.includes(k))}
  const all = defOf(o)?.layers; if (all && Array.isArray(x.show)) o.show = all.map((l) => l.key).filter((k) => x.show.includes(k))
  return check(o).bad.length ? null : o
}
