/** المرافق: خطة اليوم، توزيع الوقت، ونصائح مبنية على نتائج التلميذ. حساب محض يعمل دون إنترنت */
import { STREAMS, UNITS, type Stream } from '../content/units'
import { keyed, type Exercise, type Keyed, type Question } from './blocks'
import { EXERCISES, FORMULAS, LESSONS, core, forStream, type ExMeta } from './catalog'
import { FIXED, day, daysTo, set, type Day, type Exam, type Mark, type State } from './store'

/** دقائق محجوزة في الامتحان: قراءة الموضوعين والاختيار، ثم مراجعة الورقة */
export const READ = 15, CHECK = 15
export const total = (s: Stream) => STREAMS[s].hours * 60
/** 9 دقائق لكل نقطة في 3 سا 30، و12 في 4 سا 30 */
export const perPoint = (s: Stream) => (total(s) - READ - CHECK) / 20
export const budget = (pts: number, s: Stream) => Math.max(1, Math.round(pts * perPoint(s)))
export const mmss = (sec: number) => { const s = Math.max(0, Math.round(sec)), h = Math.floor(s / 3600), p = (v: number) => String(v).padStart(2, '0'); return h ? `${h}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}` : `${p(Math.floor(s / 60))}:${p(s % 60)}` }
/** دقيقة واحدة، دقيقتان، 3 دقائق، 11 دقيقة. والمذكر: يوم واحد، يومان، 3 أيام، 11 يوما */
export const mins = (n: number) => (n < 0.5 ? 'أقل من دقيقة' : plural(n, 'دقيقة', 'دقيقتان', 'دقائق'))
export const plural = (n: number, one: string, two: string, few: string) => { const r = Math.round(n), m = r % 100, f = one.endsWith('ة'); return r === 1 ? `${one} ${f ? 'واحدة' : 'واحد'}` : r === 2 ? two : `${r} ${m >= 3 && m <= 10 ? few : m > 10 && !f ? `${one}ا` : one}` }

/** مراحل الامتحان بالترتيب، ومعها ساعة البداية بالدقائق */
export interface Phase { k: string; i?: number; at: number; min: number }
export function phases(pts: number[], s: Stream): Phase[] {
  const sum = pts.reduce((a, b) => a + b, 0), work = total(s) - READ - CHECK
  let at = READ, acc = 0
  const xs = pts.map((p, i) => { const from = at; acc += p; at = READ + Math.round((work * acc) / sum); return { k: `التمرين ${ORD[i] ?? i + 1}`, i, at: from, min: at - from } })
  return [{ k: 'القراءة والاختيار', at: 0, min: READ }, ...xs, { k: 'مراجعة الورقة', at, min: CHECK }]
}
/** بعض المواضيع القديمة فيها ستة تمارين أو سبعة */
export const ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن']
/** ثواني كل تمرين حتى الآن، ومنها الجاري */
export const spent = (x: Exam, now = Date.now()) => x.ids.map((_, i) => (x.log?.[i] ?? 0) + (x.on === i && x.since ? Math.max(0, ((x.end ?? now) - x.since) / 1000) : 0))
export interface Pace { text: string; late: boolean }
export function pace(x: Exam, pts: number[], now = Date.now()): Pace {
  const ps = phases(pts, x.stream), t = (now - x.start) / 6e4, left = total(x.stream) - t, sp = spent(x, now)
  if (left <= CHECK) return { text: `وقت المراجعة: الوحدات، الأرقام المعنوية، الأسئلة المتروكة، ورقم كل سؤال. لا تبدأ حسابا طويلا.`, late: false }
  if (x.on === undefined) return t < READ ? { text: `اقرأ الموضوع كاملا، ثم ابدأ بالتمرين الذي تتقنه أكثر. بقي للقراءة ${mins(Math.max(1, READ - t))}.`, late: false } : { text: 'انتهى وقت القراءة. اختر التمرين الذي تبدأ به.', late: true }
  const p = ps[x.on + 1], r = p.min - sp[x.on] / 60
  return r >= 0 ? { text: `${p.k}: بقي من حصته ${mins(Math.max(1, r))}.`, late: false } : { text: `${p.k}: تجاوزت حصته بـ ${mins(Math.max(1, -r))}. اترك فراغا وانتقل، ثم عد إليه في وقت المراجعة.`, late: -r >= 2 }
}

