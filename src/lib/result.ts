/** جواب عددي يكتبه التلميذ قبل كشف الحل: نستخرج من الحل القيمة المطلوبة ووحدتها، ونقول له أصحيح هو وأين الخطأ المحتمل، دون أن نكشف القيمة */
import { bare, clean, UNIT } from './evaltex.ts'
import { strings, type Block, type Exercise } from './blocks.ts'

/** ما يُسأل عنه في السؤال: رمزه، وقيمته، ووحدته كما تُعرض */
export interface Target { sym: string; v: number; unit: string; /** عدد لا يقبل التقريب: Z و A وعدد الأنوية */ whole?: true; /** قيمة تُقرأ من بيان: نقبل فرقا أكبر */ graph?: true }
const MATH = /\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g, NUM = /^([+-]?\d+(?:,\d+)?)(?:\s*(?:\\times|\\cdot)\s*10\^(?:\{([+-]?\d+)\}|(\d)))?$|^([+-]?)10\^(?:\{([+-]?\d+)\}|(\d))$/
const norm = (t: string) => clean(t.replace(/\{,\}/g, ',').replace(/(\d)(?:\\[,; ]|~)(?=\d{3}(?!\d))/g, '$1'))
/** عدد مكتوب وحده، بصيغته العادية أو العلمية */
export function plainNumber(t: string): number | undefined { const m = NUM.exec(t.trim()); if (!m) return; return +(m[1] !== undefined ? `${m[1].replace(',', '.')}e${m[2] ?? m[3] ?? 0}` : `${m[4] ?? ''}1e${m[5] ?? m[6]}`) }
/** الرمز دون فراغات ولا أقواس زائدة، للمقارنة */
const key = (t: string) => t.replace(/\\(?:,|;|!|:| )|\s|~/g, '').replace(/\\mathrm\{([^{}]*)\}/g, '$1').replace(/_\{(\w)\}/g, '_$1').replace(/\^\{(\w)\}/g, '^$1').replace(/\\[dt]frac/g, '\\frac')
const SYM = /^(?:\\Delta\s*|\\lvert\s*)?(?:\\?[A-Za-z]+'?|\\mathrm\{[^{}]+\}|\\(?:bar|overline)\{[^{}]+\})(?:_(?:\{(?:[^{}]|\{[^{}]*\})*\}|\\?\w+))?(?:\^(?:\{[^{}]*\}|\w))?(?:\((?:[^()=]{1,12}|\\mathrm\{[^{}]*\})\))?(?:\s*\\rvert)?$/
export interface Found { sym: string; v: number; unit: string; tex: string }
/** كل «رمز = … = عدد وحدة» في نص */
export function results(src: string): Found[] {
  const out: Found[] = []
  for (const m of src.matchAll(MATH)) for (const chunk of norm(m[1] ?? m[2]).split(/\\(?:Rightarrow|Longrightarrow|Leftrightarrow|implies|iff|to|qquad|quad|text\{[^}]*\})|;/)) {
    const sides = chunk.split(/=|\\approx|\\simeq/).map((x) => x.trim()); if (sides.length < 2) continue
    const sym = sides[0].replace(/^[\s,،]+/, ''), last = sides.at(-1)!.replace(/[.,،]\s*$/, ''); if (!SYM.test(sym)) continue
    const v = plainNumber(bare(last)); if (v === undefined || !v) continue
    const us = [...last.matchAll(UNIT)].map((x) => x[0]).join('\\ '), pc = /\\%/.test(last)
    out.push({ sym, v, unit: pc ? '\\%' : us, tex: chunk.trim() })
  }
  return out
}
/** نص الكتل، والصيغ بين علامتيها */
const txt = (bs: Block[]) => strings(bs).map((x) => (x.math ? `$$${x.s}$$` : x.s)).join('\n')
const same = (a: number, b: number, t = 0.012) => Math.abs(a - b) <= t * Math.max(Math.abs(a), Math.abs(b))
/** سؤال عن قيمة. أفعال الإثبات تكفي حين يذكر السؤال رمز المطلوب، ولا تكفي وحدها */
const CALC = /احسب|أحسب|شداتها|أوجد|إيجاد|جد |استخرج|عيّن|عين |كم |قيمة|حدد|استنتج|قدّر|متى|ما أكبر|ما أصغر|ما (?:قوة|المسافة|المدة|الزمن)|(?:في|بعد|عند|على|من) أي (?:لحظة|ارتفاع|بعد|مسافة|زمن|يوم)|بأي سرعة|أي سعة/, PROVE = /تحقق|بيّن|أثبت|تأكد/
/** ما يذكره السؤال بالكلمات ووحدته: تمنع أن نطلب كتلة وسيطة حين يُسأل عن نسبة */
const word = (w: string) => new RegExp(`(?:^|[^\\u0621-\\u064a])[وفبلك]?(?:ال|لل|ل)?(?:${w})`)
const NOUN = ([['نسب[ةت]|مردود|نقاو[ةت]|كسر', /^$|%/], ['سرع[ةت]', /m\/s|km\/h|s\^\{-1\}|min\^\{-1\}|\/min|\/s|\/h/], ['تسارع', /s\^2|N\/kg|s\^\{-2\}/], ['طاق[ةت]|عمل', /J|eV/], ['كتل[ةت]|كيلوغرام', /g\b|g\}|\bu\b|\bt\b/], ['قو[ةت]|شد[ةت]|توتر الخيط|رد الفعل|دافع[ةت]', /N|A/], ['توتر|قوة محركة|قوته المحركة', /V|N/], ['زمن|لحظ[ةت]|مد[ةت]|عمر|دور|وقت|سنة|تاريخ|يوم', /s\}?$|min|h|j|ans/], ['ثابت التفكك|ثابت النشاط', /\^\{-1\}/], ['تركيز', /mol|g\/L/], ['تقدم', /mol/], ['حجم', /L|m\^3/], ['مساف[ةت]|طول|ارتفاع|بعد |نصف القطر|مدى|استطال[ةت]|سعة الاهتزاز', /m/], ['سع[ةت]', /F|m/], ['ذاتي[ةت]', /H/], ['مقاوم[ةت]', /Omega/], ['نشاط', /Bq|Ci/], ['ضغط', /Pa|bar/], ['استطاع[ةت]', /W/], ['ناقلي[ةت]', /S/], ['شحن[ةت]|كهرباء', /C|Ah/], ['النقص الكتلي|نقصه الكتلي', /u|kg/]] as [string, RegExp][]).map(([w, u]) => [word(w), u] as const)
const fits = (q: string, unit: string) => { const ns = NOUN.filter(([w]) => w.test(q)), u = unit.replace(/\\mathrm|\\,|\s/g, ''); return !ns.length || /كم (?!من الزمن|من الوقت)/.test(q) || (!u && /ثابت|pH|pK|عدد|\\tau/.test(q)) || ns.some(([, x]) => x.test(u)) }
/** المطلوب عدديا في سؤال: رمز ورد في السؤال وحُسب في حله مرة واحدة، ولم تُعط قيمته في النص. وإن لم يرد أي رمز، فالنتيجة الوحيدة في الحل */
export function targets(e: Pick<Exercise, 'intro' | 'steps'>, i: number): Target[] {
  const { q, a } = e.steps[i], sol = results(txt(a)).filter((f) => !/\^\{?2\}?$/.test(f.sym)); if (!sol.length) return []
  const given = [txt(e.intro), ...e.steps.slice(0, i + 1).map((s) => s.q)].join('\n'), known = results(given), nums = [...given.matchAll(MATH)].flatMap((m) => norm(m[1] ?? m[2]).split(/=|\\approx|\\simeq|;|\\quad|\\qquad/).map((x) => plainNumber(bare(x)))).filter((x) => x !== undefined)
  const asked = [...q.matchAll(MATH)].map((m) => key(norm(m[1] ?? m[2]))), hit = (s: string) => asked.some((x) => x === key(s) || x.split('=')[0] === key(s))
  const by = new Map<string, Found[]>(); for (const f of sol) by.set(key(f.sym), [...(by.get(key(f.sym)) ?? []), f])
  // قيمتان مختلفتان لرمز واحد: لا نعرف أيهما المطلوب
  const fine = [...by.values()].filter((fs) => fs.every((f) => same(f.v, fs[0].v, 0.02) && f.unit === fs[0].unit)).map((fs) => fs.at(-1)!).filter((f) => !known.some((k) => key(k.sym) === key(f.sym)) && !nums.some((x) => same(x!, f.v, 0.004)))
  const graph = /بيان|المنحن|الشكل|المماس/.test(q)
  const put = (f: Found): Target => ({ sym: f.sym, v: f.v, unit: f.unit, ...(graph && { graph }), ...(!f.unit && Number.isInteger(f.v) && Math.abs(f.v) <= 300 && { whole: true as const }) })
  const calc = CALC.test(q); if (!calc && !PROVE.test(q)) return []
  const named = fine.filter((f) => hit(f.sym)); if (named.length) return named.slice(0, 3).map(put)
  // قيمة التقدم وحدها حين يُسأل عن شيء آخر: خطوة وسيطة لا الجواب
  return calc && by.size === 1 && fine.length === 1 && (!/^x/.test(fine[0].sym) || /تقدم/.test(q)) && fits(q, fine[0].unit) ? [put(fine[0])] : []
}

