/** ورقة الأستاذ: رأسها، مواضيعها، ومراجعتها قبل الطباعة */
import { STREAMS, unit, type Stream } from '../content/units'
import { ORD, mins, plural } from './coach'
import { LAB, chem, grade, length, levelIn, planOf, share, spec, work, type Graded, type Item, type Want } from './maker'
import { isMine } from './mine'
import { EXERCISES } from './exercises'
import { idsOf, nameOf, type Bac } from './papers'

export interface Paper { id: string; w: Want; subj: Item[][]; term: number; title: string; school: string; dir: string; cls: string; date: string; /** نقاط كل سؤال في ورقة التلميذ */ show?: boolean; /** ما راجعه الأستاذ بنفسه */ ok?: string[]; at?: number }
export const TERM = ['', 'الأول', 'الثاني', 'الثالث']
/** الفصل الدراسي حسب الشهر: تقريبي، ويغيّره الأستاذ */
export const termOf = (d = new Date()) => { const m = d.getMonth() + 1; return m >= 9 ? 1 : m <= 3 ? 2 : 3 }
export const yearOf = (d = new Date()) => { const y = d.getFullYear() - (d.getMonth() < 7 ? 1 : 0); return `${y}/${y + 1}` }
export const newPaper = (stream: Want['stream'], old?: Partial<Paper>): Paper => ({ id: `p${Date.now().toString(36)}`, w: { stream, units: [1], min: 60, level: 0, kind: 'quiz' }, subj: [], term: termOf(), title: '', school: '', dir: '', cls: '', date: '', ...old })
/** ورقة من نسخة سابقة من التطبيق كانت قائمة تمارين فقط */
export function fix(x: unknown, stream: Want['stream']): Paper {
  const o = (x && typeof x === 'object' ? x : {}) as Partial<Paper> & { ids?: string[] }
  if (Array.isArray(o.subj) && o.w) return { ...newPaper(stream), ...o } as Paper
  const w = o.w ?? { stream, units: [1], min: 60, level: 0 }
  return newPaper(stream, { w: { ...w, kind: w.kind ?? (w.min === 60 ? 'quiz' : w.min ? 'exam' : 'bac') }, subj: o.ids?.length ? [o.ids.map((id) => ({ id }))] : [], title: o.title ?? '', school: o.school ?? '', cls: o.cls ?? '', date: o.date ?? '' })
}
export const autoTitle = (p: Pick<Paper, 'w' | 'term'>) => (p.w.kind === 'bac' ? 'امتحان بكالوريا تجريبي' : p.w.kind === 'exam' ? `اختبار الفصل ${TERM[p.term]}` : `الفرض المحروس للفصل ${TERM[p.term]}`)
export const titleOf = (p: Paper) => p.title.trim() || autoTitle(p)
export const summary = (p: Paper) => `${STREAMS[p.w.stream].name}، ${p.w.units.map((n) => unit(n).short).join('، ')}`
export const gradeAll = (p: Paper) => p.subj.map((x) => grade(x, planOf(p.w)))
export const sum = (gs: Graded[]) => gs.reduce((a, g) => a + g.pts, 0)

