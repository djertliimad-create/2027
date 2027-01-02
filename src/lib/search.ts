/** البحث داخل كل المحتوى دون إنترنت: فقرات الدروس والملخصات والقوانين والتمارين والمصطلحات والمخابر. ترتيب BM25 مع تطبيع العربية والفرنسية وتصحيح الأخطاء الكتابية */
import { UNITS, unit, type Stream } from '../content/units'
import { SIMS } from '../sims/defs'
import { PARTS, type Block } from './blocks'
import { EXERCISES } from './exercises'
import { LESSONS, PART } from './lessons'
import { FORMULAS, TERMS } from './refs'
import { PAGES, plain } from './file'
import { LIST } from '../live'
import { allHere } from './vault'

export type Kind = 'lesson' | 'summary' | 'formula' | 'ex' | 'term' | 'lab' | 'video' | 'page'
export const KINDS: Record<Kind, string> = { lesson: 'درس', summary: 'ملخص', formula: 'قانون', ex: 'تمرين', term: 'مصطلح', lab: 'مخبر', video: 'فيديو', page: 'صفحة' }
/** ref: مكانه في التطبيق. more: نص يُبحث فيه ولا يُعرض، كحل التمرين */
export interface Doc { ref: string; kind: Kind; unit: number; title: string; sub: string; text: string; more?: string; streams?: Stream[]; extra?: boolean; tex?: string; /** نصه للمشتركين: لا يظهر مقتطف منه لغيرهم */ lock?: boolean }
export interface Hit { d: Doc; score: number; line: string }

// ---- الكلمات ----
const GREEK: Record<string, string> = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', η: 'eta', θ: 'theta', λ: 'lambda', μ: 'mu', π: 'pi', ρ: 'rho', σ: 'sigma', τ: 'tau', φ: 'phi', ω: 'omega' }
const NAMES = new Set([...Object.values(GREEK), 'ln', 'log', 'cos', 'sin', 'tan'])
/** تطبيع الكتابة: بلا تشكيل ولا همزات، والرموز اليونانية بأسمائها، وصيغ LaTeX بلا أوامرها */
export const norm = (s: string) => s.replace(/\\(?:mathrm|text|mathbf)\s*\{/g, '{').replace(/\\([a-zA-Z]+)/g, (_, x: string) => (NAMES.has(x.toLowerCase()) ? ` ${x} ` : ' ')).replace(/\}\s*\{/g, ' ').replace(/[{}_^$\\*]/g, '')
  .toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ٱ/g, 'ا').replace(/\u2044/g, '/').replace(/[α-ω]/g, (c) => (GREEK[c] ? ` ${GREEK[c]} ` : c)).replace(/([a-z])\s?1\/2/g, (_, c: string) => c + '12')