/** مستوى كل وحدة من 0 إلى 1: الدروس 40%، الاختبارات القصيرة 20%، التمارين 40% (تُحسب كاملة ابتداء من 4 تمارين) */
export interface Level { n: number; v: number; started: boolean; lessons: number; of: number; tried: number }
export function levels(s: Pick<State, 'stream' | 'done' | 'quiz' | 'marks'>): Level[] {
  return UNITS.filter((u) => u.streams.includes(s.stream)).map((u) => {
    const ls = forStream(LESSONS, s.stream).filter((l) => l.unit === u.n && (u.extra || !l.extra)), d = ls.filter((l) => s.done[l.id]).length, qz = ls.reduce((a, l) => a + (s.quiz[l.id] ?? 0) / 100, 0)
    const ms = EXERCISES.filter((e) => e.unit === u.n && s.marks[e.id]).map((e) => s.marks[e.id].m), avg = ms.length ? ms.reduce((a, b) => a + b, 0) / ms.length : 0
    return { n: u.n, v: (0.4 * d) / ls.length + (0.2 * qz) / ls.length + 0.4 * avg * Math.min(1, ms.length / 4), started: d > 0 || ms.length > 0, lessons: d, of: ls.length, tried: ms.length }
  })
}
/** ترتيب ثابت يتغير كل يوم، حتى لا تتبدل الاقتراحات داخل اليوم نفسه */
const seed = (t: string) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32 }
/** تمارين مقترحة: من الوحدات التي بدأها، الأضعف أولا. ما خسر فيه النقاط يعود بعد 3 أيام */
export function suggest(s: State, k = 1, today = day(), unit?: number): ExMeta[] {
  const lv = levels(s), on = lv.filter((l) => l.started), us = (unit ? lv.filter((l) => l.n === unit) : on.length ? on : lv.slice(0, 1)).sort((a, b) => a.v - b.v)
  const old = (m: Mark) => m.m < 0.7 && (Date.parse(today) - Date.parse(m.d)) / 864e5 >= 3
  const by = us.map((l) => { const want = l.tried < 2 ? 1 : l.v < 0.6 ? 2 : 3; return forStream(EXERCISES, s.stream).filter((e) => e.unit === l.n && (!s.marks[e.id] ? !s.ex[e.id] : old(s.marks[e.id]))).sort((a, b) => Math.abs(a.level - want) - Math.abs(b.level - want) || seed(today + a.id) - seed(today + b.id)) })
  const out: ExMeta[] = []
  for (let i = 0; out.length < k && by.some((x) => x[i]); i++) for (const x of by) if (x[i] && out.length < k) out.push(x[i])
  return out
}

