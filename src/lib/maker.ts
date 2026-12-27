/** مولد الفروض: يختار من تمارين التطبيق ما يناسب الوحدات والمدة والهيكلة، ثم يوزع 20 نقطة على الأسئلة */
import { unit, type Stream } from '../content/units'
import { CHECK, READ, perPoint, total } from './coach'
import { EXERCISES, forStream, theory, type Block, type Exercise } from './content'
import { find } from './mine'
import { EXPERIMENT } from './papers'

export type Kind = 'quiz' | 'exam' | 'bac'
export interface Want { stream: Stream; units: number[]; /** دقائق، أو 0 لموضوع كامل بمدة البكالوريا */ min: number; /** 1 سهل، 2 متوسط، 3 صعب، 0 منوع */ level: number; kind?: Kind }
export const KINDS: [Kind, string, string][] = [['quiz', 'فرض محروس', 'تمرين أو تمرينان في وقت قصير.'], ['exam', 'اختبار فصلي', 'ثلاثة تمارين على 6 و7 و7 نقاط، آخرها تجريبي.'], ['bac', 'بكالوريا تجريبية', 'موضوعان كاملان بهيكلة دليل الديوان، يختار التلميذ واحدا.']]
export const TIMES: Record<Kind, number[]> = { quiz: [60, 90, 120], exam: [180, 120, 0], bac: [0] }
/** نقاط تمارين موضوع البكالوريا: دليل بناء الاختبار (الديوان الوطني، 2016)، وعليه موضوعا 2026. آخر تمرين هو الجزء الثاني */
export const OFFICIAL: Record<Stream, number[]> = { SE: [6, 7, 7], M: [4, 4, 6, 6], TM: [4, 4, 6, 6] }
/** هيكلة الورقة، أو لا شيء حين تُوزع النقاط حسب طول التمارين */
export const planOf = (w: Want): number[] | undefined => (w.kind === 'bac' || (w.kind === 'exam' && !w.min) ? OFFICIAL[w.stream] : w.kind === 'exam' && w.min >= 180 ? [6, 7, 7] : undefined)
/** تمارين مبنية على تجربة أو قياس: تصلح للجزء الثاني */
export const LAB = new Set(['kin-iodine kin-zinc bac23-fe bac15-zn bac15-thio bac18-iodine bac12-iodine bac14-h2o2 tit-h2o2 tit-bromate tit-persulfate tit-javel con-lactic con-tablet con-benzyl con-zinc-iodine con-chalk con-ester-two con-tertiobutyl gas-zinc gas-bicarbonate gas-h2o2 gas-coffee gas-calcium gas-cosmetic gas-stoich fall-kv2 fall-power fall-co2 inc-chrono inc-pulley inc-pull inc-strobe proj-angle elec-rc el-cst el-lamps el-scope rc-ln rc-match rl-train rl-emf rl-core mix-kit mix-phone mix-shared acid-ethanoic acid-vinegar acid-ammonia ac-sigma ac-line ka-log pr-milk pr-indic ti-table ti-strong ti-two ti-soda ti-ammonia ti-benzoic ti-descaler ti-cond ti-judge pf-during nu-geiger chem-ester es-titration es-family es-four es-dean es-sapon-sigma pl-volt osc-spring os-t2m os-pend-g os-tc os-lc'.split(' '), EXPERIMENT].flat())
export const chem = (e: { unit: number }) => unit(e.unit).kind === 'كيمياء'
export const length = (w: Want) => w.min || total(w.stream)
/** وقت الحل الفعلي: دون القراءة والمراجعة. الموضوع القصير يحتاج منهما أقل */
export const work = (w: Want) => { const t = length(w); return t - Math.round(((READ + CHECK) * t) / total(w.stream)) }
/** تقدير بنقاط التمرين الأصلية: 9 دقائق للنقطة، أو 12 لشعبتي الرياضيات */
export const solve = (e: Exercise, s: Stream) => Math.round(e.pts * perPoint(s))
export const pool = (w: Want) => forStream(EXERCISES, w.stream).filter((e) => w.units.includes(e.unit))
const need = (w: Want) => (length(w) <= 60 ? [1, 2] : length(w) <= 120 ? [2, 3] : [3])
/** ما ينقص التمرين من تدرج الدليل: بداية مباشرة ونهاية فيها تحليل */
const steep = new Map<string, number>()
const uneven = (e: Exercise) => { let v = steep.get(e.id); if (v === undefined) { const l = e.steps.map((x) => levelOf(x.q)); steep.set(e.id, (v = (l[0] === 3 ? 1 : 0) + (l.length > 2 && !l.slice(-2).includes(3) ? 1 : 0))) } return v }
/** عيوب تراها المراجعة: تمرين بلا تدرج، أو تمرينان من الموضوع نفسه */
const flaws = (xs: Exercise[]) => xs.reduce((a, e, i) => a + uneven(e) * 0.45 + (e.group && xs.some((x, j) => j < i && x.unit === e.unit && x.group === e.group) ? 1.2 : 0), 0)
/** يجرب تركيبات عشوائية ويأخذ أقربها إلى المدة، وأكثرها تغطية للوحدات. keep: تمارين يثبتها الأستاذ */
export function draw(w: Want, keep: string[] = [], avoid: string[] = [], rnd = Math.random): string[] {
  const all = pool(w).filter((e) => !theory(e)), fixed = keep.flatMap((id) => find(id) ?? []), free = all.filter((e) => !keep.includes(e.id) && !avoid.includes(e.id)), aim = work(w), sizes = need(w)
  if (!free.length) return keep
  let best = fixed, cost = Infinity
  for (let k = 0; k < 900; k++) {
    const n = Math.max(fixed.length + 1, sizes[k % sizes.length]), xs = [...fixed]
    while (xs.length < n) { const used = new Set(xs.map((e) => e.unit)), fresh = free.filter((e) => !xs.includes(e) && !used.has(e.unit)), from = fresh.length ? fresh : free.filter((e) => !xs.includes(e)); if (!from.length) break; xs.push(from[Math.floor(rnd() * from.length)]) }
    const t = xs.reduce((a, e) => a + solve(e, w.stream), 0), units = new Set(xs.map((e) => e.unit)).size, miss = Math.max(0, Math.min(w.units.length, xs.length) - units) * 0.8 + Math.max(0, Math.min(w.units.length, sizes.at(-1)!) - units) * 0.35, hard = w.level ? xs.reduce((a, e) => a + Math.abs(e.level - w.level), 0) / xs.length : 0
    const c = (Math.abs(t - aim) / aim) * (t > aim ? 5 : 3.5) + miss + hard * 0.7 + flaws(xs); if (c < cost) { cost = c; best = xs }
  }
  return best.sort((a, b) => w.units.indexOf(a.unit) - w.units.indexOf(b.unit)).map((e) => e.id)
}
/** ورقة بهيكلة محددة: لكل خانة نقاطها، والخانة الأخيرة تجريبية. إذا كانت الأخيرة كيمياء فالباقي فيزياء، وإلا فالتي قبلها كيمياء */
export function drawPlan(w: Want, plan: number[], last: 'كيمياء' | 'فيزياء', avoid: string[] = [], rnd = Math.random, covered: number[] = []): string[] {
  const all = pool(w).filter((e) => !theory(e)), fresh = all.filter((e) => !avoid.includes(e.id)), aim = work(w), n = plan.length, want = plan.map((_, i) => (i === n - 1 ? last === 'كيمياء' : i === n - 2 && last === 'فيزياء'))
  const lists = plan.map((p, i) => {
    const fit = (xs: Exercise[]) => xs.filter((e) => e.steps.length <= p * 4), kind = (xs: Exercise[]) => xs.filter((e) => chem(e) === want[i]), lab = (xs: Exercise[]) => (i === n - 1 ? xs.filter((e) => LAB.has(e.id)) : xs)
    return [lab(kind(fit(fresh))), lab(kind(fit(all))), kind(fit(fresh)), lab(fit(fresh)), fit(fresh), fit(all), all].find((xs) => xs.length) ?? []
  })
  let best: Exercise[] = [], cost = Infinity
  for (let k = 0; k < 1500; k++) {
    const xs: Exercise[] = []
    // الخانة التجريبية أولا: خياراتها أقل
    for (const i of [n - 1, ...plan.keys()].slice(0, n)) { const used = new Set(xs.map((e) => e?.unit)), free = lists[i].filter((e) => !xs.includes(e)), other = free.filter((e) => !used.has(e.unit)), from = other.length ? other : free; if (from.length) xs[i] = from[Math.floor(rnd() * from.length)] }
    const ys = xs.filter(Boolean), t = ys.reduce((a, e) => a + solve(e, w.stream), 0), units = new Set(ys.map((e) => e.unit)).size, hard = w.level ? ys.reduce((a, e) => a + Math.abs(e.level - w.level), 0) / ys.length : 0
    const c = (Math.abs(t - aim) / aim) * (t > aim ? 5 : 3) + ys.reduce((a, e) => a + Math.abs(solve(e, w.stream) - (aim * plan[xs.indexOf(e)]) / 20), 0) / aim + (n - ys.length) * 9 + Math.max(0, Math.min(w.units.length, n) - units) * 0.8 + hard * 0.7 + flaws(ys) - (covered.length ? new Set(ys.map((e) => e.unit).filter((u) => !covered.includes(u))).size * 0.6 : 0)
    if (c < cost) { cost = c; best = ys }
  }
  return best.map((e) => e.id)
}
/** الورقة كاملة: موضوع واحد، أو موضوعان مختلفان للبكالوريا */
export function compose(w: Want, avoid: string[] = [], rnd = Math.random): string[][] {
  const plan = planOf(w)
  if (!plan) return [draw(w, [], avoid, rnd)]
  const both = (['كيمياء', 'فيزياء'] as const).filter((k) => w.units.some((n) => unit(n).kind === k)), first = both[Math.floor(rnd() * both.length)] ?? 'كيمياء', one = drawPlan(w, plan, first, avoid, rnd)
  return w.kind === 'bac' ? [one, drawPlan(w, plan, both.find((k) => k !== first) ?? first, [...avoid, ...one], rnd, one.map((id) => find(id)!.unit))] : [one]
}
/** تمرين بديل من الوحدة نفسها وبطول قريب، وتجريبي إن كان الأول تجريبيا */
export function swap(w: Want, ids: string[], id: string, seen: string[] = [], rnd = Math.random): string {
  const e = find(id)!, same = forStream(EXERCISES, w.stream).filter((x) => x.unit === e.unit && !theory(x) && !ids.includes(x.id)), lab = same.filter((x) => LAB.has(x.id)), xs = LAB.has(id) && lab.length ? lab : same, fresh = xs.filter((x) => !seen.includes(x.id)), from = (fresh.length ? fresh : [...xs]).sort((a, b) => Math.abs(a.pts - e.pts) - Math.abs(b.pts - e.pts)).slice(0, 6)
  return from.length ? from[Math.floor(rnd() * from.length)].id : id
}
/** يقسم عددا من الأجزاء حسب الأوزان، ولكل سؤال جزء واحد على الأقل */
export function share(ws: number[], parts: number): number[] {
  const sum = ws.reduce((a, b) => a + b, 0), out = ws.map(() => 1); let left = parts - ws.length
  if (left < 0) return out
  const raw = ws.map((x) => (x / sum) * parts - 1).map((x) => Math.max(0, x)), k = left / (raw.reduce((a, b) => a + b, 0) || 1), f = raw.map((x) => x * k)
  f.forEach((x, i) => { out[i] += Math.floor(x); left -= Math.floor(x) })
  f.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => out[i]++)
  return out
}
/** تمرين في الورقة: أسئلة حذفها الأستاذ، ونقاط كتبها بنفسه (بأرباع النقطة)، ومستويات صححها */
export interface Item { id: string; off?: number[]; q?: number[]; lv?: Record<number, number> }
export interface Graded { e: Exercise; it: Item; /** أرقام الأسئلة الباقية */ on: number[]; pts: number; steps: number[] }
/** السلم من 20: نقاط كل تمرين بأنصاف النقاط (أو كما في الهيكلة)، ونقاط كل سؤال بأرباعها. ما كتبه الأستاذ لا يتغير، والباقي يوزع على ما بقي */
export function grade(items: Item[], plan?: number[], by: (id: string) => Exercise | undefined = find): Graded[] {
  const xs = items.flatMap((it) => { const e = by(it.id); return e ? [{ e, it, on: e.steps.map((_, i) => i).filter((i) => !it.off?.includes(i)) }] : [] }).filter((x) => x.on.length)
  const own = (x: (typeof xs)[number]) => (x.it.q ? x.on.reduce((a, i) => a + (x.it.q![i] ?? 1), 0) : 0), free = xs.filter((x) => !x.it.q), used = xs.reduce((a, x) => a + own(x), 0), u = used ? 1 : 2
  const ws = free.map((x) => (plan?.length === xs.length ? plan[xs.indexOf(x)] : x.on.reduce((a, i) => a + x.e.steps[i].pts, 0) || 1)), min = free.map((x) => Math.ceil(x.on.length / u)), left = Math.floor((80 - used) / u), ps = left < min.reduce((a, b) => a + b, 0) ? min : share(ws, left)
  // تمرين كثير الأسئلة يحتاج ربع نقطة لكل سؤال على الأقل
  if (ps !== min) ps.forEach((_, i) => { while (ps[i] < min[i]) { const j = ps.reduce((b, x, k) => (x - min[k] > ps[b] - min[b] ? k : b), 0); if (ps[j] <= min[j]) break; ps[j]--; ps[i]++ } })
  return xs.map((x) => { const qs = x.it.q ? x.on.map((i) => x.it.q![i] ?? 1) : share(x.on.map((i) => x.e.steps[i].pts || 1), ps[free.indexOf(x)] * u); return { ...x, pts: qs.reduce((a, b) => a + b, 0) / 4, steps: qs.map((v) => v / 4) } })
}
export const scale = (es: Exercise[]): { pts: number; steps: number[] }[] => { const m = new Map(es.map((e) => [e.id, e])); return grade(es.map((e) => ({ id: e.id })), undefined, (id) => m.get(id)).map(({ pts, steps }) => ({ pts, steps })) }
/** توزيع مقترح لنقاط السؤال على عناصر إجابته، بأرباع النقطة: للصيغ والنتائج أولا */
export function partial(a: Block[], quarters: number): number[] {
  const w = a.map((b) => (b.t === 'math' ? 3 : b.t === 'table' || b.t === 'ol' || b.t === 'ul' ? 2 : b.t === 'p' && !/:\s*$/.test(b.s) ? 1 : 0)), at = w.flatMap((x, i) => (x ? [i] : [])), out = a.map(() => 0)
  if (!at.length) { if (out.length) out[0] = quarters; return out }
  const pick = at.length > quarters ? [...at].sort((x, y) => w[y] - w[x] || y - x).slice(0, quarters).sort((x, y) => x - y) : at
  share(pick.map(() => 1), quarters).forEach((v, i) => { out[pick[i]] = v }); return out
}
export const LEVEL = ['', 'استرجاع المعارف', 'تطبيق', 'تحليل وتركيب']
const plainWords = (s: string) => s.split(' ').filter(Boolean), VERBS: [number, Set<string>][] = [
  [1, new Set(plainWords('عرف اذكر ذكر اكتب سم سمي أعط صنف أكمل انقل رتب ضع علام'))],
  [2, new Set(plainWords('احسب أحسب عين أوجد جد حدد أنشئ ارسم أرسم مثل استخرج كم أنسب انسب أرفق عبر متى أين طبق أحص صف اختر أي بأي بكم اقرأ تعرف'))],
  [3, new Set(plainWords('بين أثبت اثبت استنتج برهن فسر علل برر لماذا كيف هل ناقش قارن تحقق تأكد ادرس اشرح اقترح لو علق صحح'))]]
