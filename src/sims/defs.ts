import * as f from '../physics'
import { fmt, fmtPH, nz, short } from '../lib/format'
import type { P, SimDef } from './types'

const vec = (label = 'أشعة القوى') => ({ key: 'vec', label, def: true })
const tags = { key: 'tags', label: 'التسميات', def: true }
const deg = Math.PI / 180

/* ---------- الوحدة 1 ---------- */
export const kin = (p: P) => {
  const V = 0.1, n1 = p.c1 * V, n2 = p.c2 * V, xmax = Math.min(n1, n2 / 2), k = f.rateConstant(p.T, p.c2, !!p.cat)
  return { V, n1, n2, xmax, k, half: Math.LN2 / k }
}
const kinetics: SimDef = {
  id: 'kinetics', unit: 1, title: 'التصادمات وسرعة التفاعل', fr: 'Cinétique : S₂O₈²⁻ + 2 I⁻',
  blurb: 'أفراد كيميائية تتصادم في بيشر. ارفع الحرارة أو أضف وسيطا وراقب تلوّن المحلول باليود والمنحنى معا. النموذج مبسط من الرتبة الأولى.',
  params: [
    { key: 'T', label: 'درجة الحرارة', sym: 'θ', unit: '°C', min: 5, max: 60, step: 1, def: 25 },
    { key: 'c1', label: 'تركيز البيروكسوديكبريتات', sym: 'c₁', unit: 'mol/L', min: 0.01, max: 0.1, step: 0.01, def: 0.05 },
    { key: 'c2', label: 'تركيز اليودور', sym: 'c₂', unit: 'mol/L', min: 0.05, max: 0.4, step: 0.01, def: 0.2 },
    { key: 'cat', label: 'وسيط', sym: 'Fe²⁺', min: 0, max: 1, step: 1, def: 0, options: ['بدون', 'مع'] },
  ],
  layers: [{ key: 'parts', label: 'الأفراد الكيميائية', def: true }, { key: 'liquid', label: 'لون المحلول', def: true }, tags],
  presets: [{ label: 'بارد', p: { T: 10 } }, { label: 'ساخن', p: { T: 50 } }, { label: 'مع وسيط', p: { cat: 1 } }],
  timeline: { sym: 't', unit: 'min', max: () => 40, seconds: 14 },
  readouts: (p, t) => {
    const s = kin(p), x = f.progress1(s.xmax, s.k, t * 60)
    return [
      { label: 'التقدم', sym: 'x', value: fmt(x * 1e3), unit: 'mmol', hot: true },
      { label: 'السرعة الحجمية', sym: 'v', value: fmt(((s.xmax - x) * s.k * 60 * 1e3) / s.V), unit: 'mmol/L/min' },
      { label: 'زمن نصف التفاعل', sym: 't½', value: fmt(s.half / 60), unit: 'min' },
      { label: 'التقدم الأعظمي', sym: 'xmax', value: fmt(s.xmax * 1e3), unit: 'mmol' },
      { label: 'المتفاعل المحد', sym: '', value: Math.abs(s.n1 - s.n2 / 2) < 1e-9 ? 'كلاهما' : s.n1 < s.n2 / 2 ? 'S₂O₈²⁻' : 'I⁻' },
    ]
  },
  charts: (p) => {
    const s = kin(p), x = (t: number) => f.progress1(s.xmax, s.k, t * 60) * 1e3
    return [
      { id: 'n', title: 'كميات المادة', x: { sym: 't', unit: 'min', max: 40 }, y: { sym: 'n', unit: 'mmol', min: 0 }, series: [{ name: 'اليود المتشكل', sym: 'x = n(I₂)', color: 2, f: x }, { name: 'البيروكسوديكبريتات', sym: 'n(S₂O₈²⁻)', color: 1, f: (t) => s.n1 * 1e3 - x(t) }], marks: [{ x: s.half / 60, label: 't½' }] },
      { id: 'v', title: 'السرعة الحجمية', x: { sym: 't', unit: 'min', max: 40 }, y: { sym: 'v', unit: 'mmol/L/min', min: 0 }, series: [{ name: 'السرعة الحجمية', sym: 'v', color: 1, f: (t) => ((s.xmax - f.progress1(s.xmax, s.k, t * 60)) * s.k * 60e3) / s.V }] },
    ]
  },
  tasks: [
    { do: 'سجّل قيمة t½ عند 25°C ثم عند 35°C.', see: 'ينقص زمن نصف التفاعل إلى النصف تقريبا كلما ارتفعت الحرارة 10 درجات في هذا النموذج.' },
    { do: 'فعّل الوسيط وقارن التقدم الأعظمي.', see: 'المنحنى أسرع، لكن xmax لم يتغير: الوسيط لا يغير الحالة النهائية.' },
    { do: 'اضبط c₁ = 0,1 و c₂ = 0,2 mol/L.', see: 'المزيج ستوكيومتري: يختفي المتفاعلان معا.' },
  ],
  camera: { pos: [0, 3.5, 9], look: [0, 1.5, 0] },
}