export interface Item { k: 'cards' | 'errs' | 'lesson' | 'ex' | 'exam'; id: string; min: number }
export interface Plan { day: string; mins: number; stream: Stream; items: Item[] }
export const dueCards = (s: State, today = day()) => core(FORMULAS).filter((f) => UNITS[f.unit - 1].streams.includes(s.stream) && s.cards[f.id] && s.cards[f.id].due <= today).length
/** بطاقات جديدة في اليوم: عشر تكفي، والباقي للأيام القادمة */
export const NEW_CARDS = 10
/** بطاقات اليوم: ما حل موعد مراجعته، ثم بطاقات جديدة من الوحدات التي بدأها */
export function cardsToday(s: State, today = day(), unit = 0, /** طلب بطاقات جديدة أخرى */ more = 0) {
  const mine = core(FORMULAS).filter((f) => UNITS[f.unit - 1].streams.includes(s.stream)), deck = unit ? FORMULAS.filter((f) => f.unit === unit) : mine, on = levels(s).filter((l) => l.started).map((l) => l.n), from = unit ? [unit] : on.length ? on : [mine[0].unit]
  const due = deck.filter((f) => s.cards[f.id] && s.cards[f.id].due <= today), left = Math.max(0, NEW_CARDS + more - (s.days?.[today]?.n ?? 0)), all = deck.filter((f) => !s.cards[f.id] && from.includes(f.unit))
  return { deck, due: due.map((f) => f.id), fresh: all.slice(0, left).map((f) => f.id), /** جديدة تنتظر أياما أخرى */ later: Math.max(0, all.length - left) }
}
/** أخطاء حل يوم إعادتها، الأقدم أولا */
export const dueErrs = (s: Pick<State, 'errs'>, today = day()) => Object.entries(s.errs ?? {}).filter(([, e]) => e.b < FIXED && e.due <= today).sort((a, b) => (a[1].due < b[1].due ? -1 : 1)).map(([k]) => k)
const mixed = <T,>(a: T[], rnd: () => number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }
/** تدريب مختلط: ما حل يوم إعادته أولا، ثم سؤال من كل وحدة بالدور، فلا يعرف التلميذ مسبقا أي قانون يستعمل */
export function pickMix(ls: { id: string; unit: number; quiz: Question[] }[], s: Pick<State, 'errs' | 'done'>, k = 10, rnd = Math.random, today = day()): (Keyed & { unit: number })[] {
  const due = new Set(dueErrs(s, today)), of = (l: (typeof ls)[number]) => keyed(l).map((q) => ({ ...q, unit: l.unit })), all = ls.flatMap(of), back = mixed(all.filter((q) => due.has(q.k)), rnd).slice(0, Math.ceil(k / 2)), got = new Set(back.map((q) => q.k))
  // من الدروس التي أنهاها. وحدة لم ينه فيها درسا: من كل دروسها
  const pools = mixed([...new Set(ls.map((l) => l.unit))], rnd).map((u) => { const own = ls.filter((l) => l.unit === u), done = own.filter((l) => s.done[l.id]); return mixed((done.length ? done : own).flatMap(of).filter((q) => !got.has(q.k)), rnd) })
  const rest: typeof all = []
  for (let i = 0; back.length + rest.length < k && pools.some((p) => p[i]); i++) for (const p of pools) if (p[i] && back.length + rest.length < k) rest.push(p[i])
  // لا سؤالان متتاليان من وحدة واحدة ما دام ذلك ممكنا
  const left = [...back, ...rest], out: typeof all = []
  while (left.length) { const count = (u: number) => left.filter((q) => q.unit === u).length, ok = left.filter((q) => q.unit !== out.at(-1)?.unit), from = ok.length ? ok : left, q = from.reduce((a, b) => (count(b.unit) > count(a.unit) ? b : a)); left.splice(left.indexOf(q), 1); out.push(q) }
  return out
}
/** آخر أسابيع الدراسة، من الأحد إلى السبت: لكل يوم مجموع ما أجاب عنه وراجعه */
export const work = (d?: Day) => (d ? (d.s ?? 0) + (d.q ?? 0) + (d.c ?? 0) + 3 * (d.l ?? 0) : 0)
export function calendar(s: Pick<State, 'days'>, weeks = 5, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() - 7 * (weeks - 1))
  return Array.from({ length: weeks * 7 }, (_, i) => { const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), k = day(d); return { k, n: d.getDate(), m: d.getMonth(), v: work(s.days?.[k]), day: s.days?.[k], later: d > now } })
}