const WORD = /[\u0621-\u064a]+|[a-z][a-z0-9]*|\d+(?:[.,]\d+)?/g
export const words = (s: string) => norm(s).match(WORD) ?? []
const STOP = new Set('في من على علي عن الى الي ما هو هي هل كيف لماذا متى متي اين هذا هذه ذلك تلك التي الذي ان او ثم كل اذا عند عندما مع قد لا لم لن بين حتى حتي كان كانت يكون تكون واحد احد وهو وهي به بها له لها فيه فيها منه منها عنه نحن انا انت اريد ابحث اعطني اشرح لي شرح بدقه معا واش كيفاش علاش وين تاع نتاع باش حنا راه de la le les l d du des un une et en est a au aux the of an to in is for ce cette que quoi comment pour par sur avec'.split(' '))
/** جموع التكسير والكتابات الشائعة: كلها إلى مفرد واحد */
const ONE: Record<string, string> = Object.fromEntries('تمرين:تمارين,تمرينات|قانون:قوانين|حمض:احماض,حموض,حموضه,حمضي,حمضيه|اساس:اسس,اساسي,اساسيه|عمود:اعمده,عمودا|قوه:قوي|نواه:انويه,نوي,نواتي|زمن:ازمنه,زمنيه,زمني|محلول:محاليل|وشيعه:وشائع,وشايع|نابض:نوابض|قمر:اقمار|كوكب:كواكب|شارده:شوارد|تجربه:تجارب|بيان:بيانات,بيانيا,بياني,بيانيه|منحني:منحنيات,منحي|ثابت:ثوابت,ثابته|عنصر:عناصر|كاشف:كواشف|سؤال:اسءله,اسيله|موضوع:مواضيع|درس:دروس|شحنه:شحنات|نظير:نظائر,نظاير|قذيفه:قذائف,قذايف|معادله:معادلات|جسم:اجسام|مقدار:مقادير|وحده:وحدات|طور:اطوار|لبوس:لبوسا|مكثفه:كثفه,المكتفه,مكتفه|معايره:معايرات,عياريه|انشطار:انشطاري|اندماج:اندماجي|تفاضليه:تفاضلي|غاز:غازات,غازي|تفكك:تفككات|سقوط:يسقط,ساقط|بكالوريا:بالكالوريا,بكلوريا,باكالوريا,باك,بكالوري,bac|شعاعي:اشعاعي,اشعاع,اشعه,مشع,مشعه|كهربائي:كهربايي,كهرباييه,كهرباء,كهرباي'.split('|').flatMap((x) => { const [k, v] = x.split(':'); return v.split(',').map((w) => [w, k]) }))
/** النون والتاء هنا من أصل الكلمة */
const WHOLE = new Set('تمرين قانون كربون بروتون نوترون الكترون ميزان برهان تعيين تخزين بيان مكان زمان جريان غليان ذوبان مستوي'.split(' '))
const PRE = /^[وف]?(?:بال|كال|ال|لل)(?=.{3})/, SUF = /(?:يات|ات|ان|ين|ون|يه|ها|هم|ه|ي|ا)$/
/** جذع الكلمة: بلا تعريف ولا علامات الجمع والنسبة */
export function stem(w: string): string {
  if (ONE[w]) w = ONE[w]
  if (w >= '\u0600') { let x = w.replace(PRE, ''); x = ONE[x] ?? x; if (WHOLE.has(x)) return x; const y = x.replace(SUF, ''); return y.length >= 3 ? y : x }
  return w.length > 4 && /^[a-z]+$/.test(w) ? w.replace(/(?:es|e|s|x)$/, '') : w.replace('.', ',')
}
/** «بالمعايرة» و«ومكثفة»: حرف واحد ملتصق بالكلمة */
const clitic = (w: string) => (w.length > 4 && /^[وفبلك]/.test(w) ? stem(w.slice(1)) : '')