/* ---------- الوحدة 5: التحولات النووية ---------- */
export const ISOTOPES = [
  { name: 'اليود 131', sym: '¹³¹I', half: 8.02, unit: 'يوم', type: 'β⁻', to: 'Xe' },
  { name: 'الكربون 14', sym: '¹⁴C', half: 5730, unit: 'سنة', type: 'β⁻', to: 'N' },
  { name: 'البولونيوم 210', sym: '²¹⁰Po', half: 138, unit: 'يوم', type: 'α', to: 'Pb' },
  { name: 'الكوبالت 60', sym: '⁶⁰Co', half: 5.27, unit: 'سنة', type: 'β⁻', to: 'Ni' },
  { name: 'الرادون 222', sym: '²²²Rn', half: 3.82, unit: 'يوم', type: 'α', to: 'Po' },
]
export const N_DECAY = 400
const decayCache = new Map<number, Float64Array>()
export const decays = (seed: number) => { let a = decayCache.get(seed); if (!a) decayCache.set(seed, (a = f.decayTimes(N_DECAY, seed))); return a }
export const alive = (seed: number, u: number) => { let n = 0; for (const d of decays(seed)) if (d > u) n++; return n }
const decay: SimDef = {
  id: 'decay', unit: 5, title: 'التناقص الإشعاعي', fr: 'Décroissance radioactive',
  blurb: '400 نواة، ولكل واحدة احتمال تفكك ثابت. لا أحد يعرف أيها التالية، ومع ذلك يتبع العدد قانونا دقيقا.',
  params: [
    { key: 'iso', label: 'النظير المشع', min: 0, max: ISOTOPES.length - 1, step: 1, def: 0, options: ISOTOPES.map((i) => i.name) },
    { key: 'seed', int: true, label: 'رقم المحاولة', sym: '#', min: 1, max: 20, step: 1, def: 1 },
  ],
  layers: [{ key: 'daughters', label: 'الأنوية البنات', def: true }, { key: 'rays', label: 'الإشعاع الصادر', def: true }, tags],
  timeline: { sym: 't/t½', unit: '', max: () => 5, seconds: 15 },
  readouts: (p, t) => {
    const i = ISOTOPES[p.iso], n = alive(p.seed, t)
    return [
      { label: 'أنوية متبقية', sym: 'N', value: String(n), hot: true },
      { label: 'القانون النظري', sym: 'N₀e⁻λᵗ', value: String(Math.round(f.remaining(N_DECAY, 1, t))) },
      { label: 'الزمن المنقضي', sym: 't', value: fmt(t * i.half), unit: i.unit },
      { label: 'نصف العمر', sym: 't½', value: short(i.half), unit: i.unit },
      { label: 'ثابت التفكك', sym: 'λ', value: fmt(Math.LN2 / i.half), unit: `1/${i.unit}` },
      { label: 'نمط التفكك', sym: i.type, value: `${i.sym} → ${i.to}` },
    ]
  },
  charts: (p) => {
    const x = { sym: 't / t½', unit: '', max: 5 }, q = (u: number) => f.remaining(1, 1, u)
    return [
      { id: 'N', title: 'الأنوية المتبقية', x, y: { sym: 'N', unit: '', min: 0, max: 400 }, series: [{ name: 'المحاكاة العشوائية', sym: 'N', color: 2, f: (u) => alive(p.seed, u) }, { name: 'القانون الأسي', sym: 'N₀e⁻λᵗ', color: 1, f: (u) => N_DECAY * q(u) }], marks: [{ x: 1, y: 200, label: 't½' }, { x: 1 / Math.LN2, label: 'τ' }] },
      { id: 'Nd', title: 'الأنوية المتفككة', x, y: { sym: 'Nd', unit: '', min: 0, max: 400 }, series: [{ name: 'المحاكاة العشوائية', sym: 'Nd', color: 2, f: (u) => N_DECAY - alive(p.seed, u) }, { name: 'القانون', sym: 'N₀(1−e⁻λᵗ)', color: 1, f: (u) => N_DECAY * (1 - q(u)) }], marks: [{ x: 1 / Math.LN2, y: 0.632 * N_DECAY, label: '63% عند τ' }] },
      { id: 'ln', title: 'ln(N₀/N)', x, y: { sym: 'ln(N₀/N)', unit: '', min: 0 }, series: [{ name: 'مستقيم ميله λ', sym: 'λt', color: 1, f: (u) => u * Math.LN2 }], marks: [{ x: 1, y: Math.LN2, label: 'ln2 عند t½' }] },
    ]
  },
  tasks: [
    { do: 'أوقف الزمن عند t = t½ واقرأ N.', see: 'قريب من 200 وليس بالضرورة 200 تماما: القانون إحصائي.' },
    { do: 'غيّر رقم المحاولة وأعد التشغيل.', see: 'أنوية مختلفة تتفكك، والمنحنى يبقى حول نفس القانون.' },
    { do: 'انتقل إلى t = 3 t½.', see: 'يبقى حوالي 400/2³ = 50 نواة.' },
    { do: 'افتح منحنى ln(N₀/N).', see: 'مستقيم يمر من المبدأ، وميله ثابت التفكك λ.' },
  ],
  camera: { pos: [4.6, 3.6, 7.2], look: [0, 1.6, 0] },
}
const nucleus: SimDef = {
  id: 'nucleus', unit: 5, title: 'النواة وطاقة الربط', fr: 'Énergie de liaison, courbe d’Aston',
  blurb: 'اختر نواة: تظهر نكليوناتها بالأبعاد الثلاثة، ويُحسب نقصها الكتلي وموضعها على منحنى أستون.',
  params: [{ key: 'n', label: 'النواة', min: 0, max: f.NUCLIDES.length - 1, step: 1, def: 3, options: f.NUCLIDES.map((n) => `${n.sym}-${n.A}`) }],
  layers: [{ key: 'protons', label: 'البروتونات', def: true }, { key: 'neutrons', label: 'النترونات', def: true }, tags],
  timeline: null,
  readouts: (p) => {
    const n = f.NUCLIDES[p.n], b = f.binding(n)
    return [
      { label: 'طاقة الربط لكل نكليون', sym: 'El/A', value: fmt(b.perNucleon), unit: 'MeV', hot: true },
      { label: 'طاقة الربط', sym: 'El', value: fmt(b.El, 4), unit: 'MeV' },
      { label: 'النقص الكتلي', sym: 'Δm', value: fmt(b.dm, 4), unit: 'u' },
      { label: 'كتلة النواة', sym: 'm', value: b.m.toFixed(5).replace('.', ','), unit: 'u' },
      { label: 'بروتونات / نترونات', sym: 'Z / N', value: `${n.Z} / ${n.A - n.Z}` },
    ]
  },
  charts: (p) => [{ id: 'aston', title: 'منحنى أستون', x: { sym: 'A', unit: '', max: 250 }, y: { sym: '−El/A', unit: 'MeV', min: -10, max: 0 }, at: f.NUCLIDES[p.n].A, series: [], points: f.NUCLIDES.map((n, i) => ({ x: n.A, y: -f.binding(n).perNucleon, label: `${n.sym}-${n.A}`, on: i === p.n })) }],
  tasks: [
    { do: 'قارن الحديد 56 باليورانيوم 235.', see: 'طاقة الربط الكلية لليورانيوم أكبر، لكن لكل نكليون الحديد هو الأكثر استقرارا.' },
    { do: 'قارن الديوتيريوم H-2 بالهيليوم He-4.', see: 'قفزة كبيرة في El/A: هذه هي طاقة الاندماج.' },
  ],
  camera: { pos: [0, 2.4, 7], look: [0, 1.6, 0] },
}
export const FGEN = 6
export const fissions = (k: number, g: number) => Math.min(64, Math.round(Math.pow(k, g)))
const fission: SimDef = {
  id: 'fission', unit: 5, title: 'التفاعل المتسلسل', fr: 'Fission en chaîne',
  blurb: 'نترون واحد يشطر نواة يورانيوم 235 إلى باريوم وكريبتون. للتبسيط نظهر نترونين من الثلاثة المحررة. ثابت التضاعف k يقرر ما إذا كان التفاعل يخمد أو يستقر أو يتضخم.',
  params: [{ key: 'k', label: 'ثابت التضاعف', sym: 'k', min: 0.5, max: 2, step: 0.1, def: 2 }],
  layers: [{ key: 'neutrons', label: 'النترونات', def: true }, { key: 'frag', label: 'نواتج الانشطار', def: true }, tags],
  presets: [{ label: 'يخمد', p: { k: 0.6 } }, { label: 'مفاعل', p: { k: 1 } }, { label: 'يتضخم', p: { k: 2 } }],
  timeline: { sym: 'الجيل', unit: '', max: () => FGEN, seconds: 13 },
  readouts: (p, t) => {
    const g = Math.floor(t); let tot = 0
    for (let i = 0; i <= Math.min(g, FGEN - 1); i++) tot += fissions(p.k, i)
    return [
      { label: 'انشطارات كلية', sym: '', value: String(tot), hot: true },
      { label: 'انشطارات هذا الجيل', sym: 'kᵍ', value: String(fissions(p.k, Math.min(g, FGEN - 1))) },
      { label: 'الطاقة المحررة', sym: 'E', value: fmt(tot * 172), unit: 'MeV' },
      { label: 'الحالة', sym: '', value: p.k < 1 ? 'تحت حرجة' : p.k === 1 ? 'حرجة (مفاعل)' : 'فوق حرجة' },
    ]
  },
  charts: (p) => [{ id: 'g', title: 'عدد الانشطارات في كل جيل', x: { sym: 'الجيل', unit: '', max: FGEN }, y: { sym: 'عدد', unit: '', min: 0 }, series: [{ name: 'انشطارات الجيل', sym: 'kᵍ', color: 2, f: (g) => Math.pow(p.k, g) }] }],
  tasks: [
    { do: 'اضبط k = 1 وشغّل.', see: 'انشطار واحد في كل جيل: استطاعة ثابتة، وهو مبدأ عمل المفاعل.' },
    { do: 'اضبط k = 2 وعدّ الانشطارات في الجيل الخامس.', see: '2⁵ = 32 انشطارا: نمو أسي.' },
  ],
  camera: { pos: [6.5, 5, 9.5], look: [0, 1.8, 0] },
}