export interface Note { ok: boolean; t: string; d: string }
const q = (v: number) => String(+v.toFixed(2)).replace('.', ','), names = (xs: number[]) => (xs.length === 1 ? `التمرين ${ORD[xs[0]]}` : `التمارين ${xs.map((i) => ORD[i]).join(' و')}`)
/** وحدات لا تتسع لها الورقة: في كل موضوع مهيكل تمرين كيمياء واحد والباقي فيزياء */
const spare = (w: Want, k: number, n: number) => {
  const plan = planOf(w), c = w.units.filter((x) => unit(x).kind === 'كيمياء').length, f = w.units.length - c
  return plan && c && f ? Math.max(0, c - k) + Math.max(0, f - k * (plan.length - 1)) : w.units.length - n
}
/** ما يستطيع التطبيق التحقق منه وحده في موضوع واحد */
export function audit(p: Paper, k: number, all = gradeAll(p)): Note[] {
  const gs = all[k], w = p.w, plan = planOf(w), s = spec(gs, w.stream), aim = work(w), out: Note[] = [], add = (ok: boolean, t: string, d: string) => out.push({ ok, t, d }), tot = sum(gs)
  add(Math.abs(tot - 20) < 1e-9, 'المجموع 20 نقطة', Math.abs(tot - 20) < 1e-9 ? 'ولكل سؤال ربع نقطة على الأقل.' : `المجموع الآن ${q(tot)}. عدّل النقاط أو أعد التوزيع.`)
  add(s.min <= aim * 1.2 && s.min >= aim * 0.75, 'الطول يناسب المدة', `الحل المقدر ${mins(s.min)}، والمتاح ${mins(aim)} بعد القراءة والمراجعة.${s.min > aim * 1.2 ? ' احذف سؤالا أو تمرينا.' : s.min < aim * 0.75 ? ' الورقة قصيرة.' : ''}`)
  if (plan) {
    const same = gs.length === plan.length && gs.every((g, i) => Math.abs(g.pts - plan[i]) < 1e-9)
    add(same, 'الهيكلة', same ? `الجزء الأول ${plan.slice(0, -1).join(' + ')}، والجزء الثاني ${plan.at(-1)}.` : `المطلوب ${plan.length} تمارين على ${plan.join(' و')} نقاط.`)
    const last = gs.at(-1), lab = !!last && (LAB.has(last.e.id) || isMine(last.e.id)); add(lab, 'التمرين الأخير تجريبي', lab ? (isMine(last.e.id) ? 'كتبته بنفسك: تأكد أنه يقوم على تجربة أو قياس.' : 'يقوم على تجربة أو قياس.') : 'الجزء الثاني يقيس العمل التجريبي. ضع في آخر الورقة تمرينا فيه تجربة أو قياسات.')
    if (new Set(w.units.map((n) => unit(n).kind)).size > 1) { const c = tot ? s.chem / tot : 0; add(c >= 0.25 && c <= 0.42, 'ثلثان فيزياء وثلث كيمياء', `الكيمياء هنا ${q(s.chem)} من ${q(tot)}.${c > 0.42 ? ' بدّل تمرين كيمياء بتمرين فيزياء.' : c < 0.25 ? ' أضف تمرين كيمياء.' : ''}`) }
  }
  const hard = gs.flatMap((g, i) => (levelIn(g, g.on[0]) === 3 ? [i] : [])), flat = gs.flatMap((g, i) => (g.on.length > 2 && !g.on.slice(-2).some((j) => levelIn(g, j) === 3) ? [i] : []))
  add(!hard.length, 'البداية بسؤال مباشر', hard.length ? `${names(hard)}: السؤال الأول يحتاج تحليلا. ابدأ بتعريف أو معادلة أو قراءة مباشرة.` : 'كل تمرين يبدأ بتعريف أو معادلة أو تطبيق.')
  add(!flat.length, 'النهاية بسؤال تحليل أو تركيب', flat.length ? `${names(flat)}: لا سؤال تحليل في آخره. أضف «استنتج» أو «قارن» أو «ناقش».` : 'آخر كل تمرين يدفع التلميذ إلى التفكير.')
  const units = new Set(all.flat().map((g) => g.e.unit)), gone = w.units.filter((n) => !units.has(n))
  add(gone.length <= Math.max(0, spare(w, all.length, all.flat().length)), 'تغطية الوحدات', gone.length ? `لا تمرين من: ${gone.map((n) => unit(n).short).join('، ')}.` : 'كل الوحدات المختارة موجودة.')
  const twice = gs.filter((g, i) => gs.some((h, j) => j < i && (h.e.id === g.e.id || (!!g.e.group && h.e.unit === g.e.unit && h.e.group === g.e.group)))), again = k ? gs.filter((g) => all[0].some((h) => h.e.id === g.e.id)) : []
  add(!twice.length && !again.length, 'لا تكرار', twice.length ? 'تمرينان من نفس الموضوع يقيسان الكفاءة نفسها.' : again.length ? 'تمرين من الموضوع الأول مكرر هنا.' : 'كل تمرين يقيس شيئا مختلفا.')
  const bare = gs.flatMap((g, i) => (isMine(g.e.id) && g.on.some((j) => !g.e.steps[j].a.length) ? [i] : [])); if (gs.some((g) => isMine(g.e.id))) add(!bare.length, 'أجوبة تمارينك', bare.length ? `${names(bare)}: سؤال بلا جواب في ورقة الإجابة.` : 'كل أسئلتك لها جواب.')
  return out
}
/** ما يراجعه الأستاذ بنفسه */
export const byHand = (p: Paper): [string, string][] => [
  ['solve', `حللت الورقة كاملة كما يحلها التلميذ في أقل من ${mins(Math.round((length(p.w) * 2) / 3))}، أي ثلثي المدة.`],
  ['clear', 'لا سؤال مفخخ، ولا عبارة تحتمل معنيين.'],
  ['data', 'كل ثابت أو معطى يحتاجه الحل مكتوب في النص، بوحدته.'],
  ['figs', 'الرسوم واضحة بعد الطباعة، وعلى كل محور مقداره ووحدته وسلمه.'],
  ['key', 'في الإجابة كل خطوة لها نقطتها، والطرق الأخرى الصحيحة مقبولة.'],
  p.w.kind === 'quiz' ? ['when', 'الفرض وتصحيحه في القسم ينتهيان قبل أسبوع على الأقل من الاختبارات.'] : ['same', 'الموضوع موحد مع زملائي لكل أقسام المستوى.'],
]
/** عدد التمارين بالكلمات */
export const count = (n: number) => plural(n, 'تمرين', 'تمرينان', 'تمارين')
export { chem }
const EX = new Map(EXERCISES.map((e) => [e.id, e]))
/** موضوع رسمي في أداة الأستاذ: نقاط كل تمرين كما جاءت، موزعة على أسئلة التطبيق */
export const sheetOf = (p: Bac, stream: Stream) => newPaper(stream, { w: { stream, units: [...new Set(idsOf(p).flat().map((id) => EX.get(id)!.unit))].sort(), min: 0, level: 0, kind: 'bac' }, title: nameOf(p), subj: p.subj.map((x) => x.flatMap((t) => { const q = Math.round(t.pts * 4), cut = share(t.at.map((id) => EX.get(id)!.pts), q); return t.at.map((id, i): Item => ({ id, q: share(EX.get(id)!.steps.map((y) => y.pts), cut[i]) })) })) })