// ---- مرادفات: ما يكتبه التلميذ بالفرنسية أو بالدارجة أو باسم آخر ----
const SAME = `condensateur, condo, capacite, كوندونساتور, condansateur = مكثفة
bobine, inductance, self, بوبين = وشيعة
titrage, dosage, دوزاج = معايرة
pile, piles, بطارية, بيل = عمود
esterification = أسترة
hydrolyse = إماهة
radioactivite, radioactif, radioactive, اشعاع = نشاط إشعاعي
desintegration = تفكك
projectile = قذيفة
satellite, قمر صناعي = قمر
chute libre = سقوط حر
chute verticale, parachute = سقوط شاقولي
frottement, frottements = احتكاك
plan incline = مستو مائل
vitesse = سرعة
acceleration = تسارع
energie = طاقة
equilibre = توازن
acide = حمض
base, basique = أساس
reaction = تفاعل
avancement = تقدم
noyau, noyaux = نواة
fission = انشطار
fusion = اندماج
masse = كتلة
force, forces = قوة
poids = ثقل
tension = توتر
courant, intensite = شدة التيار
resistance = مقاومة
constante de temps = ثابت الزمن
tau = ثابت الزمن
charge = شحن
decharge = تفريغ
rendement = مردود
catalyseur = وسيط
equation differentielle, equa diff = معادلة تفاضلية
unite = وحدة قياس
analyse dimensionnelle = تحليل بعدي
courbe, graphe = بيان
pente = ميل
tangente = مماس
conductivite = ناقلية نوعية
conductance, conductimetrie = ناقلية
concentration = تركيز
dilution = تمديد
solution = محلول
quantite de matiere = كمية المادة
tableau d avancement = جدول التقدم
reactif limitant = متفاعل محد
temps de demi reaction, t12 = زمن نصف التفاعل
demi vie, periode radioactive, عمر النصف, نصف العمر = زمن نصف العمر
datation, تاريخ بالكربون, تأريخ, كربون 14, carbone 14 = تأريخ
defaut de masse = نقص كتلي
energie de liaison = طاقة الربط
kepler, كيبلر, كيبلير = كبلر
newton = نيوتن
mouvement = حركة
periode = دور
ressort = نابض
pendule = نواس
oscillation, oscillations, اهتزاز = اهتزازات
amortissement = تخامد
ester = أستر
alcool = كحول
alcalin = أساس
avogadro = أفوغادرو
faraday = فاراداي
quotient de reaction = كسر التفاعل
constante d acidite, pka = ثابت الحموضة
constante d equilibre = ثابت التوازن
oxydation, reduction, redox = أكسدة إرجاع
electrolyse = تحليل كهربائي
regime permanent = نظام دائم
regime transitoire = نظام انتقالي
vitesse limite = سرعة حدية
سعة المكثفة = سعة
interrupteur = قاطعة
generateur = مولد
ph metre, ph metrie = معايرة ph
bilan = حصيلة
energetique = طاقة
demonstration, preuve, اثبت, برهن, إثبات = برهان`
type Rule = { from: string[]; to: string[]; ar: string[] }
const bare = (w: string) => { const x = ONE[w] ?? w.replace(PRE, ''); return ONE[x] ?? x }
const key = (s: string) => words(s).filter((w) => !STOP.has(w)).map(stem)
let rules: Rule[] | undefined
const getRules = () => (rules ??= [...SAME.split('\n').flatMap((l) => { const [a, b] = l.split(' = '), to = key(b), ar = words(b).map(bare); return a.split(', ').map((x) => ({ from: key(x), to, ar })) }), ...TERMS.flatMap((t) => [t.fr, t.en].flatMap((x) => x.split('/')).map((x) => ({ from: key(x), to: key(t.ar.split('/')[0]), ar: words(t.ar.split('/')[0]).map(bare) })))].filter((r) => r.from.length && r.to.length).sort((a, b) => b.from.length - a.from.length))