/* ---------- الوحدة 3 ---------- */
const rc: SimDef = {
  id: 'rc', unit: 3, title: 'شحن وتفريغ مكثفة', fr: 'Dipôle RC',
  blurb: 'الإلكترونات تنتقل عبر الدارة، لا عبر العازل. سرعتها في المشهد تتبع شدة التيار الحقيقية.',
  params: [
    { key: 'mode', label: 'وضع البادلة', min: 0, max: 1, step: 1, def: 0, options: ['شحن', 'تفريغ'] },
    { key: 'E', label: 'القوة المحركة', sym: 'E', unit: 'V', min: 1, max: 12, step: 0.5, def: 6 },
    { key: 'R', label: 'المقاومة', sym: 'R', unit: 'kΩ', min: 1, max: 20, step: 0.5, def: 5 },
    { key: 'C', label: 'السعة', sym: 'C', unit: 'µF', min: 50, max: 1000, step: 10, def: 200 },
  ],
  layers: [{ key: 'elec', label: 'الإلكترونات', def: true }, { key: 'charge', label: 'شحنة اللبوسين', def: true }, { key: 'field', label: 'الحقل الكهربائي', def: true }, tags],
  timeline: { sym: 't', unit: 's', max: (p) => 6 * p.R * p.C * 1e-3, seconds: 12 },
  readouts: (p, t) => {
    const s = f.rc(p.R * 1e3, p.C * 1e-6, p.E, t, !p.mode)
    return [
      { label: 'توتر المكثفة', sym: 'uC', value: fmt(s.uC), unit: 'V', hot: true },
      { label: 'شدة التيار', sym: 'i', value: fmt(s.i * 1e3), unit: 'mA' },
      { label: 'ثابت الزمن', sym: 'τ = RC', value: fmt(s.tau), unit: 's' },
      { label: 'الشحنة', sym: 'q', value: fmt(s.q * 1e3), unit: 'mC' },
      { label: 'الطاقة المخزنة', sym: 'EC', value: fmt(s.W * 1e3), unit: 'mJ' },
    ]
  },
  charts: (p) => {
    const T = 6 * p.R * p.C * 1e-3, tau = T / 6, s = (t: number) => f.rc(p.R * 1e3, p.C * 1e-6, p.E, t, !p.mode)
    return [
      { id: 'u', title: 'التوترات', x: { sym: 't', unit: 's', max: T }, y: { sym: 'u', unit: 'V', max: p.E, min: p.mode ? -p.E : 0 }, series: [{ name: 'المكثفة', sym: 'uC', color: 1, f: (t) => s(t).uC }, { name: 'المقاومة', sym: 'uR', color: 2, f: (t) => s(t).uR }], marks: [{ x: tau, y: p.mode ? 0.368 * p.E : 0.632 * p.E, label: p.mode ? '37% عند τ' : '63% عند τ' }] },
      { id: 'q', title: 'الشحنة', x: { sym: 't', unit: 's', max: T }, y: { sym: 'q', unit: 'mC', min: 0 }, series: [{ name: 'شحنة المكثفة', sym: 'q', color: 1, f: (t) => s(t).q * 1e3 }], marks: [{ x: tau, y: (p.mode ? 0.368 : 0.632) * p.C * p.E * 1e-3, label: p.mode ? '37% عند τ' : '63% عند τ' }] },
      { id: 'i', title: 'شدة التيار', x: { sym: 't', unit: 's', max: T }, y: { sym: 'i', unit: 'mA', ...(p.mode ? { max: 0 } : { min: 0 }) }, series: [{ name: 'التيار', sym: 'i', color: 3, f: (t) => s(t).i * 1e3 }], marks: [{ x: tau, label: 'τ' }] },
      { id: 'w', title: 'الطاقة', x: { sym: 't', unit: 's', max: T }, y: { sym: 'EC', unit: 'mJ', min: 0 }, series: [{ name: 'طاقة المكثفة', sym: 'EC', color: 1, f: (t) => s(t).W * 1e3 }], marks: [{ x: tau, y: (p.mode ? 0.135 : 0.4) * 0.5 * p.C * p.E * p.E * 1e-3, label: p.mode ? '14% عند τ' : '40% عند τ' }] },
    ]
  },
  tasks: [
    { do: 'أوقف الزمن عند τ واقسم uC على E.', see: '0,63: هذه طريقة تعيين τ من البيان.' },
    { do: 'ضاعف R وراقب الطاقة النهائية.', see: 'يتضاعف τ ولا تتغير الطاقة: EC = ½CE².' },
    { do: 'انتقل إلى وضع التفريغ وراقب جهة الإلكترونات.', see: 'تنعكس، ولذلك إشارة i سالبة.' },
    { do: 'في التفريغ، اقرأ الطاقة عند τ.', see: '14% من قيمتها الابتدائية: تتناقص الطاقة بـ e^(−2t/τ)، أسرع من التوتر.' },
  ],
  camera: { pos: [2.2, 3.1, 9.6], look: [0, 1.75, 0] },
}
const rl: SimDef = {
  id: 'rl', unit: 3, title: 'الوشيعة ونشوء التيار', fr: 'Dipôle RL',
  blurb: 'الوشيعة تقاوم تغير التيار. راقب الحقل المغناطيسي ينمو ببطء مع i والمصباح يتأخر في التوهج.',
  params: [
    { key: 'mode', label: 'القاطعة', min: 0, max: 1, step: 1, def: 0, options: ['مغلقة', 'مفتوحة'] },
    { key: 'E', label: 'القوة المحركة', sym: 'E', unit: 'V', min: 1, max: 12, step: 0.5, def: 6 },
    { key: 'R', label: 'الناقل الأومي', sym: 'R', unit: 'Ω', min: 10, max: 200, step: 5, def: 50 },
    { key: 'r', label: 'مقاومة الوشيعة', sym: 'r', unit: 'Ω', min: 0, max: 50, step: 1, def: 10 },
    { key: 'L', label: 'الذاتية', sym: 'L', unit: 'mH', min: 50, max: 1000, step: 10, def: 300 },
  ],
  layers: [{ key: 'elec', label: 'الإلكترونات', def: true }, { key: 'field', label: 'خطوط الحقل المغناطيسي', def: true }, tags],
  timeline: { sym: 't', unit: 'ms', max: (p) => (6 * p.L) / (p.R + p.r), seconds: 12 },
  readouts: (p, t) => {
    const s = f.rl(p.R, p.L / 1e3, p.E, t / 1e3, !p.mode, p.r)
    return [
      { label: 'شدة التيار', sym: 'i', value: fmt(s.i * 1e3), unit: 'mA', hot: true },
      { label: 'توتر الوشيعة', sym: 'ub', value: fmt(s.ub), unit: 'V' },
      { label: 'توتر الناقل الأومي', sym: 'uR', value: fmt(s.uR), unit: 'V' },
      { label: 'ثابت الزمن', sym: 'τ = L/(R+r)', value: fmt(s.tau * 1e3), unit: 'ms' },
      { label: 'التيار الدائم', sym: 'I₀', value: fmt(s.I0 * 1e3), unit: 'mA' },
      { label: 'الطاقة المخزنة', sym: 'EL', value: fmt(s.W * 1e3), unit: 'mJ' },
    ]
  },
  charts: (p) => {
    const T = (6 * p.L) / (p.R + p.r), tau = T / 6, s = (t: number) => f.rl(p.R, p.L / 1e3, p.E, t / 1e3, !p.mode, p.r), I0 = p.E / (p.R + p.r), x = { sym: 't', unit: 'ms', max: T }, at = p.mode ? '37% عند τ' : '63% عند τ', c = p.mode ? 0.368 : 0.632
    return [
      { id: 'i', title: 'شدة التيار', x, y: { sym: 'i', unit: 'mA', min: 0 }, series: [{ name: 'التيار', sym: 'i', color: 3, f: (t) => s(t).i * 1e3 }], marks: [{ x: tau, y: c * I0 * 1e3, label: at }] },
      { id: 'u', title: 'التوترات', x, y: { sym: 'u', unit: 'V', max: p.E, min: p.mode ? -p.E : 0 }, series: [{ name: 'الوشيعة', sym: 'ub', color: 1, f: (t) => s(t).ub }, { name: 'الناقل الأومي', sym: 'uR', color: 2, f: (t) => s(t).uR }], marks: [{ x: tau, label: 'τ' }, ...(!p.mode && p.r > 0 ? [{ y: p.r * I0, label: 'r·I₀' }] : [])] },
      { id: 'w', title: 'الطاقة', x, y: { sym: 'EL', unit: 'mJ', min: 0 }, series: [{ name: 'طاقة الوشيعة', sym: 'EL', color: 1, f: (t) => s(t).W * 1e3 }], marks: [{ x: tau, y: (p.mode ? 0.135 : 0.4) * 0.5 * p.L * I0 * I0, label: p.mode ? '14% عند τ' : '40% عند τ' }] },
    ]
  },
  tasks: [
    { do: 'ضاعف L وقارن زمن بلوغ 63%.', see: 'يتضاعف τ: الوشيعة أكبر عطالة.' },
    { do: 'ضاعف R بدل L.', see: 'ينقص τ وينقص I₀ معا.' },
    { do: 'اقرأ ub في النظام الدائم، ثم اجعل r = 0.', see: 'يؤول إلى r·I₀، وينعدم إذا كانت الوشيعة صرفة: تصبح كسلك ناقل.' },
    { do: 'افتح القاطعة واقرأ ub عند البداية.', see: 'سالب ويساوي −R·I₀: الوشيعة تحاول إبقاء التيار مارا في نفس الجهة.' },
  ],
  camera: { pos: [2.2, 3.3, 9.6], look: [0, 1.75, 0] },
}

