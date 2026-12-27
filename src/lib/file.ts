/** الملف الذي يقرؤه الأستاذ الذكي قبل الجواب: شعبة التلميذ ونتائجه، والدرس أو التمرين المفتوح. لا يحمل اسمه ولا بريده ولا رقمه */
import { NAMES, PAPERS, nameOf } from './papers'
import { STREAMS, UNITS, unit } from '../content/units'
import { SIMS } from '../sims/defs'
import { CHECK, READ, levels, mins, perPoint, phases, suggest, total } from './coach'
import { EXERCISES, FORMULAS, LESSONS, PART, PARTS, TERMS, core, forStream, type Block } from './content'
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

/** صفحات التطبيق: المسار والعنوان وكلمات يُبحث عنها بها */
export const PAGES: [string, string, string][] = [['teach', 'الأستاذ يشرح التمارين الصعبة', 'شرح صوت سبورة أستاذ أفكار براهين صعبة explication professeur tableau'], ['subscribe', 'الاشتراك والدفع', 'اشتراك abonnement دفع سعر ثمن دينار بريدي موب baridimob ccp رمز مجاني'], ['tools', 'الحاسبة العلمية', 'آلة حاسبة calculatrice حساب دقيق أرقام معنوية'], ['tools/units', 'تحويل الوحدات', 'محول وحدات conversion unités eV joule u kg litre ساعة'], ['tools/data', 'الثوابت والمعطيات', 'ثوابت فيزيائية constantes أفوغادرو فاراداي بلانك شحنة كتلة البروتون جدول'], ['tools/info', 'معلومات البكالوريا', 'موعد تاريخ المعامل مدة الاختبار الموضوع الرزنامة المواقع الرسمية coefficient durée onec'], ['maker', 'اصنع فرضا أو اختبارا', 'أستاذ فرض محروس اختبار فصلي بكالوريا تجريبية bac blanc devoir composition sujet سلم التنقيط barème corrigé شبكة التصحيح ورقة الأسئلة موضوع طباعة'], ['maker/guide', 'كيف يُبنى الاختبار؟', 'أستاذ هيكلة الاختبار دليل بناء الاختبار الديوان الوطني onec جدول المواصفات سلم التنقيط شبكة التصحيح توزيع النقاط مراحل إعداد الموضوع'], ['prep', 'حضّر درسا', 'أستاذ مذكرة تحضير الدرس fiche pédagogique أهداف مراحل الحصة توزيع الوقت'], ['build', 'أنشئ محاكاة', 'أستاذ محاكاة خاصة simulation معادلات زمنية نشاط'], ['sim', 'افتح محاكاة أستاذك', 'رابط رمز محاكاة تلميذ simulation'], ['exam', 'موضوع تجريبي بالوقت', 'bac blanc امتحان كامل'], ['bac', 'البكالوريات السابقة', 'مواضيع البكالوريا السابقة الرسمية باك سنوات سابقة أرشيف annales sujets bac corrigés حلول تصحيح 2008 2026'], ['coach', 'أستاذي: خطة اليوم', 'برنامج مراجعة planning'], ['coach/ask', 'اسأل الأستاذ الذكي', 'ذكاء اصطناعي IA محادثة'], ['coach/time', 'تنظيم الوقت في الامتحان', 'توزيع الوقت gestion du temps نصائح'], ['review', 'بطاقات القوانين', 'مراجعة حفظ flashcards'], ['formulas', 'كل القوانين', 'ورقة القوانين formulaire'], ['glossary', 'المصطلحات بثلاث لغات', 'قاموس lexique فرنسية إنجليزية'], ['videos', 'فيديوهات وملخصات PDF', 'يوتيوب youtube تحميل طباعة'], ['index', 'فهرس الملخص، 59 صفحة', ''], ['account', 'حسابي', 'اشتراك دخول كلمة السر'], ['class', 'أقسامي', 'أستاذ تلاميذ واجبات'],
  ...PAPERS.map((p): [string, string, string] => [`bac/${p.key}`, `${nameOf(p)}، ${NAMES[p.st]}`, `موضوع رسمي باك ${p.y} حل تصحيح sujet bac corrigé`])]
const head = (bs: Block[], h?: string) => { const b = h?.startsWith('h-') ? bs[+h.slice(2)] : undefined; return b?.t === 'h' ? b.s.replace(/^(\d+|[IVX]+)\.\s+/, '') : '' }
/** عنوان مكان في التطبيق، أو null إذا لم يوجد: درس أو قسم منه، تمرين، قانون، مصطلح، مخبر، وحدة، صفحة */
export function refTitle(ref: string): string | null {
  const [a, b, c] = ref.split('/'), id = a.slice(a.indexOf('-') + 1), join = (x: string, y: string) => (y ? `${x}: ${y}` : x)
  if (a.startsWith('ex-')) return EXERCISES.find((x) => x.id === id)?.title ?? null
  if (a.startsWith('lesson-')) { const l = LESSONS.find((x) => x.id === id); return l ? join(l.title, head(l.blocks, b)) : null }
  if (a.startsWith('lab-')) return SIMS.find((x) => x.id === id)?.title ?? null
  if (a.startsWith('unit-')) { const u = UNITS[+id - 1], p = PARTS.find(([k]) => k === b); if (!u || (b && !p)) return null; return p ? join(`${p[1]}، ${u.short}`, p[0] in PART[u.n] ? head(PART[u.n][p[0] as keyof (typeof PART)[number]], c) : '') : u.title }
  if (a === 'formulas' && b) return FORMULAS.find((f) => `f-${f.id}` === b)?.name ?? null
  if (a === 'glossary' && b) return TERMS[+b.slice(2)]?.ar ?? null
  return PAGES.find(([k]) => k === ref)?.[1] ?? null
}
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