// ---- الفهرس ----
/** c: عدد فقرات الدرس التي فيها الكلمة. وزن الكلمة يؤخذ من الدرس وحده، فلا يتغير الترتيب كلما أضيفت تمارين */
type Post = { d: number[]; f: number[]; c: number }
export interface Index { docs: Doc[]; post: Map<string, Post>; len: number[]; avg: number; size: number; vocab: string[] }
export function build(docs: Doc[]): Index {
  const post = new Map<string, Post>(), len: number[] = [], seen = new Map<string, string[]>()
  const forms = (w: string) => { let x = seen.get(w); if (!x) { x = STOP.has(w) ? [] : [stem(w)]; const c = x.length && !ONE[w] ? clitic(w) : ''; if (c && c !== x[0]) x.push(c); seen.set(w, x) } return x }
  const all = docs.every((d) => d.kind === 'ex'), core = (d: Doc) => all || d.kind !== 'ex'
  docs.forEach((d, i) => {
    const tf = new Map<string, number>(); let n = 0
    const add = (s: string, k: number) => { for (const w of words(s)) { const xs = forms(w); if (!xs.length) continue; n++; xs.forEach((x, j) => tf.set(x, (tf.get(x) ?? 0) + (j ? k * 0.7 : k))) } }
    add(d.text, 1); const body = n; if (d.more) add(d.more, 0.25); n = 0; add(d.title, d.kind === 'term' || d.kind === 'formula' ? 5 : 4); add(d.sub, 1.2)
    len.push(body + 6); for (const [t, f] of tf) { let p = post.get(t); if (!p) post.set(t, (p = { d: [], f: [], c: 0 })); p.d.push(i); p.f.push(f); if (core(d)) p.c++ }
  })
  return { docs, post, len, avg: len.reduce((a, b) => a + b, 0) / Math.max(1, len.length), size: docs.filter(core).length, vocab: [...post.keys()] }
}
/** عدد التعديلات بين كلمتين، يتوقف عند max: حرف زائد أو ناقص أو مبدل أو حرفان معكوسان */
export function edits(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let p2: number[] = [], p = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let low = i
    for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + +(a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); c.push(v); low = Math.min(low, v) }
    if (low > max) return max + 1
    p2 = p; p = c
  }
  return p[b.length]
}
/** نوع المطلوب في السؤال نفسه: «تمرين عن…»، «قانون…»، «تعريف…» */
const WANT: [RegExp, Kind][] = [[/^(تمرين|exercic|exo|مسال|تطبيق)$/, 'ex'], [/^(قانون|علاق|عبار|صيغ|formul|loi|relation)$/, 'formula'], [/^(درس|cour|lecon)$/, 'lesson'], [/^(ملخص|resum)$/, 'summary'], [/^(تعريف|معن|معني|مصطلح|ترجم|definition)$/, 'term'], [/^(مخبر|محاكا|محاك|simulation|labo|تجرب)$/, 'lab'], [/^(فيديو|فيديوه|video|youtub)$/, 'video']]
/** أفعال الأسئلة: لا تميز موضوعا عن آخر */
const ASK = new Set(['احسب', 'نحسب', 'تحسب', 'حساب', 'نجد', 'نوجد', 'نعين', 'نستنتج', 'نقول', 'اوجد', 'استنتج', 'اكتب', 'كتاب', 'حدد', 'تحديد', 'عين', 'تعيين', 'اثبت', 'بين', 'معرف', 'طريق', 'calcul', 'calculer', 'trouv', 'montrer'].map(stem))
/** دارة كل عنصر: قرابة، وليست مرادفا */
const NEAR: Record<string, string> = { وشيع: 'rl', مكثف: 'rc', rl: 'وشيع', rc: 'مكثف' }
const ORD = ['الاولي', 'الثانيه', 'الثالثه', 'الرابعه', 'الخامسه', 'السادسه', 'السابعه']
interface Term { alts: [string, number][]; w: number }
/** raw: كلمات السؤال كما تُقارن مع النص، والفرنسية منها بعد ترجمتها */
export interface Query { terms: Term[]; want?: Kind; unit?: number; raw: string[]; fixed: string[] }
export function parse(q: string, ix: Index, typing = false): Query {
  let s = norm(q), un: number | undefined
  s = s.replace(new RegExp(`(?:الوحده|وحده|unite)\\s*(?:رقم\\s*)?([1-7]|${ORD.join('|')})(?![\\u0621-\\u064a\\d])`), (_, x: string) => { un = +x || ORD.indexOf(x) + 1; return ' ' })
  const raw = s.match(WORD) ?? [], ws = raw.filter((w) => !STOP.has(w)), use = ws.length ? ws : raw, st = use.map(stem), out: Term[] = [], seen: string[] = [], fixed: string[] = []; let want: Kind | undefined
  for (let i = 0; i < use.length;) {
    const r = getRules().find((r) => r.from.every((x, k) => st[i + k] === x)), k = WANT.find(([x]) => x.test(st[i]))
    if (r && !(r.from.length === 1 && r.to.includes(st[i]))) { r.to.forEach((x, j) => out.push({ alts: [[x, 1], ...(j ? [] : r.from.map((y): [string, number] => [y, 0.8]))], w: 1 })); seen.push(...r.ar); i += r.from.length; continue }
    if (k && use.length > 1) { want ??= k[1]; out.push({ alts: [[st[i], 1]], w: 0.25 }); seen.push(bare(use[i])); i++; continue }
    if (ASK.has(st[i]) && use.length > 1) { out.push({ alts: [[st[i], 1]], w: 0.12 }); i++; continue }
    const w = use[i], alts: [string, number][] = [[st[i], 1]], c = clitic(w); if (c && ix.post.has(c)) alts.push([c, 0.9]); if (NEAR[st[i]]) alts.push([NEAR[st[i]], 0.5])
    seen.push(bare(w))
    const df = ix.post.get(st[i])?.d.length ?? 0
    // آخر كلمة أثناء الكتابة قد تكون ناقصة
    if (typing && i === use.length - 1 && w.length >= 2) ix.vocab.filter((v) => v !== st[i] && v.startsWith(st[i])).map((v) => [v, ix.post.get(v)!.d.length] as const).sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(([v]) => alts.push([v, 0.75]))
    if (!df && alts.length === 1 && w.length >= 5 && !/^\d/.test(w)) {
      const max = st[i].length >= 6 ? 2 : 1, near = ix.vocab.map((v) => [v, edits(st[i], v, max)] as const).filter(([v, e]) => e <= max && v.length >= 3 && !/\d/.test(v)).sort((a, b) => a[1] - b[1] || ix.post.get(b[0])!.d.length - ix.post.get(a[0])!.d.length).slice(0, 4)
      if (near.length) { fixed.push(near[0][0]); const best = near[0][1]; near.forEach(([v, e]) => alts.push([v, e === best ? 0.7 : 0.4])) }
      // خطأ كتابي في كلمة فرنسية: نمر عبر مرادفها العربي
      const fr = /^[a-z]/.test(w) && getRules().find((r) => r.from.length === 1 && edits(st[i], r.from[0], max) <= max); if (fr) fr.to.forEach((v) => alts.push([v, 0.8]))
    }
    out.push({ alts, w: 1 }); i++
  }
  if (st.includes('برهان')) want = 'lesson'
  return { terms: out, want, unit: un, raw: seen, fixed }
}
/** الصيغة سطرا واحدا بلا كسور ولا أقواس ولا فراغات، فتتطابق E=mc² المكتوبة باليد مع صيغ LaTeX. T₀ و T سواء */
export const flat = (s: string) => s.replace(/\\([a-zA-Z]+)/g, (_, x: string) => (NAMES.has(x.toLowerCase()) || x === 'sqrt' ? x : '')).toLowerCase().replace(/√/g, 'sqrt').normalize('NFKD').replace(/[α-ω]/g, (c) => GREEK[c] ?? c).replace(/[−–]/g, '-').replace(/[^a-z0-9=+\-]/g, '').replace(/([a-z])0(?!\d)/g, '$1')
const flats = new WeakMap<Doc, string>()
const eqs = (d: Doc) => { let x = flats.get(d); if (x === undefined) flats.set(d, (x = ` ${(`${d.title} ${d.text}`.match(/\$[^$]+\$/g) ?? []).map(flat).filter((y) => y.includes('=')).join(' ')} `)); return x }
const K1 = 1.4, B = 0.6
/** ترتيب النوع عند التساوي: الشرح أولا، ثم القانون، ثم التمرين */
const BASE: Record<Kind, number> = { lesson: 1.12, formula: 1.05, summary: 0.95, term: 1.06, lab: 1, ex: 0.88, page: 0.9, video: 1 }
export interface Opt { stream?: Stream; kind?: Kind; unit?: number; typing?: boolean; n?: number }
export function find(ix: Index, q: string, o: Opt = {}): { hits: Hit[]; count: Partial<Record<Kind, number>>; q: Query } {
  const p = parse(q, ix, o.typing), N = ix.size, sc = new Map<number, number>(), cov = new Map<number, number>(); let all = 0
  const idf = (n: number) => Math.log(1 + (N - n + 0.5) / (n + 0.5))
  for (const t of p.terms) {
    const got = new Map<number, number>(); let top = 0
    for (const [s, w] of t.alts) { const x = ix.post.get(s); if (!x) continue; const id = idf(x.c); top = Math.max(top, id * w); x.d.forEach((d, i) => { const f = x.f[i], v = w * id * (f * (K1 + 1)) / (f + K1 * (1 - B + (B * ix.len[d]) / ix.avg)); if (v > (got.get(d) ?? 0)) got.set(d, v) }) }
    const need = t.w * (top || idf(0)); all += need
    for (const [d, v] of got) { sc.set(d, (sc.get(d) ?? 0) + t.w * v); cov.set(d, (cov.get(d) ?? 0) + need) }
  }
  // السؤال مساواة مكتوبة: نبحث عن الصيغة نفسها
  const eq = /[^\s=]\s*=\s*[^\s=]/.test(q) ? flat(q.replace(/[\u0600-\u06ff]+/g, ' ')) : '', same = new Map<number, number>()
  if (/[a-z]/.test(eq) && eq.length >= 3) ix.docs.forEach((d, i) => { const t = eqs(d); if (t.includes(` ${eq} `)) same.set(i, 40); else if (t.includes(` ${eq}`)) same.set(i, 26) })
  for (const i of same.keys()) if (!sc.has(i)) sc.set(i, 0)
  const un = o.unit || p.unit, pre: Hit[] = []
  for (const [i, v] of sc) {
    const d = ix.docs[i], c = (cov.get(i) ?? 0) / (all || 1), e = same.get(i) ?? 0; if (c < 0.34 && !e) continue
    let s = (v * c ** 1.6 + e) * BASE[d.kind]
    if (p.want === d.kind) s *= 2.8
    if (un && d.unit !== un) s *= o.unit ? 0 : 0.35
    if (o.stream && d.streams && !d.streams.includes(o.stream)) s *= 0.5
    if (d.extra) s *= 0.85
    if (s > 0) pre.push({ d, score: s, line: '' })
  }
  pre.sort((a, b) => b.score - a.score)
  // إعادة ترتيب الأوائل: الكلمات نفسها بترتيبها أهم من جذوعها
  const top = pre.slice(0, 120)
  if (p.raw.length) for (const h of top) {
    const t = ` ${words(h.d.title).map(bare).join(' ')} `, body = ` ${words(h.d.text).map(bare).join(' ')} `, ws = p.raw
    if (p.raw.length > 1 && body.includes(` ${ws.join(' ')} `)) h.score *= 1.3
    if (t.includes(` ${ws.join(' ')} `)) h.score *= t.trim() === ws.join(' ') ? 1.7 : 1.35
    else { const n = ws.filter((w) => t.includes(` ${w} `)).length; h.score *= 1 + (0.25 * n) / ws.length }
  }
  top.sort((a, b) => b.score - a.score)
  const floor = (top[0]?.score ?? 0) * 0.12, ok = top.filter((h) => h.score >= floor), count: Partial<Record<Kind, number>> = {}
  for (const h of ok) count[h.d.kind] = (count[h.d.kind] ?? 0) + 1
  const hits = (o.kind ? ok.filter((h) => h.d.kind === o.kind) : ok).slice(0, o.n ?? 40), stems = new Set(p.terms.flatMap((t) => t.alts.map(([s]) => s)))
  for (const h of hits) h.line = snippet(h.d, stems)
  return { hits, count, q: p }
}