/* ---------- الوحدة 4 ---------- */
export const ACIDS: { name: string; f: string; kind: 'acid' | 'base'; pKa: number; strong?: boolean }[] = [
  { name: 'حمض كلور الماء (قوي)', f: 'H₃O⁺', kind: 'acid', pKa: -7, strong: true },
  { name: 'حمض الإيثانويك', f: 'CH₃COOH', kind: 'acid', pKa: 4.8 },
  { name: 'حمض الميثانويك', f: 'HCOOH', kind: 'acid', pKa: 3.75 },
  { name: 'النشادر (أساس ضعيف)', f: 'NH₃', kind: 'base', pKa: 9.2 },
]
/** الناقلية النوعية الشاردية لـ A⁻ أو BH⁺ المقابلة لكل محلول، بـ mS·m²/mol */
export const LAM = [f.LAMBDA.Cl, 4.09, 5.46, f.LAMBDA.NH4]
export const INDICATORS = [
  { name: 'أزرق البروموتيمول', lo: 6, hi: 7.6, a: '#ffd21f', b: '#2456ff' },
  { name: 'الفينول فتالين', lo: 8.2, hi: 10, a: '#f4f7ff', b: '#ff3ea5' },
  { name: 'الهيليانتين', lo: 3.1, hi: 4.4, a: '#ff3b2f', b: '#ffd21f' },
  { name: 'أحمر المثيل', lo: 4.2, hi: 6.2, a: '#ff3b2f', b: '#ffd21f' },
]
export const titr = (p: P): f.Titrant => ({ kind: ACIDS[p.acid].kind, pKa: ACIDS[p.acid].pKa, ca: p.ca, va: p.va, cb: p.cb })
const titration: SimDef = {
  id: 'titration', unit: 4, title: 'المعايرة حمض–أساس', fr: 'Titrage acido-basique',
  blurb: 'اسكب من السحاحة قطرة قطرة. اللون وجهاز الـ pH متر والمنحنى يتغيرون معا عند التكافؤ.',
  params: [
    { key: 'acid', label: 'المحلول المعايَر', min: 0, max: ACIDS.length - 1, step: 1, def: 1, options: ACIDS.map((a) => a.name) },
    { key: 'ca', label: 'تركيزه', sym: 'Ca', unit: 'mol/L', min: 0.01, max: 0.2, step: 0.01, def: 0.1 },
    { key: 'va', label: 'حجمه', sym: 'Va', unit: 'mL', min: 5, max: 25, step: 1, def: 10 },
    { key: 'cb', label: 'تركيز محلول السحاحة', sym: 'Cb', unit: 'mol/L', min: 0.05, max: 0.2, step: 0.01, def: 0.1 },
    { key: 'ind', label: 'الكاشف الملون', min: 0, max: INDICATORS.length - 1, step: 1, def: 1, options: INDICATORS.map((i) => i.name) },
  ],
  layers: [{ key: 'color', label: 'لون الكاشف', def: true }, { key: 'ph', label: 'جهاز الـ pH متر', def: true }, tags],
  timeline: { sym: 'V', unit: 'mL', max: (p) => Math.max(5, Math.ceil((2 * p.ca * p.va) / p.cb)), seconds: 14, verb: 'اسكب' },
  readouts: (p, t) => {
    const s = titr(p), ph = f.pH(s, t), VE = (p.ca * p.va) / p.cb, a = ACIDS[p.acid]
    return [
      { label: 'الـ pH', sym: 'pH', value: fmtPH(ph), hot: true },
      { label: 'حجم التكافؤ', sym: 'VE', value: fmt(VE), unit: 'mL' },
      { label: 'pH التكافؤ', sym: 'pHE', value: fmtPH(f.pH(s, VE)) },
      a.strong ? { label: 'طبيعة الحمض', sym: '', value: 'قوي' } : { label: 'pH نصف التكافؤ', sym: 'pKa', value: fmtPH(f.pH(s, VE / 2)) },
      { label: 'شوارد الهيدرونيوم', sym: '[H₃O⁺]', value: fmt(Math.pow(10, -ph)), unit: 'mol/L' },
    ]
  },
  charts: (p) => {
    const s = titr(p), VE = (p.ca * p.va) / p.cb, max = Math.max(5, Math.ceil(2 * VE))
    return [
      { id: 'ph', title: 'منحنى المعايرة', x: { sym: 'V', unit: 'mL', max }, y: { sym: 'pH', unit: '', min: 0, max: 14 }, series: [{ name: 'الـ pH', sym: 'pH', color: 1, f: (v) => f.pH(s, v) }], marks: [{ x: VE, y: f.pH(s, VE), label: 'التكافؤ' }, ...(ACIDS[p.acid].strong ? [] : [{ x: VE / 2, y: f.pH(s, VE / 2), label: 'pKa' }])] },
      { id: 'd', title: 'المشتقة', x: { sym: 'V', unit: 'mL', max }, y: { sym: '|dpH/dV|', unit: '1/mL', min: 0 }, series: [{ name: 'ذروتها عند التكافؤ', sym: '|dpH/dV|', color: 2, f: (v) => Math.abs(f.pH(s, v + 0.05) - f.pH(s, Math.max(0, v - 0.05))) / 0.1 }], marks: [{ x: VE, label: 'VE' }] },
      { id: 's', title: 'الناقلية', x: { sym: 'V', unit: 'mL', max }, y: { sym: 'σ', unit: 'S/m', min: 0 }, series: [{ name: 'مصححة من التمديد', sym: 'σ', color: 3, f: (v) => f.sigma(s, v, LAM[p.acid]) }], marks: [{ x: VE, label: 'VE' }] },
    ]
  },
  tasks: [
    { do: 'أوقف السكب عند نصف حجم التكافؤ.', see: 'pH = pKa. لا يصح هذا للحمض القوي.' },
    { do: 'بدّل إلى حمض كلور الماء وقارن pH التكافؤ.', see: '7 للحمض القوي وأكبر من 7 للضعيف.' },
    { do: 'جرّب الهيليانتين مع حمض الإيثانويك.', see: 'يتغير اللون قبل التكافؤ بكثير: كاشف غير مناسب.' },
    { do: 'اختر النشادر مع أحمر المثيل.', see: 'منحنى متناقص و pH التكافؤ أصغر من 7: أحمر المثيل هو المناسب.' },
    { do: 'افتح منحنى الناقلية.', see: 'يتغير الميل عند التكافؤ: تقاطع القطعتين المستقيمتين يعطي VE.' },
  ],
  camera: { pos: [1.2, 3.4, 9], look: [0.2, 2.15, 0] },
}