/** خطة تملأ وقت التلميذ: مراجعة قصيرة، ثم الدرس الموالي، ثم تمرين بالوقت. موضوع كامل كل أسبوع عند اقتراب الامتحان */
export function makePlan(s: State, min: number, today = day()): Plan {
  const items: Item[] = [], room = () => min - items.reduce((a, x) => a + x.min, 0), ls = core(forStream(LESSONS, s.stream)), left = ls.filter((l) => !s.done[l.id])
  const last = s.exams.at(-1), old = !last || (Date.parse(today) - Date.parse(last.d)) / 864e5 >= 7
  if (old && (left.length <= ls.length * 0.25 || daysTo(s.examDate) < 45) && min >= 120) return { day: today, mins: min, stream: s.stream, items: [{ k: 'exam', id: 'exam', min: total(s.stream) }] }
  const due = dueCards(s, today); if (due) items.push({ k: 'cards', id: 'review', min: Math.min(15, Math.max(3, Math.ceil(due / 2))) })
  const wrong = dueErrs(s, today).length; if (wrong) items.push({ k: 'errs', id: 'errors', min: Math.min(15, wrong * 3) })
  // درس اليوم يُقتطع من وقته إن كان أطول: الأهم أن يبدأ
  if (left[0]) items.push({ k: 'lesson', id: left[0].id, min: Math.min(left[0].minutes, Math.max(15, room())) })
  for (const e of suggest(s, 4, today)) { const b = budget(e.pts, s.stream); if (b <= room() + 5) items.push({ k: 'ex', id: e.id, min: b }) }
  if (left[1] && left[1].minutes <= room()) items.push({ k: 'lesson', id: left[1].id, min: left[1].minutes })
  if (!items.length) { const e = suggest(s, 1, today)[0]; items.push(e ? { k: 'ex', id: e.id, min: budget(e.pts, s.stream) } : { k: 'cards', id: 'review', min: 10 }) }
  return { day: today, mins: min, stream: s.stream, items }
}
const tried = (s: State, k: string, today: string) => s.tried?.d === today && s.tried.k.includes(k)
/** أنهى تمرينا أو موضوعا بالوقت وحله مقفل عنده */
export const noteTry = (k: string) => set((s) => ({ tried: { d: day(), k: [...(s.tried?.d === day() ? s.tried.k : []), k] } }))
export const isDone = (x: Item, s: State, today = day()) => (x.k === 'lesson' ? !!s.done[x.id] : x.k === 'ex' ? s.marks[x.id]?.d === today || tried(s, `ex-${x.id}`, today) : x.k === 'exam' ? s.exams.some((e) => e.d === today) || tried(s, 'exam', today) : x.k === 'errs' ? !dueErrs(s, today).length : !dueCards(s, today))
/** الإيقاع المطلوب لإنهاء الدروس قبل شهر ونصف من الامتحان */
export function rhythm(s: State): { left: number; days: number; every: number } {
  const left = core(forStream(LESSONS, s.stream)).filter((l) => !s.done[l.id]).length, days = daysTo(s.examDate)
  return { left, days, every: left ? Math.max(0, (days - 45) / left) : 0 }
}

