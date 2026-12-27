/** الملف الذي يقرؤه الأستاذ الذكي قبل الجواب: شعبة التلميذ ونتائجه، والدرس أو التمرين المفتوح. لا يحمل اسمه ولا بريده ولا رقمه */
import { STREAMS, UNITS, unit } from '../content/units'
import { SIMS } from '../sims/defs'
import { CHECK, READ, levels, mins, perPoint, phases, suggest, total } from './coach'
import { core, forStream } from './blocks'
import { EXERCISES } from './exercises'
import { LESSONS } from './lessons'
import { plain } from './file'
import { day, daysTo, type State } from './store'

const n = (v: number) => String(+v.toFixed(2)).replace('.', ',')
/** حقائق عن الامتحان لا تتغير من الذاكرة: يقرؤها الأستاذ الذكي حتى لا يخمن */
const FACTS = 'حقائق مؤكدة حتى 25 ديسمبر 2026: معامل العلوم الفيزيائية 5 في علوم تجريبية و6 في رياضيات وتقني رياضي. القرار 20 (28 جويلية 2026) الذي عدّل معاملات ومواقيت الثانوي ألغاه القرار 36 (9 سبتمبر 2026). لم نجد رزنامة رسمية لبكالوريا 2027، وجرت دورة 2026 من 7 إلى 11 جوان.'
/** web: السؤال سيُبحث عنه في الويب، فلا نرسل معه نتائج التلميذ. locked: حل هذا التمرين مقفل عند السائل */
export function fileFor(s: State, ref = '', web = false, locked = false): string {
  const pupil = s.role !== 'teacher', own = pupil && !web, st = STREAMS[s.stream], left = daysTo(s.examDate), lv = levels(s), out: string[] = [], ls = forStream(LESSONS, s.stream), next = core(ls).find((l) => !s.done[l.id])
  out.push(`التاريخ: ${day()}. الشعبة: ${st.name}، المعامل ${st.coef}. ${left > 0 && pupil ? `بقي ${left} يوما على الموعد التقديري للبكالوريا.` : ''}`)
  out.push(`الامتحان: ${total(s.stream)} دقيقة، موضوعان يختار واحدا. ${READ} دقيقة للقراءة والاختيار، ${CHECK} دقيقة للمراجعة، والباقي ${mins(perPoint(s.stream))} لكل نقطة. مثال لثلاثة تمارين 6 و7 و7 نقاط: ${phases([6, 7, 7], s.stream).map((p) => `${p.k} ${p.min} د`).join('، ')}.`)
  out.push(FACTS)
  if (own) out.push('مستواه في الوحدات (تقدير من دروسه وتمارينه داخل التطبيق):', ...lv.map((l) => `- ${unit(l.n).short}: ${l.started ? `${Math.round(l.v * 100)}%، ${l.lessons} من ${l.of} دروس، ${l.tried} تمارين مصححة` : 'لم يبدأ'}`))
  const weak = Object.entries(s.marks).filter(([, m]) => m.m < 0.6).sort((a, b) => (a[1].d < b[1].d ? 1 : -1)).slice(0, 6).flatMap(([id, m]) => { const e = EXERCISES.find((x) => x.id === id); return e ? [`- [[ex-${id}]] ${e.title}: ${n(m.m * e.pts)} من ${n(e.pts)}`] : [] })
  if (own && weak.length) out.push('تمارين ضاعت فيها نقاط:', ...weak)
  if (own && s.exams.length) out.push(`آخر المواضيع التجريبية: ${s.exams.slice(-3).map((e) => `${n(e.m)}/20 في ${Math.round(e.t)} د`).join('، ')}.`)
  if (own && next) out.push(`الدرس الموالي في برنامجه: [[lesson-${next.id}]] ${next.title}.`)
  const id = ref.slice(ref.indexOf('-') + 1), e = ref.startsWith('ex-') ? EXERCISES.find((x) => x.id === id) : undefined, l = ref.startsWith('lesson-') ? LESSONS.find((x) => x.id === id) : undefined
  if (e) out.push(`\nالتمرين المفتوح أمامه [[ex-${e.id}]] «${e.title}»، ${unit(e.unit).short}، ${n(e.pts)} نقاط:`, plain(e.intro), ...e.steps.map((q, i) => `السؤال ${i + 1} (${n(q.pts)} ن، ${Math.round(q.pts * perPoint(s.stream))} د): ${q.q}\nالحل النموذجي للسؤال ${i + 1}${pupil || locked ? '، لك وحدك' : ''}: ${plain(q.a)}`), ...(locked ? ['حل هذا التمرين مقفل عند السائل: ليس مشتركا ولم يختره مجانا اليوم. استعمل الحل النموذجي لتتحقق من عمله ولتعطيه تلميحا واحدا في كل مرة، ولا تكتبه له كاملا.'] : []))
  if (l) out.push(`\nالدرس المفتوح أمامه [[lesson-${l.id}]] «${l.title}»:`, plain(l.blocks).slice(0, 14_000))
  const u = e?.unit ?? l?.unit
  out.push('\nما يمكنك اقتراحه من التطبيق:', ...ls.map((x) => `- [[lesson-${x.id}]] ${x.title}`), ...suggest(s, 8, day(), u).map((x) => `- [[ex-${x.id}]] ${x.title}، ${n(x.pts)} ن، ${unit(x.unit).short}`), ...SIMS.filter((x) => UNITS[x.unit - 1].streams.includes(s.stream) && (!u || x.unit === u)).map((x) => `- [[lab-${x.id}]] مخبر: ${x.title}`), '- [[exam]] موضوع تجريبي كامل بالوقت', '- [[review]] بطاقات القوانين', '- [[tools]] حاسبة علمية', '- [[tools/data]] ثوابت ومعطيات', '- [[tools/info]] معلومات البكالوريا', ...(pupil ? [] : ['- [[maker]] مولد الفروض: ورقة أسئلة وإجابة بسلم من 20']))
  return out.join('\n').slice(0, 24_000)
}
