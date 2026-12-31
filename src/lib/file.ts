/** نص الكتل، وصفحات التطبيق، وعنوان أي مكان فيه */
import { metaOf } from '../live'
import { NAMES, PAPERS, nameOf } from './papers'
import { UNITS } from '../content/units'
import { SIMS } from '../sims/defs'
import { PARTS, type Block } from './blocks'
import { exercise } from './catalog'
import { LESSONS, PART } from './lessons'
import { FORMULAS, TERMS } from './refs'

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
export const PAGES: [string, string, string][] = [['look', 'تصميم التطبيق', 'ديزاين مظهر شكل ألوان لون ثيم thème theme design couleur ليلي داكن dark mode نهاري خط حجم الكتابة خلفية ورقة'], ['live', 'الأوراق الحية', 'تطبيقات بأعداد تتغير غيّر المعطيات بيان حي جدول نسخ أ ب للقسم exercices paramétrés versions'], ['profs', 'اختر أستاذك', 'أساتذة الفيزياء المعروفون قنوات يوتيوب إنستغرام فيسبوك أستاذ مشهور professeur chaîne youtube دروس خصوصية'], ['teach', 'الأستاذ يشرح التمارين الصعبة', 'شرح صوت سبورة أستاذ أفكار براهين صعبة explication professeur tableau'], ['subscribe', 'الاشتراك والدفع', 'اشتراك abonnement دفع سعر ثمن دينار بريدي موب baridimob ccp رمز مجاني'], ['tools', 'الحاسبة العلمية', 'آلة حاسبة calculatrice حساب دقيق أرقام معنوية'], ['tools/units', 'تحويل الوحدات', 'محول وحدات conversion unités eV joule u kg litre ساعة'], ['tools/data', 'الثوابت والمعطيات', 'ثوابت فيزيائية constantes أفوغادرو فاراداي بلانك شحنة كتلة البروتون جدول'], ['tools/info', 'معلومات البكالوريا', 'موعد تاريخ المعامل مدة الاختبار الموضوع الرزنامة المواقع الرسمية coefficient durée onec'], ['maker', 'اصنع فرضا أو اختبارا', 'أستاذ فرض محروس اختبار فصلي بكالوريا تجريبية bac blanc devoir composition sujet سلم التنقيط barème corrigé شبكة التصحيح ورقة الأسئلة موضوع طباعة'], ['maker/guide', 'كيف يُبنى الاختبار؟', 'أستاذ هيكلة الاختبار دليل بناء الاختبار الديوان الوطني onec جدول المواصفات سلم التنقيط شبكة التصحيح توزيع النقاط مراحل إعداد الموضوع'], ['prep', 'حضّر درسا', 'أستاذ مذكرة تحضير الدرس fiche pédagogique أهداف مراحل الحصة توزيع الوقت'], ['build', 'أنشئ محاكاة', 'أستاذ محاكاة خاصة simulation معادلات زمنية نشاط'], ['sim', 'افتح محاكاة أستاذك', 'رابط رمز محاكاة تلميذ simulation'], ['exam', 'موضوع تجريبي بالوقت', 'bac blanc امتحان كامل'], ['bac', 'البكالوريات السابقة', 'مواضيع البكالوريا السابقة الرسمية باك سنوات سابقة أرشيف annales sujets bac corrigés حلول تصحيح 2008 2026'], ['coach', 'أستاذي: خطة اليوم', 'برنامج مراجعة planning'], ['coach/ask', 'اسأل الأستاذ الذكي', 'ذكاء اصطناعي IA محادثة'], ['coach/time', 'تنظيم الوقت في الامتحان', 'توزيع الوقت gestion du temps نصائح'], ['review', 'بطاقات القوانين', 'مراجعة حفظ flashcards'], ['formulas', 'كل القوانين', 'ورقة القوانين formulaire'], ['glossary', 'المصطلحات بثلاث لغات', 'قاموس lexique فرنسية إنجليزية'], ['videos', 'فيديوهات وملخصات PDF', 'يوتيوب youtube تحميل طباعة'], ['index', 'فهرس الملخص، 59 صفحة', ''], ['account', 'حسابي', 'اشتراك دخول كلمة السر'], ['class', 'أقسامي', 'أستاذ تلاميذ واجبات'],
  ...PAPERS.map((p): [string, string, string] => [`bac/${p.key}`, `${nameOf(p)}، ${NAMES[p.st]}`, `موضوع رسمي باك ${p.y} حل تصحيح sujet bac corrigé`])]
const head = (bs: Block[], h?: string) => { const b = h?.startsWith('h-') ? bs[+h.slice(2)] : undefined; return b?.t === 'h' ? b.s.replace(/^(\d+|[IVX]+)\.\s+/, '') : '' }
/** عنوان مكان في التطبيق، أو null إذا لم يوجد: درس أو قسم منه، تمرين، قانون، مصطلح، مخبر، وحدة، صفحة */
export function refTitle(ref: string): string | null {
  const [a, b, c] = ref.split('/'), id = a.slice(a.indexOf('-') + 1), join = (x: string, y: string) => (y ? `${x}: ${y}` : x)
  if (a.startsWith('ex-')) return exercise(id)?.title ?? null
  if (a.startsWith('lesson-')) { const l = LESSONS.find((x) => x.id === id); return l ? join(l.title, head(l.blocks, b)) : null }
  if (a.startsWith('lab-')) return SIMS.find((x) => x.id === id)?.title ?? null
  if (a.startsWith('unit-')) { const u = UNITS[+id - 1], p = PARTS.find(([k]) => k === b); if (!u || (b && !p)) return null; return p ? join(`${p[1]}، ${u.short}`, p[0] in PART[u.n] ? head(PART[u.n][p[0] as keyof (typeof PART)[number]], c) : '') : u.title }
  if (a === 'formulas' && b) return FORMULAS.find((f) => `f-${f.id}` === b)?.name ?? null
  if (a === 'live' && b) return metaOf(b)?.t ?? null
  if (a === 'glossary' && b) return TERMS[+b.slice(2)]?.ar ?? null
  return PAGES.find(([k]) => k === ref)?.[1] ?? null
}
