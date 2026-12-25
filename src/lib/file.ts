/** الملف الذي يقرؤه الأستاذ الذكي قبل الجواب: شعبة التلميذ ونتائجه، والدرس أو التمرين المفتوح. لا يحمل اسمه ولا بريده ولا رقمه */
import { STREAMS, UNITS, unit } from '../content/units'
import { SIMS } from '../sims/defs'
import { CHECK, READ, levels, mins, perPoint, phases, suggest, total } from './coach'
import { EXERCISES, LESSONS, core, forStream, type Block } from './content'
import { day, daysTo, type State } from './store'

const n = (v: number) => String(+v.toFixed(2)).replace('.', ',')
export const plain = (bs: Block[]): string => bs.map((b): string => {
  switch (b.t) {
    case 'h': return `## ${b.s}`
    case 'math': return `$$${b.s}$$${b.note ? ` (${b.note})` : ''}`
    case 'ul': case 'ol': return b.items.map((x) => `- ${x}`).join('\n')
    case 'table': return [b.head, ...b.rows].map((r) => r.join(' | ')).join('\n')
    case 'demo': return `برهان: ${b.s}\n${plain(b.blocks)}`
    case 'figs': return b.figs.map((f) => `[رسم: ${[f.cap, ...f.more].filter(Boolean).join('، ')}]`).join('\n')
    case 'laws': return b.laws.map((l) => `${l.s}: ${plain(l.blocks)}`).join('\n')
    case 'legend': return b.syms.map(([a, x, u]) => `${a}: ${x}${u ? ` (${u})` : ''}`).join('، ')
    case 'app': return `تطبيق: ${b.s}\n${plain(b.blocks)}\nالحل: ${plain(b.sol)}`
    case 'warn': return `خطأ شائع: ${b.s}`
    default: return b.s
  }
}).join('\n')

export const refTitle = (ref: string): string | null => {
  const id = ref.slice(ref.indexOf('-') + 1)
  return (ref.startsWith('ex-') ? EXERCISES.find((x) => x.id === id)?.title : ref.startsWith('lesson-') ? LESSONS.find((x) => x.id === id)?.title : ref.startsWith('lab-') ? SIMS.find((x) => x.id === id)?.title : ref.startsWith('unit-') ? UNITS[+id - 1]?.title : { exam: 'الموضوع التجريبي', review: 'بطاقات القوانين', formulas: 'ورقة القوانين' }[ref]) ?? null
}
export function fileFor(s: State, ref = ''): string {
  const st = STREAMS[s.stream], left = daysTo(s.examDate), lv = levels(s), out: string[] = [], ls = forStream(LESSONS, s.stream), next = core(ls).find((l) => !s.done[l.id])
  out.push(`التاريخ: ${day()}. الشعبة: ${st.name}، المعامل ${st.coef}. ${left > 0 ? `بقي ${left} يوما على الموعد التقديري للبكالوريا.` : ''}`)
  out.push(`الامتحان: ${total(s.stream)} دقيقة، موضوعان يختار واحدا. ${READ} دقيقة للقراءة والاختيار، ${CHECK} دقيقة للمراجعة، والباقي ${mins(perPoint(s.stream))} لكل نقطة. مثال لثلاثة تمارين 6 و7 و7 نقاط: ${phases([6, 7, 7], s.stream).map((p) => `${p.k} ${p.min} د`).join('، ')}.`)
  out.push('مستواه في الوحدات (تقدير من دروسه وتمارينه داخل التطبيق):', ...lv.map((l) => `- ${unit(l.n).short}: ${l.started ? `${Math.round(l.v * 100)}%، ${l.lessons} من ${l.of} دروس، ${l.tried} تمارين مصححة` : 'لم يبدأ'}`))
  const weak = Object.entries(s.marks).filter(([, m]) => m.m < 0.6).sort((a, b) => (a[1].d < b[1].d ? 1 : -1)).slice(0, 6).flatMap(([id, m]) => { const e = EXERCISES.find((x) => x.id === id); return e ? [`- [[ex-${id}]] ${e.title}: ${n(m.m * e.pts)} من ${n(e.pts)}`] : [] })
  if (weak.length) out.push('تمارين ضاعت فيها نقاط:', ...weak)
  if (s.exams.length) out.push(`آخر المواضيع التجريبية: ${s.exams.slice(-3).map((e) => `${n(e.m)}/20 في ${Math.round(e.t)} د`).join('، ')}.`)
  if (next) out.push(`الدرس الموالي في برنامجه: [[lesson-${next.id}]] ${next.title}.`)
  const id = ref.slice(ref.indexOf('-') + 1), e = ref.startsWith('ex-') ? EXERCISES.find((x) => x.id === id) : undefined, l = ref.startsWith('lesson-') ? LESSONS.find((x) => x.id === id) : undefined
  if (e) out.push(`\nالتمرين المفتوح أمامه [[ex-${e.id}]] «${e.title}»، ${unit(e.unit).short}، ${n(e.pts)} نقاط:`, plain(e.intro), ...e.steps.map((q, i) => `السؤال ${i + 1} (${n(q.pts)} ن، ${Math.round(q.pts * perPoint(s.stream))} د): ${q.q}\nالحل النموذجي للسؤال ${i + 1}، لك وحدك: ${plain(q.a)}`))
  if (l) out.push(`\nالدرس المفتوح أمامه [[lesson-${l.id}]] «${l.title}»:`, plain(l.blocks).slice(0, 14_000))
  const u = e?.unit ?? l?.unit
  out.push('\nما يمكنك اقتراحه من التطبيق:', ...ls.map((x) => `- [[lesson-${x.id}]] ${x.title}`), ...suggest(s, 8, day(), u).map((x) => `- [[ex-${x.id}]] ${x.title}، ${n(x.pts)} ن، ${unit(x.unit).short}`), ...SIMS.filter((x) => UNITS[x.unit - 1].streams.includes(s.stream) && (!u || x.unit === u)).map((x) => `- [[lab-${x.id}]] مخبر: ${x.title}`), '- [[exam]] موضوع تجريبي كامل بالوقت', '- [[review]] بطاقات القوانين')
  return out.join('\n').slice(0, 24_000)
}