/* ---------- الوحدة 2: الجملة الميكانيكية ---------- */
export const GS = [{ name: 'الأرض', g: 9.8 }, { name: 'القمر', g: 1.62 }, { name: 'المريخ', g: 3.71 }]
export const proj = (p: P) => f.projectile(p.v0, p.a, p.h, GS[p.pl].g)
const projectile: SimDef = {
  id: 'projectile', unit: 2, title: 'حركة قذيفة', fr: 'Mouvement parabolique',
  blurb: 'صور متتالية في أزمنة متساوية. المركبة الأفقية للسرعة لا تتغير، والشاقولية تتناقص ثم تنعكس.',
  params: [
    { key: 'v0', label: 'السرعة الابتدائية', sym: 'v₀', unit: 'm/s', min: 2, max: 30, step: 0.5, def: 15 },
    { key: 'a', label: 'زاوية القذف', sym: 'α', unit: '°', min: 0, max: 85, step: 1, def: 50 },
    { key: 'h', label: 'ارتفاع القذف', sym: 'h', unit: 'm', min: 0, max: 20, step: 0.5, def: 1 },
    { key: 'pl', label: 'المكان', min: 0, max: 2, step: 1, def: 0, options: GS.map((g) => g.name) },
  ],
  layers: [vec('أشعة السرعة'), { key: 'comp', label: 'المركبتان vx و vz', def: true }, { key: 'dots', label: 'التصوير المتعاقب', def: true }, tags],
  presets: [{ label: '30°', p: { a: 30, h: 0 } }, { label: '45°', p: { a: 45, h: 0 } }, { label: '60°', p: { a: 60, h: 0 } }],
  timeline: { sym: 't', unit: 's', max: (p) => Math.max(0.05, proj(p).tf), seconds: 5 },
  readouts: (p, t) => {
    const s = proj(p), q = s.at(t)
    return [
      { label: 'المدى الأفقي', sym: 'xP', value: fmt(s.range), unit: 'm', hot: true },
      { label: 'ارتفاع الذروة', sym: 'zS', value: fmt(s.top), unit: 'm' },
      { label: 'زمن التحليق', sym: 'tf', value: fmt(s.tf), unit: 's' },
      { label: 'السرعة الآنية', sym: 'v', value: fmt(Math.hypot(s.vx, q.vz)), unit: 'm/s' },
      { label: 'الموضع', sym: '(x ; z)', value: `(${fmt(q.x)} ; ${fmt(Math.max(0, q.z))})`, unit: 'm' },
    ]
  },
  charts: (p, t) => {
    const s = proj(p), T = Math.max(0.05, s.tf)
    return [
      { id: 'z', title: 'المسار', x: { sym: 'x', unit: 'm', max: Math.max(0.5, s.range) }, y: { sym: 'z', unit: 'm', min: 0 }, at: s.vx * t, series: [{ name: 'المسار', sym: 'z(x)', color: 1, f: (x) => (s.vx > 1e-6 ? Math.max(0, s.at(x / s.vx).z) : p.h) }], marks: [{ x: s.vx * s.tTop, y: s.top, label: 'الذروة' }] },
      { id: 'v', title: 'مركبتا السرعة', x: { sym: 't', unit: 's', max: T }, y: { sym: 'v', unit: 'm/s' }, series: [{ name: 'الأفقية', sym: 'vx', color: 1, f: () => s.vx }, { name: 'الشاقولية', sym: 'vz', color: 2, f: (u) => s.at(u).vz }] },
      { id: 'e', title: 'الطاقة (لكتلة 1 kg)', x: { sym: 't', unit: 's', max: T }, y: { sym: 'E', unit: 'J', min: 0 }, series: [{ name: 'الحركية', sym: 'Ec', color: 2, f: (u) => 0.5 * (s.vx ** 2 + s.at(u).vz ** 2) }, { name: 'الكامنة الثقالية', sym: 'Epp', color: 1, f: (u) => GS[p.pl].g * Math.max(0, s.at(u).z) }, { name: 'الميكانيكية', sym: 'Em', color: 3, f: () => 0.5 * p.v0 ** 2 + GS[p.pl].g * p.h }] },
    ]
  },
  tasks: [
    { do: 'اضبط h = 0 وقارن المدى عند 30° و 60°.', see: 'متساويان: الزاويتان متتامتان.' },
    { do: 'ابحث عن الزاوية التي تعطي أكبر مدى عند h = 0.', see: '45°. ومع h أكبر من 0 تصبح أصغر قليلا من 45°.' },
    { do: 'انتقل إلى القمر.', see: 'المدى يتضاعف حوالي 6 مرات لأن g أصغر 6 مرات.' },
    { do: 'افتح منحنى الطاقة وحرّك الزمن.', see: 'Ec تتناقص خلال الصعود و Epp تتزايد، ومجموعهما Em ثابت.' },
  ],
  camera: { pos: [0, 3.2, 11.5], look: [0, 2, 0] },
}
const fallSim: SimDef = {
  id: 'fall', unit: 2, title: 'سقوط كرية في مائع', fr: 'Chute avec frottement',
  blurb: 'الاحتكاك ينمو مع السرعة حتى يوازن الثقل. عندها تتساوى المسافات بين الصور المتعاقبة.',
  params: [
    { key: 'm', label: 'كتلة الكرية', sym: 'm', unit: 'g', min: 5, max: 50, step: 1, def: 20 },
    { key: 'k', label: 'ثابت الاحتكاك', sym: 'k', unit: 'kg/s', min: 0.03, max: 0.4, step: 0.01, def: 0.1 },
    { key: 'r', label: 'كثافة المائع ÷ كثافة الكرية', sym: 'ρf/ρ', min: 0, max: 0.8, step: 0.05, def: 0.2 },
  ],
  layers: [vec(), { key: 'dots', label: 'التصوير المتعاقب', def: true }, tags],
  timeline: { sym: 't', unit: 's', max: (p) => (6 * p.m * 1e-3) / p.k, seconds: 9 },
  readouts: (p, t) => {
    const s = f.fall(p.m / 1e3, p.k, p.r, t)
    return [
      { label: 'السرعة', sym: 'v', value: fmt(s.v), unit: 'm/s', hot: true },
      { label: 'السرعة الحدية', sym: 'vlim', value: fmt(s.vl), unit: 'm/s' },
      { label: 'الزمن المميز', sym: 'τ = m/k', value: fmt(s.tau), unit: 's' },
      { label: 'التسارع', sym: 'a', value: fmt(s.a), unit: 'm/s²' },
      { label: 'الاحتكاك ÷ الثقل', sym: 'f/P', value: `${Math.round((100 * s.f) / s.P)}%` },
    ]
  },
  charts: (p) => {
    const T = (6 * p.m * 1e-3) / p.k, s = (t: number) => f.fall(p.m / 1e3, p.k, p.r, t), q = s(0)
    return [
      { id: 'v', title: 'السرعة', x: { sym: 't', unit: 's', max: T }, y: { sym: 'v', unit: 'm/s', min: 0, max: q.vl * 1.1 }, series: [{ name: 'السرعة', sym: 'v', color: 1, f: (t) => s(t).v }, { name: 'المماس عند t = 0', sym: 'a₀·t', color: 2, dash: true, f: (t) => (q.a * t <= q.vl * 1.1 ? q.a * t : NaN) }], marks: [{ y: q.vl, label: 'vlim' }, { x: q.tau, label: 'τ' }] },
      { id: 'F', title: 'القوى', x: { sym: 't', unit: 's', max: T }, y: { sym: 'F', unit: 'mN', min: 0 }, series: [{ name: 'الثقل', sym: 'P', color: 1, f: () => q.P * 1e3 }, { name: 'الاحتكاك', sym: 'f', color: 2, f: (t) => s(t).f * 1e3 }, { name: 'أرخميدس', sym: 'Π', color: 3, f: () => q.Pi * 1e3 }] },
      { id: 'a', title: 'التسارع', x: { sym: 't', unit: 's', max: T }, y: { sym: 'a', unit: 'm/s²', min: 0 }, series: [{ name: 'التسارع', sym: 'a', color: 3, f: (t) => s(t).a }] },
    ]
  },
  tasks: [
    { do: 'اضبط نسبة الكثافتين على 0 واقرأ التسارع عند t = 0.', see: 'a₀ = g: دافعة أرخميدس مهملة.' },
    { do: 'ضاعف الكتلة.', see: 'تتضاعف vlim ويتضاعف τ، ويبقى a₀ نفسه.' },
    { do: 'انظر إلى منحنى القوى في النهاية.', see: 'f + Π = P: المحصلة معدومة.' },
  ],
  camera: { pos: [3.2, 2.9, 8.6], look: [0, 2.2, 0] },
}
export const orb = (p: P) => { const b = f.PLANETS[p.pl], a = b.R + p.h * 1e6; return { b, a, per: a * (1 - p.e) } }
const satellite: SimDef = {
  id: 'satellite', unit: 2, title: 'الأقمار الاصطناعية وكبلر', fr: 'Satellites, lois de Kepler',
  blurb: 'غيّر الارتفاع وشاهد السرعة والدور. عند 35 800 km يبقى القمر فوق نفس النقطة من خط الاستواء.',
  params: [
    { key: 'h', label: 'الارتفاع المتوسط', sym: 'h', unit: '10³ km', min: 0.4, max: 50, step: 0.1, def: 12 },
    { key: 'e', label: 'تفلطح المدار', sym: 'e', min: 0, max: 0.7, step: 0.05, def: 0 },
    { key: 'pl', label: 'الجسم المركزي', min: 0, max: 3, step: 1, def: 0, options: f.PLANETS.map((x) => x.name) },
  ],
  layers: [vec('شعاعا السرعة والقوة'), { key: 'areas', label: 'المساحات المتساوية', def: false }, { key: 'path', label: 'المدار', def: true }, tags],
  presets: [{ label: 'ألسات (700 km)', p: { h: 0.7, e: 0, pl: 0 } }, { label: 'جيومستقر', p: { h: 35.8, e: 0, pl: 0 } }, { label: 'إهليلجي', p: { h: 20, e: 0.6, pl: 0 } }],
  timeline: { sym: 't', unit: 'h', max: (p) => { const o = orb(p); return f.orbit(o.b.M, o.a, 0, 0).T / 3600 }, seconds: 12, loop: true },
  readouts: (p, t) => {
    const o = orb(p), s = f.orbit(o.b.M, o.a, p.e, t * 3600)
    return [
      { label: 'السرعة', sym: 'v', value: fmt(s.v / 1e3), unit: 'km/s', hot: true },
      { label: 'الدور', sym: 'T', value: fmt(s.T / 3600), unit: 'h' },
      { label: 'البعد عن المركز', sym: 'r', value: fmt(s.r / 1e3, 4), unit: 'km' },
      { label: 'الجاذبية هناك', sym: 'g(h)', value: fmt(s.g), unit: 'm/s²' },
      { label: 'ثابت كبلر', sym: 'T²/r³', value: fmt(s.T ** 2 / o.a ** 3), unit: 's²/m³' },
      ...(o.per < o.b.R ? [{ label: 'تنبيه', sym: '', value: 'المدار يصطدم بالكوكب' }] : p.pl === 0 && p.e === 0 && Math.abs(s.T / o.b.day - 1) < 0.01 ? [{ label: 'نوع المدار', sym: '', value: 'جيومستقر' }] : []),
    ]
  },
  charts: (p, t) => {
    const o = orb(p), T = f.orbit(o.b.M, o.a, 0, 0).T, V = (h: number) => f.orbit(o.b.M, o.b.R + h * 1e6, 0, 0)
    return [
      { id: 'T', title: 'الدور بدلالة الارتفاع', x: { sym: 'h', unit: '10³ km', max: 50, min: 0.4 }, y: { sym: 'T', unit: 'h', min: 0 }, at: p.h, series: [{ name: 'الدور', sym: 'T', color: 1, f: (h) => V(h).T / 3600 }], marks: p.pl === 0 ? [{ y: 23.93, label: 'يوم الأرض' }] : [] },
      { id: 'vh', title: 'السرعة بدلالة الارتفاع', x: { sym: 'h', unit: '10³ km', max: 50, min: 0.4 }, y: { sym: 'v', unit: 'km/s', min: 0 }, at: p.h, series: [{ name: 'سرعة المدار الدائري', sym: 'v', color: 2, f: (h) => V(h).v / 1e3 }] },
      { id: 'vt', title: 'السرعة خلال دورة', x: { sym: 't', unit: 'h', max: T / 3600 }, y: { sym: 'v', unit: 'km/s', min: 0 }, at: t, series: [{ name: 'السرعة', sym: 'v', color: 3, f: (u) => f.orbit(o.b.M, o.a, p.e, u * 3600).v / 1e3 }] },
    ]
  },
  tasks: [
    { do: 'اختر «جيومستقر» وراقب النقطة الحمراء على خط الاستواء.', see: 'القمر يبقى فوقها: دوره يساوي دور الأرض حول نفسها.' },
    { do: 'اختر «إهليلجي» وفعّل المساحات المتساوية.', see: 'القمر يسرع قرب الأرض ويبطئ بعيدا عنها، والمساحات متساوية.' },
    { do: 'غيّر الارتفاع وراقب T²/r³.', see: 'لا يتغير إلا إذا غيرت الجسم المركزي.' },
  ],
  camera: { pos: [0, 5.6, 9.2], look: [0, 0.9, 0] },
}
export const TRACK = 4
export const plane = (p: P) => f.incline(p.m, p.a, p.f, p.F, p.b)
const inclineSim: SimDef = {
  id: 'incline', unit: 2, title: 'المستوي الأفقي والمائل', fr: 'Plan horizontal et incliné',
  blurb: 'اجعل الزاوية α معدومة وجرّ الجسم بقوة F على مستوي أفقي، أو أمِل المستوي واتركه ينزلق. الأشعة تتغير بنفس نسب القوى الحقيقية.',
  params: [
    { key: 'a', label: 'زاوية ميل المستوي', sym: 'α', unit: '°', min: 0, max: 60, step: 1, def: 30 },
    { key: 'm', label: 'الكتلة', sym: 'm', unit: 'kg', min: 0.5, max: 5, step: 0.1, def: 2 },
    { key: 'f', label: 'قوة الاحتكاك القصوى', sym: 'f', unit: 'N', min: 0, max: 20, step: 0.5, def: 3 },
    { key: 'F', label: 'قوة الجر', sym: 'F', unit: 'N', min: 0, max: 20, step: 0.5, def: 0 },
    { key: 'b', label: 'زاوية F مع المستوي', sym: 'β', unit: '°', min: 0, max: 45, step: 1, def: 0 },
  ],
  layers: [vec(), { key: 'comp', label: 'تحليل الثقل', def: true }, tags],
  presets: [{ label: 'أفقي مع جر', p: { a: 0, m: 2, f: 3, F: 10, b: 30 } }, { label: 'مائل أملس', p: { a: 30, m: 2, f: 0, F: 0, b: 0 } }, { label: 'مائل خشن', p: { a: 30, m: 2, f: 3, F: 0, b: 0 } }],
  timeline: { sym: 't', unit: 's', max: (p) => { const s = plane(p); return s.a > 0 ? Math.sqrt((2 * TRACK) / s.a) : 2 }, seconds: 5 },
  readouts: (p, t) => {
    const s = plane(p)
    return [
      { label: 'التسارع', sym: 'a', value: fmt(s.a), unit: 'm/s²', hot: true },
      { label: 'السرعة', sym: 'v', value: fmt(s.a * t), unit: 'm/s' },
      { label: 'المسافة', sym: 'x', value: fmt(0.5 * s.a * t * t), unit: 'm' },
      { label: 'رد الفعل', sym: 'R', value: fmt(s.N), unit: 'N' },
      { label: 'مركبة الثقل على المسار', sym: 'P·sinα', value: fmt(s.px), unit: 'N' },
      { label: 'مركبة قوة الجر', sym: 'F·cosβ', value: fmt(s.Fx), unit: 'N' },
      { label: 'الحالة', sym: '', value: s.lift ? 'ينفصل عن المستوي' : s.moving ? 'متسارع بانتظام' : 'ساكن' },
    ]
  },
  charts: (p) => {
    const s = plane(p), T = s.a > 0 ? Math.sqrt((2 * TRACK) / s.a) : 2
    return [
      { id: 'v', title: 'السرعة', x: { sym: 't', unit: 's', max: T }, y: { sym: 'v', unit: 'm/s', min: 0 }, series: [{ name: 'مستقيم ميله a', sym: 'v', color: 1, f: (t) => s.a * t }] },
      { id: 'x', title: 'الموضع', x: { sym: 't', unit: 's', max: T }, y: { sym: 'x', unit: 'm', min: 0 }, series: [{ name: 'قطع مكافئ', sym: 'x', color: 2, f: (t) => 0.5 * s.a * t * t }] },
      { id: 'a', title: 'التسارع بدلالة الزاوية', x: { sym: 'α', unit: '°', max: 60 }, y: { sym: 'a', unit: 'm/s²', min: 0 }, at: p.a, series: [{ name: 'التسارع', sym: 'a', color: 3, f: (x) => plane({ ...p, a: x }).a }] },
    ]
  },
  tasks: [
    { do: 'اختر «مائل أملس» وغيّر الكتلة.', see: 'التسارع ثابت: a = g·sinα.' },
    { do: 'اختر «مائل خشن» وابحث عن أصغر زاوية ينزلق عندها الجسم.', see: 'عندما يصبح m·g·sinα أكبر من f.' },
    { do: 'اختر «أفقي مع جر» وزد الزاوية β.', see: 'تنقص F·cosβ فينقص التسارع، وينقص رد الفعل أيضا: R = m·g − F·sinβ.' },
  ],
  camera: { pos: [1.5, 2.8, 9.6], look: [0, 1.25, 0] },
}
const bohr: SimDef = {
  id: 'bohr', unit: 2, extra: true, title: 'مستويات طاقة الهيدروجين', fr: 'Atome de Bohr, photons',
  blurb: 'الإلكترون يقفز بين مستويات محددة، والفرق في الطاقة يخرج أو يدخل على شكل فوتون. أنصاف الأقطار في المشهد غير مرسومة بالسلم.',
  params: [
    { key: 'i', int: true, label: 'المستوى الابتدائي', sym: 'n', min: 1, max: 6, step: 1, def: 3 },
    { key: 'f', int: true, label: 'المستوى النهائي', sym: "n'", min: 1, max: 6, step: 1, def: 2 },
  ],
  layers: [{ key: 'rings', label: 'المستويات', def: true }, { key: 'photon', label: 'الفوتون', def: true }, tags],
  presets: [{ label: 'أحمر 3→2', p: { i: 3, f: 2 } }, { label: 'أزرق-أخضر 4→2', p: { i: 4, f: 2 } }, { label: 'ليمان 2→1', p: { i: 2, f: 1 } }, { label: 'امتصاص 1→3', p: { i: 1, f: 3 } }],
  timeline: { sym: 't', unit: '', max: () => 1, seconds: 6, loop: true },
  readouts: (p) => {
    const dE = f.levelE(p.f) - f.levelE(p.i), nm = f.wavelength(dE || 1e-9), none = p.i === p.f
    return [
      { label: 'طول موجة الفوتون', sym: 'λ', value: none ? '—' : fmt(nm), unit: none ? '' : 'nm', hot: true },
      { label: 'طاقة الفوتون', sym: '|ΔE|', value: fmt(Math.abs(dE)), unit: 'eV' },
      { label: 'المجال', sym: '', value: none ? 'لا انتقال' : nm < 380 ? 'فوق بنفسجي' : nm > 750 ? 'تحت أحمر' : 'مرئي' },
      { label: 'نوع الانتقال', sym: '', value: none ? '—' : dE < 0 ? 'إصدار' : 'امتصاص' },
      { label: 'المستوى الابتدائي', sym: 'E', value: fmt(f.levelE(p.i)), unit: 'eV' },
    ]
  },
  charts: (p) => [{ id: 'E', title: 'مخطط الطاقة', x: { sym: 'n', unit: '', min: 1, max: 6 }, y: { sym: 'E', unit: 'eV', min: -14, max: 0 }, at: p.i, series: [], points: [1, 2, 3, 4, 5, 6].map((n) => ({ x: n, y: f.levelE(n), label: `n = ${n}`, on: n === p.i || n === p.f })) }],
  tasks: [
    { do: 'اختر 3→2 ثم 4→2.', see: '656 nm أحمر ثم 486 nm أزرق مخضر: خطا بالمر المرئيان.' },
    { do: 'اختر أي انتقال نهايته n = 1.', see: 'فوق بنفسجي دائما: سلسلة ليمان.' },
  ],
  camera: { pos: [0, 5.4, 8.4], look: [0, 1.1, 0] },
}