/** ما يُسأل عنه، ولو لم يصل الحل: القيمة حينها غير معروفة هنا، والخادم هو الذي يصحح */
export const asks = (e: Pick<Exercise, 'intro' | 'steps'>, i: number): Target[] => { const ts = targets(e, i); return ts.length ? ts : (e.steps[i].ask ?? []).map((t) => ({ ...t, v: NaN })) }

const SUP: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '' }
/** ما يكتبه التلميذ: 3,2 أو 3.2 أو ٣٫٢ أو 3,2×10⁻³ أو 3.2x10^-3 أو 3,2.10-3 أو 3.2e-3 أو 2/3. الوحدة بعد العدد تُهمل */
export function readNumber(raw: string): number | undefined {
  let t = raw.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[٫،]/g, ',').replace(/[−–]/g, '-').replace(/[\u200e\u200f\u2066-\u2069\s]/g, '').replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g, (_, x: string) => '10^' + [...x].map((c) => SUP[c]).join(''))
  t = t.replace(/^[^\d+-]*=/, '').replace(/\*\*/g, '^').replace(/[×xX*·](?=10(?:\^|[+-]\d|$|\D))/, 'E').replace(/^([+-]?\d+(?:[.,]\d+)?)[.](?=10\^)/, '$1E').replace(/^([+-]?)10\^/, '$11E10^')
  const f = /^([+-]?\d+(?:[.,]\d+)?)\/(\d+(?:[.,]\d+)?)$/.exec(t); if (f) { const v = +f[1].replace(',', '.') / +f[2].replace(',', '.'); return Number.isFinite(v) ? v : undefined }
  const m = /^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+))(?:E10(?:\^?\(?([+-]?\d+)\)?)?|e([+-]?\d+))?(?:[a-zA-ZµμΩ°%\u0600-\u06ff].*)?$/.exec(t); if (!m) return
  const v = +`${m[1].replace(',', '.').replace(/^([+-]?)\./, '$10.')}e${m[2] ?? m[3] ?? (t.includes('E10') ? 1 : 0)}`; return Number.isFinite(v) ? v : undefined
}
export type Verdict = 'ok' | 'near' | 'sign' | 'ten' | 'time' | 'two' | 'bad'
/** ماذا نقول للتلميذ: الحكم وأين يبحث عن خطئه، دون ذكر القيمة */
export const SAY: Record<Verdict, string> = {
  ok: 'صحيح.', near: 'قريب. احتفظ بأرقام أكثر في الحسابات الوسيطة، ولا تقرّب إلا في النهاية.', sign: 'العدد صحيح والإشارة خاطئة.',
  ten: 'الأرقام صحيحة لكن قوة العشرة خاطئة. راجع تحويل الوحدات، واكتب الجواب بالوحدة المطلوبة.', time: 'راجع تحويل الوحدة: ثانية ودقيقة وساعة، أو m/s و km/h.', two: 'ينقصك أو يزيدك المعامل 2. راجع القانون والأعداد الستوكيومترية.', bad: 'غير صحيح. راجع القانون، ثم التعويض، ثم الوحدات.',
}
export function check({ sym, v, whole, graph }: Target, x: number): Verdict {
  const off = (a: number, b = v) => Math.abs(a - b) / Math.abs(b), ph = /^\\mathrm\{p(H|K)/.test(sym.replace(/\s/g, ''))
  if (whole) return Math.abs(x - v) < 0.005 * Math.max(1, Math.abs(v)) && Math.abs(x - v) < 0.3 ? 'ok' : x === -v ? 'sign' : 'bad'
  if (ph) return Math.abs(x - v) <= 0.06 ? 'ok' : Math.abs(x - v) <= 0.3 ? 'near' : 'bad'
  // قيمة معطاة بأرقام كثيرة، كطاقات الربط والفروق الكتلية، تحتاج دقة أكبر
  const digits = v.toPrecision(9).replace(/e.*/, '').replace(/[-.]/g, '').replace(/^0+|0+$/g, '').length, [t, far] = graph ? [0.08, 0.2] : digits > 4 ? [0.002, 0.01] : digits === 4 ? [0.01, 0.04] : [0.025, 0.08]
  if (off(x) <= t) return 'ok'; if (off(-x) <= t) return 'sign'; if (off(x) <= far) return 'near'
  const r = Math.abs(x / v), l = Math.log10(r), k = Math.round(l)
  if (k && Math.abs(l - k) < 0.011) return 'ten'
  for (const u of [60, 3600, 3.6, 86400, 24]) if (Math.abs(r / u - 1) < 0.02 || Math.abs(r * u - 1) < 0.02) return 'time'
  return [2, 4].some((u) => Math.abs(r / u - 1) < 0.02 || Math.abs(r * u - 1) < 0.02) ? 'two' : 'bad'
}
