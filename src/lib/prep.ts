/** تحضير الدروس: مذكرة كاملة من محتوى الدرس نفسه، موزعة على وقت الحصة، وكل سطر فيها قابل للتعديل */
import raw from '../content/prep.md?raw'
import type { Stream } from '../content/units'
import { EXERCISES, type Block, type Exercise, type Lesson } from './content'
import { share, solve } from './maker'

export interface Ref { goals: string[]; prior: string[]; ask: string; ans: string }
export const REFS: Record<string, Ref> = {}
for (const part of raw.split(/^# /m).slice(1)) {
  const [id, ...ls] = part.trim().split('\n'), of = (c: string) => ls.filter((l) => l.startsWith(c + ' ')).map((l) => l.slice(2).trim())
  REFS[id.trim()] = { goals: of('-'), prior: of('='), ask: of('?')[0] ?? '', ans: of('+')[0] ?? '' }
}
export interface Prep { min: number; /** أقسام الدرس المختارة، بترتيبها */ heads?: number[]; ex?: string; home?: string; /** محاكاة الأستاذ */ sim?: string; date: string; /** ما عدله الأستاذ بيده */ text: Record<string, string> }
export const DUR: [number, string][] = [[60, 'ساعة'], [90, 'ساعة ونصف'], [120, 'ساعتان']]
export interface Sect { i: number; title: string; blocks: Block[]; w: number }
const plain = (s: string) => s.replace(/\$[^$]*\$/g, 'xxxx').replace(/\*\*/g, '')
const size = (bs: Block[]): number => bs.reduce((a, b) => a + (b.t === 'math' ? 45 : b.t === 'ul' || b.t === 'ol' ? b.items.reduce((x, y) => x + plain(y).length, 0) : b.t === 'table' ? 30 * b.rows.length : b.t === 'demo' ? 60 + size(b.blocks) : b.t === 'laws' ? b.laws.reduce((x, l) => x + 40 + size(l.blocks), 0) : b.t === 'figs' ? 90 * b.figs.length : b.t === 'app' ? 160 + size(b.blocks) : b.t === 'legend' ? 0 : 's' in b ? plain(b.s).length : 0), 0)
/** أقسام الدرس كما في ورقته */
export function sections(l: Lesson): Sect[] {
  const out: Sect[] = []
  l.blocks.forEach((b, i) => { if (b.t === 'h') out.push({ i, title: b.s.replace(/^(\d+|[IVX]+)\.\s+/, ''), blocks: [], w: 0 }); else out[out.length - 1]?.blocks.push(b) })
  out.forEach((s) => (s.w = Math.max(80, size(s.blocks)))); return out
}
/** تقسيم الحصة: انطلاق، بناء، تطبيق، تقويم، خلاصة. الباقي للبناء */
export const frame = (min: number, ex: boolean) => { const r = (x: number) => Math.max(5, Math.round((min * x) / 5) * 5), start = r(0.1), quiz = r(0.08), end = 5, app = ex ? r(0.2) : 0; return { start, quiz, end, app, build: min - start - quiz - end - app } }
/** ما يكفيه الوقت من الأقسام انطلاقا من قسم معين. الشرح في القسم أطول من القراءة بنحو 1,6 مرة */
export function fit(l: Lesson, min: number, from = 0): number[] {
  const ss = sections(l), sum = ss.reduce((a, s) => a + s.w, 0), room = frame(min, true).build, out: number[] = []; let t = 0
  for (const s of ss.slice(from)) { const d = Math.max(5, (l.minutes * 1.6 * s.w) / sum); if (out.length && (t + d > room * 1.1 || (out.length + 1) * 5 > room)) break; out.push(s.i); t += d }
  return out
}
const words = (s: string) => new Set(plain(s).split(/[^\u0621-\u064a]+/).map((w) => w.replace(/^(وال|بال|لل|ال|و|ب)/, '')).filter((w) => w.length > 3))
/** تمارين الوحدة مرتبة من الأقرب إلى الدرس */
export function related(l: Lesson, stream: Stream): Exercise[] {
  const w = words([l.title, ...sections(l).map((s) => s.title)].join(' ')), t = words(l.title)
  const score = (e: Exercise) => { const x = words(e.title), y = words(e.steps.map((s) => s.q).join(' ')); return [...x].filter((k) => t.has(k)).length * 6 + [...x].filter((k) => w.has(k)).length * 2 + Math.min(4, [...y].filter((k) => t.has(k)).length) + (e.sim && e.sim === l.sim ? 1.5 : 0) - e.level * 0.4 }
  return EXERCISES.filter((e) => e.unit === l.unit && (e.streams.includes(stream) || l.extra)).map((e) => ({ e, s: score(e) })).sort((a, b) => b.s - a.s).map((x) => x.e)
}
/** الأسئلة الأولى التي يكفيها الوقت */
export function steps(e: Exercise, min: number, stream: Stream) { const per = solve(e, stream) / e.pts; let t = 0, n = 0; for (const s of e.steps) { t += s.pts * per; if (n && t > min * 1.25) break; n++ } return n }
export interface Phase { key: string; name: string; min: number; teacher: string[]; pupil: string[] }
const cut = (s: string, n = 95) => { const x = s.split(/(?<=[.؟:])\s/)[0]; return (plain(x).length <= n ? x : '').replace(/[.:]$/, '') }
/** ما يفعله الأستاذ والتلميذ في قسم، مأخوذ مما يحتويه القسم فعلا */
function acts(s: Sect): [string[], string[]] {
  const T: string[] = [], P: string[] = [], put = (a: string[], x: string) => x && a.push(x), demos = s.blocks.flatMap((b) => (b.t === 'demo' ? [b.s] : []))
  for (const b of s.blocks) {
    if (b.t === 'figs') { const c = b.figs.map((f) => cut(f.cap)).filter(Boolean).slice(0, 2); put(T, c.length ? `يعرض ${b.figs.length > 1 ? 'الرسوم' : 'الرسم'}: ${c.join('، ')}` : 'يعرض الرسم ويطلب وصفه') }
    if (b.t === 'laws') { put(T, `يكتب القانون ودلالة رموزه: ${b.laws.slice(0, 2).map((l) => l.s).join('، ')}`); put(P, 'يدون القانون ويتحقق من وحدات رموزه') }
    if (b.t === 'table') { put(T, 'يرسم الجدول فارغا على السبورة'); put(P, `يملأ الجدول: ${b.head.filter((h) => plain(h).trim()).slice(0, 4).join('، ')}`) }
    if (b.t === 'app') { put(T, `يطرح التطبيق: ${b.s}`); put(P, 'يحل التطبيق ثم يصحح مع زميله') }
    if (b.t === 'warn') put(T, `ينبه إلى خطأ شائع: ${cut(b.s, 150)}`.replace(/: $/, ''))
    if (b.t === 'tip' && P.length < 3 && cut(b.s, 110)) put(P, `يستنتج: ${cut(b.s, 110)}`)
  }
  if (demos.length) { put(T, `يبرهن على السبورة: ${demos.slice(0, 3).join('، ')}`); put(P, 'يتابع البرهان ويقترح الخطوة الموالية') }
  if (!T.length || T.every((x) => x.startsWith('ينبه'))) { const p = s.blocks.find((b) => b.t === 'p'), li = s.blocks.find((b) => b.t === 'ul' || b.t === 'ol'); T.unshift(p && 's' in p && cut(p.s, 130) ? `يشرح: ${cut(p.s, 130)}` : li && 'items' in li ? `يناقش مع التلاميذ النقاط الـ${li.items.length} لهذا القسم` : 'يناقش الفكرة انطلاقا من أمثلة التلاميذ') }
  if (!P.length) { const m = s.blocks.find((b) => b.t === 'math'); put(P, m && 's' in m && m.s.length < 70 ? `يدون العلاقة: $${m.s}$` : 'يصوغ الخلاصة بلغته ويدونها') }
  return [[...new Set(T)].slice(0, 4), [...new Set(P)].slice(0, 4)]
}
export interface Plan { phases: Phase[]; heads: Sect[]; left: Sect[]; /** الأقسام أكثر مما يسعه الوقت */ tight: number; quiz: Lesson['quiz']; app?: Exercise; n: number }
export function plan(l: Lesson, o: { min: number; heads?: number[]; ex?: string; sim?: string }, stream: Stream): Plan {
  const all = sections(l), on = o.heads ?? fit(l, o.min), heads = all.filter((s) => on.includes(s.i)), app = o.ex === '' ? undefined : (EXERCISES.find((e) => e.id === o.ex) ?? related(l, stream)[0]), f = frame(o.min, !!app), slots = Math.floor(f.build / 5), ref = REFS[l.id]
  const ds = heads.length && heads.length <= slots ? share(heads.map((h) => h.w), slots).map((x) => x * 5) : heads.map(() => 5), quiz = l.quiz.slice(0, f.quiz >= 10 ? 4 : 3), n = app ? steps(app, f.app, stream) : 0
  const lab = o.sim ? `يشغل محاكاته: ${o.sim}` : l.sim ? 'يشغل المختبر ثلاثي الأبعاد ويطلب من التلاميذ توقع ما سيحدث قبل تغيير القيم' : ''
  return { heads, left: all.filter((s) => !on.includes(s.i)), tight: Math.max(0, heads.length - slots), quiz, app, n, phases: [
    { key: 'start', name: 'وضعية الانطلاق', min: f.start, teacher: ['يذكّر بالمكتسبات القبلية بسؤالين سريعين', `يطرح السؤال: ${ref.ask}`], pupil: ['يجيب ويقدم فرضيته', 'يناقش فرضيات زملائه'] },
    ...heads.map((h, i) => { const [t, p] = acts(h); return { key: `h${h.i}`, name: h.title, min: ds[i], teacher: i === 0 && lab ? [lab, ...t].slice(0, 5) : t, pupil: i === 0 && lab ? ['يلاحظ، يسجل القيم، ويقارن بتوقعه', ...p].slice(0, 5) : p } }),
    ...(app ? [{ key: 'app', name: 'التطبيق', min: f.app, teacher: [`يقترح التمرين: ${app.title}${n < app.steps.length ? n === 1 ? ' (السؤال الأول)' : ` (الأسئلة 1 إلى ${n})` : ''}`, 'يراقب المحاولات ويوجه دون أن يعطي الحل'], pupil: ['يحاول وحده، ثم يصحح على السبورة'] }] : []),
    { key: 'quiz', name: 'التقويم', min: f.quiz, teacher: [`يطرح ${quiz.length} أسئلة سريعة ويرصد نسبة الإجابات الصحيحة`], pupil: ['يجيب فرديا على ورقة أو برفع اليد'] },
    { key: 'end', name: 'الخلاصة', min: f.end, teacher: ['يطلب من تلميذ أن يلخص الدرس في ثلاث جمل', 'يحدد الواجب المنزلي'], pupil: ['يلخص ويدون الواجب'] },
  ] }
}
/** ما يبقى على السبورة: القوانين والعلاقات الأساسية لكل قسم */
export function board(h: Sect): Block[] {
  const laws = h.blocks.filter((b) => b.t === 'laws'), math = h.blocks.filter((b) => b.t === 'math'), tip = h.blocks.find((b) => b.t === 'tip'), li = h.blocks.find((b) => b.t === 'ul' || b.t === 'ol'), p = h.blocks.find((b) => b.t === 'p' && !b.s.trim().endsWith(':'))
  const out: Block[] = laws.length ? laws.map((b) => (b.t === 'laws' ? { t: 'laws' as const, laws: b.laws.map((l) => ({ s: l.s, blocks: l.blocks.filter((x) => x.t !== 'legend').slice(0, 2) })) } : b)) : math.slice(-2)
  if (!out.length) { const d = h.blocks.flatMap((b) => (b.t === 'demo' ? [b] : [])).slice(0, 3), t = h.blocks.find((b) => b.t === 'table'), f = h.blocks.flatMap((b) => (b.t === 'figs' ? b.figs : []))
    if (d.length) for (const x of d) { const m = x.blocks.filter((b) => b.t === 'math').pop(); out.push({ t: 'p', s: `${x.s}:` }, ...(m ? [m] : [])) }
    else if (t) out.push(t)
    else if (li && 'items' in li) out.push({ ...li, items: li.items.slice(0, 4) })
    else if (p) out.push(p)
    else if (f.length) out.push({ t: 'ul', items: f.map((x) => `رسم: ${x.cap}`) }) }
  if (tip && out.length < 3) out.push(tip); return out
}
export const tools = (l: Lesson, sim?: string) => ['السبورة وجهاز العرض', ...(sim ? [`محاكاة الأستاذ: ${sim}`] : []), ...(l.sim ? ['المختبر ثلاثي الأبعاد في التطبيق'] : []), 'ورقة الدرس من التطبيق']