/* ---------- الوحدة 6 ---------- */
export const cell = (p: P, h: number) => {
  const n0 = p.c * 0.1, x = Math.min(n0, ((p.I / 1e3) * h * 3600) / (2 * f.PHYS.F))
  return { x, n0, end: (2 * f.PHYS.F * n0) / (p.I / 1e3) / 3600, cu: (n0 - x) / 0.1, zn: (n0 + x) / 0.1, dZn: -x * 65.4, dCu: x * 63.5 }
}
const pile: SimDef = {
  id: 'pile', unit: 6, title: 'عمود دانيال', fr: 'Pile Zn–Cu',
  blurb: 'الزنك يذوب والنحاس يترسب. الإلكترونات في السلك والشوارد في الجسر الملحي. نفترض التيار ثابتا وحجم كل محلول 100 mL.',
  params: [
    { key: 'I', label: 'شدة التيار', sym: 'I', unit: 'mA', min: 50, max: 500, step: 10, def: 100 },
    { key: 'c', label: 'التركيز الابتدائي للمحلولين', sym: 'c', unit: 'mol/L', min: 0.05, max: 0.5, step: 0.05, def: 0.2 },
  ],
  layers: [{ key: 'elec', label: 'الإلكترونات في السلك', def: true }, { key: 'ions', label: 'الشوارد', def: true }, tags],
  timeline: { sym: 't', unit: 'h', max: (p) => cell(p, 0).end, seconds: 14 },
  readouts: (p, t) => {
    const s = cell(p, t)
    return [
      { label: 'كمية الكهرباء', sym: 'Q', value: fmt((p.I / 1e3) * t * 3600), unit: 'C', hot: true },
      { label: 'التقدم', sym: 'x', value: fmt(s.x * 1e3), unit: 'mmol' },
      { label: 'كتلة الزنك', sym: 'Δm', value: fmt(s.dZn), unit: 'g' },
      { label: 'كتلة النحاس', sym: 'Δm', value: (s.dCu ? '+' : '') + fmt(s.dCu), unit: 'g' },
      { label: 'كسر التفاعل', sym: 'Qr', value: s.cu < 1e-9 ? 'K ≈ 10³⁷' : fmt(s.zn / s.cu) },
      { label: 'مدة الاشتغال القصوى', sym: 'Δt', value: fmt(s.end), unit: 'h' },
    ]
  },
  charts: (p) => {
    const T = cell(p, 0).end
    return [
      { id: 'c', title: 'التراكيز', x: { sym: 't', unit: 'h', max: T }, y: { sym: 'c', unit: 'mol/L', min: 0 }, series: [{ name: 'النحاس', sym: '[Cu²⁺]', color: 1, f: (t) => cell(p, t).cu }, { name: 'الزنك', sym: '[Zn²⁺]', color: 2, f: (t) => cell(p, t).zn }] },
      { id: 'm', title: 'تغير الكتلة', x: { sym: 't', unit: 'h', max: T }, y: { sym: 'Δm', unit: 'g' }, series: [{ name: 'صفيحة النحاس', sym: 'Cu', color: 1, f: (t) => cell(p, t).dCu }, { name: 'صفيحة الزنك', sym: 'Zn', color: 2, f: (t) => cell(p, t).dZn }] },
    ]
  },
  tasks: [
    { do: 'اضبط I = 100 mA و c = 0,2 وانتقل إلى t = 2 h.', see: 'Δm(Zn) ≈ −0,24 g: نفس نتيجة التمرين المحلول.' },
    { do: 'ضاعف شدة التيار.', see: 'تنقص مدة الاشتغال إلى النصف، وتبقى Q الكلية نفسها.' },
    { do: 'اترك العمود حتى النهاية.', see: 'تختفي شوارد النحاس ويزول اللون الأزرق: بلغت الجملة التوازن.' },
  ],
  camera: { pos: [0, 3.5, 9], look: [0, 1.7, 0] },
}
export const est = (p: P) => {
  const al = f.ALCOHOLS[p.al], k = 0.35 * Math.exp((-50000 / 8.314) * (1 / (p.T + 273.15) - 1 / 353.15)) * (p.cat ? 6 : 1), T = 10
  return { al, k, T, tab: f.esterTable(p.na, p.nb, al.K, k, !!p.w, T), xf: p.w ? Math.min(p.na, p.nb) : f.esterEq(p.na, p.nb, al.K), xmax: Math.min(p.na, p.nb) }
}
const ester: SimDef = {
  id: 'ester', unit: 6, title: 'الأسترة والتوازن', fr: 'Estérification',
  blurb: 'أعمدة بارتفاع كميات المادة، وفوق كل واحد نموذج جزيئه. الحرارة والوسيط يغيران السرعة، لا التوازن. ثوابت السرعة توضيحية.',
  params: [
    { key: 'na', label: 'حمض الإيثانويك', sym: 'nA', unit: 'mol', min: 0.2, max: 3, step: 0.1, def: 1 },
    { key: 'nb', label: 'الكحول', sym: 'nB', unit: 'mol', min: 0.2, max: 3, step: 0.1, def: 1 },
    { key: 'al', label: 'صنف الكحول', min: 0, max: 2, step: 1, def: 0, options: f.ALCOHOLS.map((a) => a.name) },
    { key: 'T', label: 'درجة الحرارة', sym: 'θ', unit: '°C', min: 20, max: 100, step: 5, def: 80 },
    { key: 'cat', label: 'حمض الكبريت', sym: 'H⁺', min: 0, max: 1, step: 1, def: 1, options: ['بدون', 'مع'] },
    { key: 'w', label: 'نزع الماء', min: 0, max: 1, step: 1, def: 0, options: ['لا', 'نعم'] },
  ],
  layers: [{ key: 'mol', label: 'نماذج الجزيئات', def: true }, tags],
  timeline: { sym: 't', unit: 'h', max: () => 10, seconds: 11 },
  readouts: (p, t) => {
    const s = est(p), x = f.sample(s.tab, s.T, t)
    return [
      { label: 'المردود الآن', sym: 'r', value: fmt((100 * x) / s.xmax), unit: '%', hot: true },
      { label: 'المردود عند التوازن', sym: 'rf', value: fmt((100 * s.xf) / s.xmax), unit: '%' },
      { label: 'كمية الأستر', sym: 'x', value: fmt(x), unit: 'mol' },
      { label: 'ثابت التوازن', sym: 'K', value: short(s.al.K) },
      { label: 'كسر التفاعل', sym: 'Qr', value: p.w ? '0 (الماء منزوع)' : p.na - x < 1e-6 || p.nb - x < 1e-6 ? '∞' : fmt((x * x) / ((p.na - x) * (p.nb - x))) },
    ]
  },
  charts: (p) => {
    const s = est(p), x = (t: number) => f.sample(s.tab, s.T, t)
    return [
      { id: 'n', title: 'كميات المادة', x: { sym: 't', unit: 'h', max: 10 }, y: { sym: 'n', unit: 'mol', min: 0 }, series: [{ name: 'الأستر', sym: 'x', color: 2, f: x }, { name: 'الحمض المتبقي', sym: 'nA − x', color: 1, f: (t) => p.na - x(t) }], marks: [{ y: s.xf, label: 'xf' }] },
      { id: 'r', title: 'المردود', x: { sym: 't', unit: 'h', max: 10 }, y: { sym: 'r', unit: '%', min: 0, max: 100 }, series: [{ name: 'المردود', sym: 'r', color: 3, f: (t) => (100 * x(t)) / s.xmax }] },
    ]
  },
  tasks: [
    { do: 'بدّل صنف الكحول واقرأ المردود عند التوازن.', see: '67% أولي، 60% ثانوي، 5% إلى 10% ثالثي.' },
    { do: 'أوقف الوسيط.', see: 'المنحنى أبطأ، لكن مردود التوازن لم يتغير.' },
    { do: 'فعّل نزع الماء.', see: 'يقترب المردود من 100%: بقي Qr أصغر من K.' },
  ],
  camera: { pos: [0, 3.6, 9.6], look: [0, 1.9, 0] },
}