/** قراءة تمرين منجز بالوقت: ماذا أخذ كل سؤال، وما الذي يغيّره المرة القادمة */
export function review(e: Exercise, sec: number[], marks: number[], s: Stream): string[] {
  const out: string[] = [], plan = e.steps.map((q) => budget(q.pts, s) * 60), all = sec.reduce((a, b) => a + b, 0), max = plan.reduce((a, b) => a + b, 0), got = marks.reduce((a, b) => a + b, 0) / e.pts
  const slow = sec.map((t, i) => [t / plan[i], i, t - plan[i]] as const).filter((x) => x[0] > 1.6 && x[2] > 90).sort((a, b) => b[2] - a[2])[0]
  const quick = sec.findIndex((t, i) => t < plan[i] * 0.45 && marks[i] < e.steps[i].pts)
  if (slow) out.push(`السؤال ${slow[1] + 1} أخذ ${mins(sec[slow[1]] / 60)} وحصته ${mins(plan[slow[1]] / 60)}. في الامتحان اترك له فراغا عند نهاية حصته، وواصل: الأسئلة الموالية كثيرا ما تعطي النتيجة في نصها.`)
  if (quick >= 0) out.push(`السؤال ${quick + 1} أجبت عنه بسرعة وضاعت منه نقاط. أعد قراءة المعطيات قبل الحساب، واكتب القانون بالحروف ثم التعويض ثم الوحدة.`)
  if (all > max * 1.25 && !slow) out.push('التأخر موزع على كل الأسئلة: السبب عادة هو البحث عن القانون. راجع بطاقات قوانين هذه الوحدة ثم أعد التمرين بعد 3 أيام.')
  if (got < 0.5) out.push('أقل من نصف العلامة. أعد قراءة الدرس، ثم أعد هذا التمرين بعد 3 أيام دون النظر إلى الحل.')
  else if (got >= 0.85 && all <= max) out.push('علامة عالية داخل الوقت. انتقل إلى تمرين أصعب في هذه الوحدة، أو إلى وحدة أخرى.')
  else if (got >= 0.85) out.push('الفهم جيد، وينقصك الوقت فقط. أعد تمرينا من النوع نفسه وحاول ربح بضع دقائق.')
  return out.length ? out : ['الوقت مضبوط. ركز على الأسئلة التي ضاعت منها نقاط، واختر سبب كل خطأ: يُحفظ في كراس الأخطاء ويعود إليك.']
}
export function examReview(x: Exam, pts: number[]): string[] {
  const sp = spent(x), ps = phases(pts, x.stream), used = ((x.end ?? Date.now()) - x.start) / 6e4, out: string[] = [], none = sp.findIndex((t) => t < 60)
  if (sp.every((t) => !t)) return ['لم تحدد أي تمرين كنت تعمل فيه، فلا يمكن حساب وقت كل تمرين. المرة القادمة اضغط على اسم التمرين عندما تبدأ به.']
  const over = sp.map((t, i) => [t / 60 - ps[i + 1].min, i] as const).sort((a, b) => b[0] - a[0])[0]
  if (none >= 0) out.push(`لم تعمل تقريبا في التمرين ${ORD[none]}. ربع ساعة في أسئلته الأولى السهلة تعطي نقاطا أكثر من إكمال سؤال صعب.`)
  if (over[0] > 8) out.push(`التمرين ${ORD[over[1]]} أخذ ${mins(over[0])} فوق حصته. هذا الوقت خُصم من التمارين الأخرى.`)
  if (total(x.stream) - used > 40) out.push(`أنهيت قبل الوقت بـ ${mins(total(x.stream) - used)}. استعملها: أعد الحسابات بالآلة، وتحقق من الوحدات ومن الإجابات المتروكة.`)
  else if (total(x.stream) - used < 5) out.push('عملت حتى آخر دقيقة ولم يبق وقت للمراجعة. احجز آخر ربع ساعة لها.')
  return out.length ? out : ['توزيع جيد: كل تمرين بقي قريبا من حصته، وبقي وقت للمراجعة.']
}
export const TIPS: [string, string][] = [
  ['اقرأ الموضوعين كاملين', 'أمامك موضوعان وتجيب عن واحد فقط. ضع علامة أمام كل سؤال تعرف حله، واختر الموضوع الذي فيه نقاط مضمونة أكثر، ثم لا تغيّر رأيك.'],
  ['ابدأ بما تتقنه', 'ترتيب التمارين حر. التمرين السهل في البداية يعطيك نقاطا وثقة، ويترك الصعب لوقت محدد.'],
  ['لكل نقطة دقائقها', 'اضرب نقاط السؤال في عدد الدقائق لكل نقطة. عند انتهاء الحصة اترك فراغا كافيا وانتقل.'],
  ['لا تتوقف عند سؤال «بيّن أن»', 'إذا لم تصل إلى العبارة المطلوبة فاستعملها كما هي في الأسئلة الموالية، ثم عد إلى البرهان.'],
  ['اكتب ما يراه المصحح', 'القانون بالحروف، ثم التعويض، ثم النتيجة بوحدتها. القانون الصحيح يأخذ نقطته ولو أخطأت في الحساب.'],
  ['البيان مفتاح التمرين', 'اقرأ المحورين والسلم قبل أي شيء، وارسم المماس والإسقاط على الورقة: للرسم نقاطه.'],
  ['ربع الساعة الأخيرة للمراجعة', 'الوحدات، الإشارات، الأرقام المعنوية، رقم كل سؤال، والأسئلة المتروكة.'],
  ['في الأيام العادية', 'حل التمارين بالوقت من الآن، وموضوع كامل كل أسبوع في الشهرين الأخيرين، وافتح كراس الأخطاء كل يوم: كل سؤال أخطأت فيه يعود إليك حتى تصححه.'],
]