/** مستوى السؤال من أفعاله: تقدير أولي يصححه الأستاذ */
export function levelOf(q: string): number {
  const ws = q.replace(/\$[^$]*\$/g, ' س ').replace(/بي\u0651ن/g, 'أثبت').replace(/[\u064b-\u0652*«»()"]/g, '').split(/\s+/).filter(Boolean); let top = 0
  ws.forEach((raw, i) => {
    const x = raw.replace(/[.،؛:؟!]+$/, ''), open = !i || /[.،؛:؟!]$/.test(ws[i - 1]) || /^(ثم|و)$/.test(ws[i - 1]), y = /^[وف]/.test(x) && !VERBS.some(([, s]) => s.has(x)) ? x.slice(1) : x
    if (!open && (y === x || y === 'بين' || y === 'أي' || y === 'مثل')) return
    if (y === 'ما' || y === 'ماذا') { top = Math.max(top, y === 'ماذا' || /^(الذي|أثر|تأثير|سبب)/.test(ws[i + 1] ?? '') ? 3 : /^(قيمة|مقدار|شدة|سعة|نسبة|مدة|سرعة|كتلة|طاقة|تركيز)/.test(ws[i + 1] ?? '') ? 2 : 1); return }
    for (const [n, s] of VERBS) if (s.has(y)) top = Math.max(top, n)
  })
  return top || 2
}
export const levelIn = (g: Graded, i: number) => g.it.lv?.[i] ?? levelOf(g.e.steps[i].q)
/** جدول المواصفات: نقاط كل تمرين حسب مستوى أسئلته، ووقته المقدر */
export function spec(gs: Graded[], s: Stream) {
  const rows = gs.map((g) => { const lv = [0, 0, 0]; g.on.forEach((i, j) => { lv[levelIn(g, i) - 1] += g.steps[j] }); return { g, lv, pts: g.pts, min: time(g, s) } }), sum = [0, 1, 2].map((k) => rows.reduce((a, r) => a + r.lv[k], 0)), pts = rows.reduce((a, r) => a + r.pts, 0)
  return { rows, sum, pts, min: rows.reduce((a, r) => a + r.min, 0), chem: rows.filter((r) => chem(r.g.e)).reduce((a, r) => a + r.pts, 0) }
}
/** وقت الأسئلة الباقية من التمرين */
export const time = (g: Graded, s: Stream) => Math.round(g.on.reduce((a, i) => a + g.e.steps[i].pts, 0) * perPoint(s))