/* ---------- الوحدة 7 ---------- */
export const spr = (p: P, t: number) => {
  const w0 = Math.sqrt(p.k / p.m), s = f.damped(w0, p.h / (2 * p.m), t), X = p.X / 100
  return { w0, T0: (2 * Math.PI) / w0, x: X * s.x, v: X * s.v, Ec: 0.5 * p.m * (X * s.v) ** 2, Ep: 0.5 * p.k * (X * s.x) ** 2, crit: 2 * Math.sqrt(p.k * p.m) }
}
const sprT = (p: P) => 5 * 2 * Math.PI * Math.sqrt(p.m / p.k)
const spring: SimDef = {
  id: 'spring', unit: 7, extra: true, title: 'النواس المرن', fr: 'Oscillateur élastique',
  blurb: 'كتلة ونابض على سكة أفقية. أضف احتكاكا وانتقل من نظام دوري إلى شبه دوري ثم لا دوري.',
  params: [
    { key: 'm', label: 'الكتلة', sym: 'm', unit: 'kg', min: 0.1, max: 2, step: 0.05, def: 0.25 },
    { key: 'k', label: 'ثابت المرونة', sym: 'k', unit: 'N/m', min: 5, max: 100, step: 1, def: 25 },
    { key: 'X', label: 'الإزاحة الابتدائية', sym: 'Xm', unit: 'cm', min: 1, max: 10, step: 0.5, def: 8 },
    { key: 'h', label: 'معامل الاحتكاك', sym: 'h', unit: 'kg/s', min: 0, max: 15, step: 0.1, def: 0 },
  ],
  layers: [vec('قوة الإرجاع والسرعة'), { key: 'ruler', label: 'المسطرة', def: true }, tags],
  presets: [{ label: 'دوري', p: { h: 0 } }, { label: 'شبه دوري', p: { h: 0.4 } }, { label: 'لا دوري', p: { h: 15, m: 0.25, k: 25 } }],
  timeline: { sym: 't', unit: 's', max: sprT, seconds: 10, loop: true },
  readouts: (p, t) => {
    const s = spr(p, t)
    return [
      { label: 'الموضع', sym: 'x', value: fmt(nz(s.x * 100, p.X)), unit: 'cm', hot: true },
      { label: 'الدور الذاتي', sym: 'T₀', value: fmt(s.T0), unit: 's' },
      { label: 'السرعة', sym: 'v', value: fmt(nz(s.v, 1)), unit: 'm/s' },
      { label: 'الطاقة الكلية', sym: 'E', value: fmt((s.Ec + s.Ep) * 1e3), unit: 'mJ' },
      { label: 'النظام', sym: '', value: p.h === 0 ? 'دوري' : p.h < s.crit ? 'شبه دوري' : 'لا دوري' },
    ]
  },
  charts: (p) => {
    const T = sprT(p)
    return [
      { id: 'x', title: 'الموضع', x: { sym: 't', unit: 's', max: T }, y: { sym: 'x', unit: 'cm', min: -p.X, max: p.X }, series: [{ name: 'الموضع', sym: 'x', color: 1, f: (t) => spr(p, t).x * 100 }], marks: [{ x: T / 5, label: 'T₀' }] },
      { id: 'v', title: 'السرعة', x: { sym: 't', unit: 's', max: T }, y: { sym: 'v', unit: 'm/s' }, series: [{ name: 'السرعة', sym: 'v', color: 2, f: (t) => spr(p, t).v }] },
      { id: 'E', title: 'الطاقات', x: { sym: 't', unit: 's', max: T }, y: { sym: 'E', unit: 'mJ', min: 0 }, series: [{ name: 'الحركية', sym: 'Ec', color: 2, f: (t) => spr(p, t).Ec * 1e3 }, { name: 'المرونية', sym: 'Epe', color: 1, f: (t) => spr(p, t).Ep * 1e3 }, { name: 'الكلية', sym: 'E', color: 3, f: (t) => { const s = spr(p, t); return (s.Ec + s.Ep) * 1e3 } }] },
    ]
  },
  tasks: [
    { do: 'ضاعف الإزاحة الابتدائية وراقب T₀.', see: 'لا يتغير: الدور لا يتعلق بالسعة.' },
    { do: 'اجعل الكتلة 4 أضعاف.', see: 'يتضاعف الدور مرتين.' },
    { do: 'افتح منحنى الطاقات مع h = 0 ثم h = 0,4.', see: 'المجموع ثابت ثم متناقص.' },
  ],
  camera: { pos: [0.6, 3, 8.6], look: [0, 1.1, 0] },
}
export const PG = [{ name: 'الأرض', g: 9.8 }, { name: 'القمر', g: 1.62 }, { name: 'المشتري', g: 24.8 }]
const pendCache = new Map<string, ReturnType<typeof f.pendulumTable>>()
export const pend = (p: P, t: number) => {
  const g = PG[p.pl].g, th0 = p.th * deg, T0 = 2 * Math.PI * Math.sqrt(p.L / g), T = f.pendulumPeriod(p.L, th0, g)
  const key = [p.L, p.th, p.pl].join()
  let tab = pendCache.get(key)
  if (!tab) { if (pendCache.size > 60) pendCache.clear(); pendCache.set(key, (tab = f.pendulumTable(p.L, th0, g, T))) }
  const u = ((t % T) + T) % T, th = f.sample(tab.th, T, u), w = f.sample(tab.w, T, u)
  return { g, T0, T, th, w, v: p.L * w, ten: p.m * g * Math.cos(th) + p.m * p.L * w * w }
}
const pendulum: SimDef = {
  id: 'pendulum', unit: 7, extra: true, title: 'النواس البسيط', fr: 'Pendule simple',
  blurb: 'الحل هنا هو حل المعادلة الكاملة دون تقريب. قارن الدور الحقيقي بصيغة الزوايا الصغيرة.',
  params: [
    { key: 'L', label: 'طول الخيط', sym: 'ℓ', unit: 'm', min: 0.2, max: 2, step: 0.05, def: 1 },
    { key: 'th', label: 'الزاوية الابتدائية', sym: 'θ₀', unit: '°', min: 5, max: 80, step: 1, def: 30 },
    { key: 'm', label: 'كتلة الكرية', sym: 'm', unit: 'kg', min: 0.05, max: 1, step: 0.05, def: 0.2 },
    { key: 'pl', label: 'المكان', min: 0, max: 2, step: 1, def: 0, options: PG.map((g) => g.name) },
  ],
  layers: [vec('الثقل وتوتر الخيط والسرعة'), { key: 'arc', label: 'قوس الحركة', def: true }, tags],
  timeline: { sym: 't', unit: 's', max: (p) => 4 * pend(p, 0).T, seconds: 9, loop: true },
  readouts: (p, t) => {
    const s = pend(p, t)
    return [
      { label: 'الزاوية', sym: 'θ', value: fmt(s.th / deg), unit: '°', hot: true },
      { label: 'الدور الحقيقي', sym: 'T', value: fmt(s.T, 4), unit: 's' },
      { label: 'صيغة الزوايا الصغيرة', sym: 'T₀', value: fmt(s.T0, 4), unit: 's' },
      { label: 'الفرق', sym: '', value: `${((s.T / s.T0 - 1) * 100).toFixed(1).replace('.', ',')}%` },
      { label: 'السرعة', sym: 'v', value: fmt(Math.abs(s.v)), unit: 'm/s' },
      { label: 'توتر الخيط', sym: 'T', value: fmt(s.ten), unit: 'N' },
    ]
  },
  charts: (p) => {
    const T = 4 * pend(p, 0).T
    return [
      { id: 'th', title: 'الزاوية', x: { sym: 't', unit: 's', max: T }, y: { sym: 'θ', unit: '°', min: -p.th, max: p.th }, series: [{ name: 'الحركة الحقيقية', sym: 'θ', color: 1, f: (t) => pend(p, t).th / deg }, { name: 'تقريب الزوايا الصغيرة', sym: 'θ₀cos ω₀t', color: 2, dash: true, f: (t) => p.th * Math.cos((2 * Math.PI * t) / pend(p, 0).T0) }] },
      { id: 'ten', title: 'توتر الخيط', x: { sym: 't', unit: 's', max: T }, y: { sym: 'T', unit: 'N', min: 0 }, series: [{ name: 'توتر الخيط', sym: 'T', color: 3, f: (t) => pend(p, t).ten }] },
    ]
  },
  tasks: [
    { do: 'غيّر الكتلة وراقب الدور.', see: 'لا يتغير أبدا.' },
    { do: 'ارفع θ₀ من 10° إلى 70°.', see: 'يظهر الفرق بين المنحنيين: التقريب يصلح للزوايا الصغيرة فقط.' },
    { do: 'اضبط ℓ = 1 m على الأرض.', see: 'الدور حوالي 2 s: نواس يدق الثانية.' },
  ],
  camera: { pos: [1.6, 2.5, 8.4], look: [0, 2, 0] },
}
export const osc = (p: P, t: number) => f.rlc(p.L / 1e3, p.C / 1e6, p.R, p.E, t / 1e3)
const rlcT = (p: P) => 6 * 2 * Math.PI * Math.sqrt((p.L / 1e3) * (p.C / 1e6)) * 1e3
const rlc: SimDef = {
  id: 'rlc', unit: 7, extra: true, title: 'الدارة المهتزة RLC', fr: 'Oscillations RLC libres',
  blurb: 'الشحنة تتأرجح بين اللبوسين، والطاقة بين المكثفة والوشيعة. المقاومة تستهلكها دورة بعد دورة.',
  params: [
    { key: 'L', label: 'الذاتية', sym: 'L', unit: 'mH', min: 10, max: 500, step: 10, def: 100 },
    { key: 'C', label: 'السعة', sym: 'C', unit: 'µF', min: 1, max: 100, step: 1, def: 10 },
    { key: 'R', label: 'المقاومة الكلية', sym: 'R', unit: 'Ω', min: 0, max: 300, step: 1, def: 12 },
    { key: 'E', label: 'توتر الشحن', sym: 'E', unit: 'V', min: 2, max: 12, step: 0.5, def: 10 },
  ],
  layers: [{ key: 'elec', label: 'الإلكترونات', def: true }, { key: 'charge', label: 'شحنة اللبوسين', def: true }, { key: 'field', label: 'الحقل المغناطيسي', def: true }, tags],
  presets: [{ label: 'مثالية LC', p: { R: 0 } }, { label: 'شبه دورية', p: { R: 20 } }, { label: 'لا دورية', p: { R: 300, L: 100, C: 10 } }],
  timeline: { sym: 't', unit: 'ms', max: rlcT, seconds: 14, loop: true },
  readouts: (p, t) => {
    const s = osc(p, t)
    return [
      { label: 'توتر المكثفة', sym: 'uC', value: fmt(nz(s.uC, p.E)), unit: 'V', hot: true },
      { label: 'شدة التيار', sym: 'i', value: fmt(nz(s.i * 1e3, 1)), unit: 'mA' },
      { label: 'الدور الذاتي', sym: 'T₀', value: fmt(s.T0 * 1e3), unit: 'ms' },
      { label: 'الطاقة الكلية', sym: 'E', value: fmt((s.WC + s.WL) * 1e3), unit: 'mJ' },
      { label: 'المقاومة الحرجة', sym: 'Rc', value: fmt(s.Rc), unit: 'Ω' },
      { label: 'النظام', sym: '', value: p.R === 0 ? 'دوري' : p.R < s.Rc ? 'شبه دوري' : 'لا دوري' },
    ]
  },
  charts: (p) => {
    const T = rlcT(p)
    return [
      { id: 'u', title: 'توتر المكثفة', x: { sym: 't', unit: 'ms', max: T }, y: { sym: 'uC', unit: 'V', min: -p.E, max: p.E }, series: [{ name: 'توتر المكثفة', sym: 'uC', color: 1, f: (t) => osc(p, t).uC }], marks: [{ x: T / 6, label: 'T₀' }] },
      { id: 'E', title: 'الطاقات', x: { sym: 't', unit: 'ms', max: T }, y: { sym: 'E', unit: 'mJ', min: 0 }, series: [{ name: 'المكثفة', sym: 'EC', color: 1, f: (t) => osc(p, t).WC * 1e3 }, { name: 'الوشيعة', sym: 'EL', color: 2, f: (t) => osc(p, t).WL * 1e3 }, { name: 'الكلية', sym: 'E', color: 3, f: (t) => { const s = osc(p, t); return (s.WC + s.WL) * 1e3 } }] },
      { id: 'i', title: 'شدة التيار', x: { sym: 't', unit: 'ms', max: T }, y: { sym: 'i', unit: 'mA' }, series: [{ name: 'التيار', sym: 'i', color: 2, f: (t) => osc(p, t).i * 1e3 }] },
    ]
  },
  tasks: [
    { do: 'اختر «مثالية LC» وافتح منحنى الطاقات.', see: 'تبادل كامل بين المكثفة والوشيعة والمجموع ثابت.' },
    { do: 'زد R حتى تتجاوز المقاومة الحرجة.', see: 'يختفي الاهتزاز: نظام لا دوري.' },
    { do: 'أوقف الزمن عندما uC = 0.', see: 'التيار أعظمي: كل الطاقة في الوشيعة.' },
  ],
  camera: { pos: [1.8, 3.3, 10.4], look: [0, 1.75, 0] },
}

/** بترتيب وحدات الملخص، ثم المخابر الإضافية */
export const SIMS: SimDef[] = [kinetics, satellite, fallSim, projectile, inclineSim, rc, rl, titration, nucleus, decay, fission, ester, pile, bohr, spring, pendulum, rlc]
export const sim = (id: string) => SIMS.find((s) => s.id === id)