// ---- المقتطف ----
const isHit = (w: string, set: Set<string>) => { const n = words(w); return n.length === 1 && !STOP.has(n[0]) && (set.has(stem(n[0])) || (n[0].length > 4 && set.has(clitic(n[0])))) }
/** أقرب سطر إلى السؤال، والكلمات المطابقة بين ** و ** */
function snippet(d: Doc, set: Set<string>): string {
  if (!d.text) return ''
  let best = '', top = -1
  for (const raw of d.text.split('\n')) {
    const l = raw.replace(/^(?:## |- )/, '').replace(/\$\$/g, '$').replace(/^\s*\|\s*/, '').replace(/ \| /g, ' · ').replace(/^\[(رسم: .*)\]$/, '$1').trim(); if (l.length < 4) continue
    const got = new Set(words(l).filter((w) => !STOP.has(w)).flatMap((w) => [stem(w), clitic(w)]).filter((s) => s && set.has(s))), v = got.size * 10 + (raw.startsWith('## ') ? -4 : 0) + (/[\u0600-\u06ff]/.test(l) ? 1 : 0)
    if (v > top) { top = v; best = l }
  }
  return mark(cut(best.replace(/\*\*/g, '').replace(/\{#\w+\}/g, ''), set), set)
}
/** يقص السطر الطويل حول أول كلمة مطابقة، ولا يقطع صيغة */
function cut(l: string, set: Set<string>, max = 190): string {
  const xs = l.split(/(\$[^$]+\$|\s+)/).filter(Boolean); if (l.length <= max) return l
  let i = Math.max(0, xs.findIndex((x) => !x.startsWith('$') && isHit(x, set))), from = i, n = 0; while (from > 0 && n < 50) n += xs[--from].length
  let out = '', to = from; while (to < xs.length && out.length < max) out += xs[to++]
  return `${from ? '… ' : ''}${out.trim()}${to < xs.length ? ' …' : ''}`
}
export const mark = (l: string, set: Set<string>) => l.split(/(\$[^$]+\$)/).map((x) => (x.startsWith('$') ? x : x.replace(/[\u0621-\u0652]+|[A-Za-zÀ-ÿ]+/g, (w) => (isHit(w, set) ? `**${w}**` : w)))).join('')

// ---- محتوى التطبيق ----
/** يقسم الكتل إلى فقرات عند كل عنوان، مع رقم الكتلة الذي تفتح عنده الصفحة */
const cutAt = (bs: Block[]) => { const at = bs.flatMap((b, i) => (b.t === 'h' ? [i] : [])), out: { h: number; title: string; bs: Block[] }[] = []; if ((at[0] ?? bs.length) > 0) out.push({ h: -1, title: '', bs: bs.slice(0, at[0]) }); at.forEach((i, k) => out.push({ h: i, title: (bs[i] as { s: string }).s.replace(/^(\d+|[IVX]+)\.\s+/, ''), bs: bs.slice(i + 1, at[k + 1]) })); return out }
let main: Index | undefined, whole = false
/** يُبنى الفهرس عند أول بحث فقط، ومرة ثانية في نسخة الخادم حين تصل الحلول كلها */
export const content = (): Index => (main && whole === allHere() ? main : ((whole = allHere()), (main = build([
  ...LESSONS.map((l): Doc => ({ ref: `lesson-${l.id}`, kind: 'lesson', unit: l.unit, title: l.title, sub: l.fr, text: l.blocks.flatMap((b) => (b.t === 'h' ? [b.s] : [])).join('، '), streams: l.streams, extra: l.extra && !unit(l.unit).extra })),
  ...LESSONS.flatMap((l) => cutAt(l.blocks).filter((c) => c.h >= 0).map((c): Doc => ({ ref: `lesson-${l.id}/h-${c.h}`, kind: 'lesson', unit: l.unit, title: c.title, sub: `${l.title} ${l.fr}`, text: plain(c.bs), streams: l.streams, extra: l.extra && !unit(l.unit).extra }))),
  ...UNITS.flatMap((u) => ([['summary', 'ملخص الدرس'], ['data', 'البيانات'], ['ideas', 'أهم الأفكار'], ['apps', 'تطبيقات مباشرة']] as const).flatMap(([k, name]) => cutAt(PART[u.n][k]).map((c): Doc => ({ ref: `unit-${u.n}/${k}${c.h < 0 ? '' : `/h-${c.h}`}`, kind: k === 'apps' ? 'ex' : 'summary', unit: u.n, title: c.title || `${name}: ${u.short}`, sub: `${name} ${u.short}`, text: plain(c.bs), streams: u.streams, lock: k === 'ideas' || k === 'apps' })))),
  ...UNITS.flatMap((u) => PARTS.slice(1).filter(([k]) => k === 'labs' || k === 'videos' || cutAt(PART[u.n][k as keyof (typeof PART)[number]] ?? []).every((c) => c.h >= 0)).map(([k, l]): Doc => ({ ref: `unit-${u.n}/${k}`, kind: 'page', unit: u.n, title: `${l}: ${u.short}`, sub: u.fr, text: '', streams: u.streams }))),
  ...FORMULAS.map((f): Doc => ({ ref: `formulas/f-${f.id}`, kind: 'formula', unit: f.unit, title: f.name, sub: unit(f.unit).short, text: `$${f.tex}$\n${f.note}`, tex: f.tex, streams: unit(f.unit).streams })),
  ...EXERCISES.map((e): Doc => ({ ref: `ex-${e.id}`, kind: 'ex', unit: e.unit, title: e.title, sub: `${e.group} ${e.source}`.trim(), text: [plain(e.intro), ...e.steps.map((s) => s.q)].join('\n'), more: e.steps.map((s) => plain(s.a)).join('\n'), streams: e.streams })),
  ...TERMS.map((t, i): Doc => ({ ref: `glossary/t-${i}`, kind: 'term', unit: t.unit, title: t.ar, sub: `${t.fr} · ${t.en}`, text: t.def })),
  ...SIMS.map((d): Doc => ({ ref: `lab-${d.id}`, kind: 'lab', unit: d.unit, title: d.title, sub: d.fr, text: '', streams: unit(d.unit).streams })),
  ...UNITS.map((u): Doc => ({ ref: `unit-${u.n}`, kind: 'page', unit: u.n, title: `الوحدة ${u.n}: ${u.title}`, sub: u.fr, text: u.blurb, streams: u.streams })),
  ...LIST.map((m): Doc => ({ ref: `live/${m.id}`, kind: 'page', unit: m.n, title: `ورقة حية: ${m.t}`, sub: 'غيّر المعطيات', text: m.tool ?? '', streams: unit(m.n).streams })),
  ...PAGES.map(([ref, title, x]): Doc => ({ ref, kind: 'page', unit: 0, title, sub: x, text: '' })),
]))))
export const search = (q: string, o?: Opt) => find(content(), q, o)
let vids: Index | undefined
/** الفيديوهات فهرس مستقل: قائمتها كبيرة ولا تُحمّل إلا في صفحة البحث */
export const searchVideos = (vs: { id: string; title: string; by: string; unit: number; kind: string }[], q: string, n = 6) => find((vids ??= build(vs.map((v): Doc => ({ ref: v.id, kind: 'video', unit: v.unit, title: v.title, sub: `${v.by} ${v.kind} ${v.unit ? unit(v.unit).short : ''}`, text: '' })))), q, { n }).hits.map((h) => vs.find((v) => v.id === h.d.ref)!)
/** ردود قصيرة داخل المحادثة: لا موضوع فيها يُبحث عنه */
const OKAY = new Set('نعم اي ايه اجل اكمل كمل واصل تابع زيد فهمت افهم فهمتش مافهمتش حسنا طيب موافق صحيح خطا شكرا يعطيك الصحه ok oui non yes no merci thanks continue'.split(' '))
/** ما يقرؤه الأستاذ الذكي قبل الجواب: أقرب فقرات التطبيق إلى السؤال، ومعها معرّفها ليذكره */
export function passages(q: string, stream: Stream, o: { budget?: number; n?: number; sol?: boolean; skip?: string } = {}): { ref: string; text: string }[] {
  let left = o.budget ?? 7000; const out: { ref: string; text: string }[] = [], r = search(q.slice(0, 400), { stream, n: 14 })
  if (words(q).every((w) => STOP.has(w) || OKAY.has(w)) || !r.q.terms.some((t) => t.w >= 1 && t.alts.some(([s]) => s.length >= 2))) return out
  for (const { d, score } of r.hits) {
    if (score < r.hits[0].score * 0.3) break
    if (out.length >= (o.n ?? 6) || left < 300) break
    if (d.kind === 'page' || d.kind === 'lab' || (o.skip && (d.ref === o.skip || d.ref.startsWith(o.skip + '/')))) continue
    const t = `${d.title}${d.sub ? ` (${d.sub})` : ''}\n${d.text}${o.sol && d.more ? `\nالحل النموذجي: ${d.more}` : ''}`.slice(0, Math.min(left, 2200)); left -= t.length; out.push({ ref: d.ref, text: t })
  }
  return out
}
