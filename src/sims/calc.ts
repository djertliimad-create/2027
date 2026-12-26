/** معادلات كل محاكاة وحسابها بالأرقام: التعويض مكتوب بنفس قيم المزالق، والنتيجة من نفس دوال المشهد، ومعها تحقق بطريقة ثانية. */
import * as f from '../physics'
import { ACIDS, GS, INDICATORS, ISOTOPES, LAM, N_DECAY, TRACK, alive, cell, est, fissions, kin, orb, osc, pend, plane, proj, spr, titr, FGEN } from './defs'
import type { P } from './types'

export interface Eq { t: string; s: string }
/** f: الصيغة بالحروف، n: التعويض بالأرقام، v: القيمة بالوحدة u، to: تحويل للعرض، key: نتيجة رئيسية، ref: رتبة المقدار حين يمر من الصفر، int: عدد يُعدّ (بلا أصفار بعد الفاصلة) */
export interface Step { t: string; f: string; n?: string; v: number; u?: string; to?: [number, string]; key?: string; ref?: number; sig?: number; int?: true }
/** نتيجة واحدة بطريقتين. why: سبب الفرق المنتظر حين تكون إحدى الطريقتين تقريبا */
export interface Check { t: string; a: [string, number]; b: [string, number]; u?: string; ref?: number; why?: string }
/** at: لحظات مميزة يقفز إليها المشهد، بوحدة شريط الزمن */
export interface Calc { eqs: Eq[]; steps: Step[]; checks: Check[]; how: string; at?: [string, number][] }
type Fn = (p: P, t: number, sig: number) => Calc

/** عدد مكتوب بأرقام معنوية، بقوى العشرة عند الحاجة، كما يكتب في ورقة الإجابة */
export function num(v: number, sig: number): string {
  v = +v.toPrecision(13); const a = Math.abs(v)
  if (a < 1e-30) return '0'
  if ((a >= 1e4 && a >= 10 ** sig) || a < 1e-2) { const [m, e] = v.toExponential(sig - 1).split('e'); return `${m.replace('.', ',')}\\times10^{${+e}}` }
  return v.toFixed(Math.max(0, sig - 1 - Math.floor(Math.log10(a)))).replace('.', ',')
}
/** قيمة وسيطة: مثل num، لكن بلا أصفار زائدة حين تكون القيمة مضبوطة (1,2 بدل 1,2000) */
export function mid(v: number, sig: number): string {
  const s = num(v, sig), r = +v.toPrecision(sig)
  return Math.abs(r - v) <= 1e-11 * Math.abs(v) ? s.replace(/(,\d*?)0+(?=\\times|$)/, '$1').replace(/,(?=\\times|$)/, '') : s
}
/** نسبة داخل الأس: سطر واحد إن أمكن */
const over = (a: string, b: string) => (/times/.test(a + b) ? `\\frac{${a}}{${b}}` : `${a}/${b}`)
/** قيمة معطاة: تكتب كما هي بلا تقريب */
export const ex = (v: number) => String(+v.toPrecision(7)).replace('.', ',')
/** قوة عدد: القوسان ضروريان إذا كان سالبا أو مكتوبا بقوة العشرة */
const pw = (s: string, k = 2) => `${/^-|times/.test(s) ? `(${s})` : s}^${k}`
const D = Math.PI / 180, { g: G9, F } = f.PHYS
/** ميل المماس من نقطتين متقاربتين جدا */
const slope = (y: (t: number) => number, t: number, h: number) => (y(t + h) - y(t - h)) / (2 * h)
const EXACT = 'صيغة مضبوطة تحسب مباشرة عند كل لحظة: لا خطأ عددي متراكم.'

const kinetics: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), s = kin(p), T = t * 60, x = (u: number) => f.progress1(s.xmax, s.k, u), one = s.n1 <= s.n2 / 2, v = ((s.xmax - x(T)) * s.k) / s.V
  return {
    eqs: [
      { t: 'معادلة التفاعل', s: '\\mathrm{S_2O_8^{2-}+2\\,I^-\\rightarrow 2\\,SO_4^{2-}+I_2}' },
      { t: 'التقدم الأعظمي', s: 'n_1-x_{max}=0\\quad\\text{ou}\\quad n_2-2\\,x_{max}=0' },
      { t: 'تطور التقدم في هذا النموذج', s: 'x(t)=x_{max}\\left(1-e^{-k\\,t}\\right)' },
      { t: 'السرعة الحجمية', s: 'v=\\frac{1}{V}\\,\\frac{dx}{dt}=\\frac{k\\,(x_{max}-x)}{V}' },
      { t: 'زمن نصف التفاعل', s: 'x(t_{1/2})=\\frac{x_{max}}{2}\\quad t_{1/2}=\\frac{\\ln 2}{k}' },
    ],
    steps: [
      { t: 'كمية البيروكسوديكبريتات', f: 'n_1=c_1\\,V', n: `${ex(p.c1)}\\times0,1`, v: s.n1, u: 'mol' },
      { t: 'كمية اليودور', f: 'n_2=c_2\\,V', n: `${ex(p.c2)}\\times0,1`, v: s.n2, u: 'mol' },
      { t: one ? 'المتفاعل المحد هو البيروكسوديكبريتات' : 'المتفاعل المحد هو اليودور', f: one ? 'x_{max}=n_1' : 'x_{max}=\\frac{n_2}{2}', n: one ? undefined : `\\frac{${n(s.n2)}}{2}`, v: s.xmax, u: 'mol', to: [1e3, 'mmol'], key: 'x_{max}' },
      { t: `ثابت السرعة عند ${ex(p.T)} °C في هذا النموذج${p.cat ? ' (الوسيط يضربه في 5)' : ''}`, f: `k=${p.cat ? '5\\times' : ''}0,006\\;c_2\\;e^{-\\frac{E_a}{R}\\left(\\frac1T-\\frac1{298}\\right)}`, n: `${p.cat ? '5\\times' : ''}0,006\\times${ex(p.c2)}\\times e^{-\\frac{52000}{8,314}\\times\\left(\\frac{1}{${ex(p.T + 273.15)}}-\\frac{1}{298,15}\\right)}`, v: s.k, u: 's^{-1}' },
      { t: 'زمن نصف التفاعل', f: 't_{1/2}=\\frac{\\ln 2}{k}', n: `\\frac{\\ln 2}{${n(s.k)}}`, v: s.half, u: 's', to: [1 / 60, 'min'], key: 't_{1/2}' },
      { t: 'التقدم الآن', f: 'x=x_{max}\\left(1-e^{-k\\,t}\\right)', n: `${n(s.xmax)}\\times\\left(1-e^{-${n(s.k)}\\times${n(T)}}\\right)`, v: x(T), u: 'mol', to: [1e3, 'mmol'], key: 'x(t)', ref: s.xmax },
      { t: 'السرعة الحجمية الآن', f: 'v=\\frac{k\\,(x_{max}-x)}{V}', n: `\\frac{${n(s.k)}\\times(${n(s.xmax)}-${n(x(T))})}{0,1}`, v, u: 'mol/(L\\cdot s)', to: [6e4, 'mmol/(L\\cdot min)'], ref: (s.k * s.xmax) / s.V },
    ],
    checks: [
      { t: 'نصف التقدم عند زمن نصف التفاعل', a: ['x(t_{1/2})', x(s.half)], b: ['x_{max}/2', s.xmax / 2], u: 'mol' },
      { t: 'السرعة من ميل المماس', a: ['\\frac{1}{V}\\frac{\\Delta x}{\\Delta t}', slope(x, T, 0.01 * s.half) / s.V], b: ['\\frac{k(x_{max}-x)}{V}', v], u: 'mol/(L\\cdot s)', ref: (1e-3 * s.k * s.xmax) / s.V },
    ],
    how: `${EXACT} التبسيط الوحيد هو النموذج نفسه: رتبة أولى بالنسبة لشاردة البيروكسوديكبريتات.`,
  }
}

/** حل معادلة كبلر E − e·sinE = M بطريقة نيوتن */
const kepler = (e: number, M: number) => { let E = M; for (let i = 0; i < 30; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E }
const satellite: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), { b, a } = orb(p), e = p.e, T = f.orbit(b.M, a, e, 0).T, u = (t * 3600) % T, s = f.orbit(b.M, a, e, t * 3600), GM = f.PHYS.G * b.M, gm = `6,67\\times10^{-11}\\times${mid(b.M, 4)}`, M = (2 * Math.PI * u) / T, E = kepler(e, M), round = e === 0
  const speed = (w: number) => { const h = T * 1e-5, A = f.orbit(b.M, a, e, w + h + T), B = f.orbit(b.M, a, e, w - h + T); return Math.hypot(A.x - B.x, A.y - B.y) / (2 * h) }
  return {
    eqs: [
      { t: 'قوة الجذب العام', s: 'F=G\\,\\frac{m\\,M}{r^2}' },
      { t: 'القانون الثاني لنيوتن على المدار الدائري', s: 'G\\,\\frac{m\\,M}{r^2}=m\\,\\frac{v^2}{r}\\quad v=\\sqrt{\\frac{G\\,M}{r}}' },
      { t: 'الدور', s: 'T=\\frac{2\\pi\\,r}{v}=2\\pi\\sqrt{\\frac{r^3}{G\\,M}}' },
      { t: 'القانون الثالث لكبلر', s: '\\frac{T^2}{r^3}=\\frac{4\\pi^2}{G\\,M}=K' },
      ...(round ? [] : [{ t: 'المدار الإهليلجي (a نصف القطر الأكبر)', s: 'r=a\\,(1-e\\cos E)\\quad v=\\sqrt{G\\,M\\left(\\frac{2}{r}-\\frac{1}{a}\\right)}' }]),
      { t: 'الجاذبية على هذا البعد', s: 'g(h)=\\frac{G\\,M}{(R+h)^2}' },
    ],
    steps: [
      { t: round ? 'نصف قطر المدار' : 'نصف القطر الأكبر', f: `${round ? 'r' : 'a'}=R+h`, n: `${mid(b.R, 5)}+${ex(p.h)}\\times10^{6}`, v: a, u: 'm', to: [1e-3, 'km'] },
      { t: 'الدور', f: `T=2\\pi\\sqrt{\\frac{${round ? 'r' : 'a'}^3}{G\\,M}}`, n: `2\\pi\\times\\sqrt{\\frac{${pw(n(a), 3)}}{${gm}}}`, v: T, u: 's', to: [1 / 3600, 'h'], key: 'T' },
      ...(round ? [] : [
        { t: 'معادلة كبلر عند هذه اللحظة (تحل عدديا)', f: 'E=\\frac{2\\pi\\,t}{T}+e\\sin E', n: `\\frac{2\\pi\\times${n(u)}}{${n(T)}}+${ex(e)}\\times\\sin(${n(E)})`, v: E, u: 'rad', ref: 1 },
        { t: 'البعد عن المركز الآن', f: 'r=a\\,(1-e\\cos E)', n: `${n(a)}\\times(1-${ex(e)}\\times\\cos(${n(E)}))`, v: s.r, u: 'm', to: [1e-3, 'km'] as [number, string], key: 'r(t)' },
      ]),
      { t: 'السرعة', f: round ? 'v=\\sqrt{\\frac{G\\,M}{r}}' : 'v=\\sqrt{G\\,M\\left(\\frac{2}{r}-\\frac{1}{a}\\right)}', n: round ? `\\sqrt{\\frac{${gm}}{${n(a)}}}` : `\\sqrt{${gm}\\times\\left(\\frac{2}{${n(s.r)}}-\\frac{1}{${n(a)}}\\right)}`, v: s.v, u: 'm/s', to: [1e-3, 'km/s'], key: 'v' },
      { t: 'ثابت كبلر', f: 'K=\\frac{4\\pi^2}{G\\,M}', n: `\\frac{4\\times\\pi^2}{${gm}}`, v: (4 * Math.PI ** 2) / GM, u: 's^2/m^3' },
      { t: 'الجاذبية هناك', f: 'g=\\frac{G\\,M}{r^2}', n: `\\frac{${gm}}{${pw(n(s.r))}}`, v: s.g, u: 'm/s^2' },
    ],
    checks: [
      { t: 'القانون الثالث لكبلر', a: [`T^2/${round ? 'r' : 'a'}^3`, T ** 2 / a ** 3], b: ['4\\pi^2/(GM)', (4 * Math.PI ** 2) / GM], u: 's^2/m^3' },
      { t: 'السرعة من المسافة المقطوعة خلال مدة قصيرة جدا', a: ['\\Delta s/\\Delta t', speed(u)], b: ['v', s.v], u: 'm/s' },
      ...(round ? [{ t: 'محيط المدار على الدور', a: ['2\\pi r/T', (2 * Math.PI * a) / T], b: ['v', s.v], u: 'm/s' } as Check] : []),
    ],
    at: [['T/4', T / 14400], ['T/2', T / 7200]],
    how: round ? EXACT : 'الموضع على الإهليلج لا يعطى بصيغة مباشرة: نحل معادلة كبلر بطريقة نيوتن (12 تكرارا)، والخطأ الباقي أصغر من 10⁻⁹.',
  }
}

const fall: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), m = p.m / 1e3, s = f.fall(m, p.k, p.r, t), a0 = G9 * (1 - p.r), M = `${ex(p.m)}\\times10^{-3}`
  return {
    eqs: [
      { t: 'القانون الثاني لنيوتن', s: '\\vec P+\\vec\\Pi+\\vec f=m\\,\\vec a' },
      { t: 'بالإسقاط على محور نحو الأسفل', s: 'm\\,g-\\rho_f\\,V\\,g-k\\,v=m\\,\\frac{dv}{dt}' },
      { t: 'المعادلة التفاضلية', s: '\\frac{dv}{dt}+\\frac{k}{m}\\,v=g\\left(1-\\frac{\\rho_f}{\\rho}\\right)' },
      { t: 'السرعة الحدية والزمن المميز', s: 'v_{lim}=\\frac{m\\,g}{k}\\left(1-\\frac{\\rho_f}{\\rho}\\right)\\quad\\tau=\\frac{m}{k}' },
      { t: 'الحل', s: 'v(t)=v_{lim}\\left(1-e^{-t/\\tau}\\right)\\quad a(t)=a_0\\,e^{-t/\\tau}' },
    ],
    steps: [
      { t: 'الثقل', f: 'P=m\\,g', n: `${M}\\times9,8`, v: s.P, u: 'N' },
      { t: 'دافعة أرخميدس', f: '\\Pi=\\frac{\\rho_f}{\\rho}\\,P', n: `${ex(p.r)}\\times${n(s.P)}`, v: s.Pi, u: 'N' },
      { t: 'التسارع الابتدائي', f: 'a_0=g\\left(1-\\frac{\\rho_f}{\\rho}\\right)', n: `9,8\\times(1-${ex(p.r)})`, v: a0, u: 'm/s^2' },
      { t: 'الزمن المميز', f: '\\tau=\\frac{m}{k}', n: `\\frac{${M}}{${ex(p.k)}}`, v: s.tau, u: 's', key: '\\tau' },
      { t: 'السرعة الحدية', f: 'v_{lim}=a_0\\,\\tau', n: `${n(a0)}\\times${n(s.tau)}`, v: s.vl, u: 'm/s', key: 'v_{lim}' },
      { t: 'السرعة الآن', f: 'v=v_{lim}\\left(1-e^{-t/\\tau}\\right)', n: `${n(s.vl)}\\times\\left(1-e^{-${over(n(t), n(s.tau))}}\\right)`, v: s.v, u: 'm/s', key: 'v(t)', ref: s.vl },
      { t: 'قوة الاحتكاك الآن', f: 'f=k\\,v', n: `${ex(p.k)}\\times${n(s.v)}`, v: s.f, u: 'N' },
      { t: 'التسارع الآن', f: 'a=a_0\\,e^{-t/\\tau}', n: `${n(a0)}\\times e^{-${over(n(t), n(s.tau))}}`, v: s.a, u: 'm/s^2' },
    ],
    checks: [
      { t: 'القانون الثاني لنيوتن بالأرقام', a: ['(P-\\Pi-f)/m', (s.P - s.Pi - s.f) / m], b: ['a(t)', s.a], u: 'm/s^2', ref: a0 },
      { t: 'التسارع من ميل المماس لمنحنى السرعة', a: ['\\Delta v/\\Delta t', slope((u) => f.fall(m, p.k, p.r, u).v, t, s.tau * 1e-3)], b: ['a(t)', s.a], u: 'm/s^2', ref: a0 },
    ],
    how: EXACT,
  }
}

const projectile: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), s = proj(p), g = GS[p.pl].g, c = s.at(t), A = `${ex(p.a)}^\\circ`, V = Math.hypot(s.vx, c.vz), cos = Math.cos(p.a * D)
  return {
    eqs: [
      { t: 'القانون الثاني لنيوتن', s: '\\vec P=m\\,\\vec a\\quad a_x=0\\quad a_z=-g' },
      { t: 'السرعة', s: 'v_x=v_0\\cos\\alpha\\quad v_z=-g\\,t+v_0\\sin\\alpha' },
      { t: 'المعادلتان الزمنيتان', s: 'x=(v_0\\cos\\alpha)\\,t\\quad z=-\\tfrac12 g\\,t^2+(v_0\\sin\\alpha)\\,t+h' },
      { t: 'معادلة المسار', s: 'z=-\\frac{g}{2\\,v_0^2\\cos^2\\alpha}\\,x^2+x\\tan\\alpha+h' },
      { t: 'الذروة والمدى', s: 'v_z(t_S)=0\\quad z(t_P)=0\\quad x_P=v_0\\cos\\alpha\\;t_P' },
    ],
    steps: [
      { t: 'المركبة الأفقية للسرعة', f: 'v_{0x}=v_0\\cos\\alpha', n: `${ex(p.v0)}\\times\\cos(${A})`, v: s.vx, u: 'm/s' },
      { t: 'المركبة الشاقولية', f: 'v_{0z}=v_0\\sin\\alpha', n: `${ex(p.v0)}\\times\\sin(${A})`, v: s.vz0, u: 'm/s' },
      { t: 'لحظة بلوغ الذروة', f: 't_S=\\frac{v_{0z}}{g}', n: `\\frac{${n(s.vz0)}}{${ex(g)}}`, v: s.tTop, u: 's' },
      { t: 'ارتفاع الذروة', f: 'z_S=h+\\frac{v_{0z}^2}{2\\,g}', n: `${ex(p.h)}+\\frac{${pw(n(s.vz0))}}{2\\times${ex(g)}}`, v: s.top, u: 'm', key: 'z_S' },
      { t: 'زمن السقوط', f: 't_P=\\frac{v_{0z}+\\sqrt{v_{0z}^2+2\\,g\\,h}}{g}', n: `\\frac{${n(s.vz0)}+\\sqrt{${pw(n(s.vz0))}+2\\times${ex(g)}\\times${ex(p.h)}}}{${ex(g)}}`, v: s.tf, u: 's' },
      { t: 'المدى الأفقي', f: 'x_P=v_{0x}\\,t_P', n: `${n(s.vx)}\\times${n(s.tf)}`, v: s.range, u: 'm', key: 'x_P' },
      { t: 'الفاصلة الآن', f: 'x=v_{0x}\\,t', n: `${n(s.vx)}\\times${n(t)}`, v: c.x, u: 'm' },
      { t: 'الترتيب الآن', f: 'z=-\\tfrac12 g\\,t^2+v_{0z}\\,t+h', n: `-0,5\\times${ex(g)}\\times${pw(n(t))}+${n(s.vz0)}\\times${n(t)}+${ex(p.h)}`, v: c.z, u: 'm', ref: Math.max(s.top, 0.5 * g * t * t) },
      { t: 'السرعة الآن', f: 'v=\\sqrt{v_x^2+v_z^2}', n: `\\sqrt{${pw(n(s.vx))}+${pw(n(c.vz))}}`, v: V, u: 'm/s', key: 'v(t)' },
    ],
    checks: [
      { t: 'انحفاظ الطاقة (لكتلة 1 kg)', a: ['\\tfrac12 v^2+g\\,z', V * V / 2 + g * c.z], b: ['\\tfrac12 v_0^2+g\\,h', p.v0 ** 2 / 2 + g * p.h], u: 'J' },
      { t: 'الترتيب من معادلة المسار', a: ['z(x)', (-g / (2 * (p.v0 * cos) ** 2)) * c.x ** 2 + c.x * Math.tan(p.a * D) + p.h], b: ['z(t)', c.z], u: 'm', ref: Math.max(s.top, 0.1) },
    ],
    how: `${EXACT} مقاومة الهواء مهملة.`,
    at: [['tS', s.tTop], ['tP', s.tf]],
  }
}

const incline: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), s = plane(p), v = s.a * t, x = 0.5 * s.a * t * t, A = `${ex(p.a)}^\\circ`, B = `${ex(p.b)}^\\circ`, Fy = p.F * Math.sin(p.b * D)
  return {
    eqs: [
      { t: 'القانون الثاني لنيوتن', s: '\\vec P+\\vec R+\\vec f+\\vec F=m\\,\\vec a' },
      { t: 'بالإسقاط على محور الحركة', s: 'P\\sin\\alpha+F\\cos\\beta-f=m\\,a' },
      { t: 'بالإسقاط على العمودي', s: 'R+F\\sin\\beta-P\\cos\\alpha=0' },
      { t: 'التسارع', s: 'a=\\frac{m\\,g\\sin\\alpha+F\\cos\\beta-f}{m}' },
      { t: 'الحركة المتغيرة بانتظام', s: 'v=a\\,t\\quad x=\\tfrac12 a\\,t^2\\quad v^2=2\\,a\\,x' },
    ],
    steps: [
      { t: 'الثقل', f: 'P=m\\,g', n: `${ex(p.m)}\\times9,8`, v: s.P, u: 'N' },
      { t: 'مركبة الثقل على المسار', f: 'P_x=P\\sin\\alpha', n: `${n(s.P)}\\times\\sin(${A})`, v: s.px, u: 'N' },
      ...(p.F ? [{ t: 'مركبة قوة الجر على المسار', f: 'F_x=F\\cos\\beta', n: `${ex(p.F)}\\times\\cos(${B})`, v: s.Fx, u: 'N' }] : []),
      ...(s.lift ? [] : [{ t: 'رد الفعل الناظمي', f: 'R=P\\cos\\alpha-F\\sin\\beta', n: `${n(s.P)}\\times\\cos(${A})-${ex(p.F)}\\times\\sin(${B})`, v: s.N, u: 'N', key: 'R', ref: s.P }]),
      ...(s.moving ? [
        { t: 'التسارع', f: 'a=\\frac{P_x+F_x-f}{m}', n: `\\frac{${n(s.px)}+${n(s.Fx)}-${ex(p.f)}}{${ex(p.m)}}`, v: s.a, u: 'm/s^2', key: 'a', ref: s.along / p.m },
        { t: 'السرعة الآن', f: 'v=a\\,t', n: `${n(s.a)}\\times${n(t)}`, v, u: 'm/s', key: 'v(t)' },
        { t: 'المسافة المقطوعة', f: 'x=\\tfrac12 a\\,t^2', n: `0,5\\times${n(s.a)}\\times${pw(n(t))}`, v: x, u: 'm' },
        { t: `زمن قطع المسار كله (${TRACK} m)`, f: 't=\\sqrt{\\frac{2\\,d}{a}}', n: `\\sqrt{\\frac{2\\times${TRACK}}{${n(s.a)}}}`, v: Math.sqrt((2 * TRACK) / s.a), u: 's' },
      ] : [{ t: 'الجسم ساكن: الاحتكاك يعادل القوة المحركة', f: 'f=P_x+F_x', n: `${n(s.px)}+${n(s.Fx)}`, v: s.along, u: 'N', key: 'f' }]),
    ],
    checks: s.moving ? [
      { t: 'نظرية الطاقة الحركية', a: ['\\tfrac12 m\\,v^2', 0.5 * p.m * v * v], b: ['(P_x+F_x-f)\\,x', (s.px + s.Fx - p.f) * x], u: 'J' },
      { t: 'العلاقة دون الزمن', a: ['v^2', v * v], b: ['2\\,a\\,x', 2 * s.a * x], u: 'm^2/s^2' },
    ] : [{ t: 'توازن القوى على المسار', a: ['P_x+F_x', s.px + s.Fx], b: ['f', s.f], u: 'N', ref: s.P }],
    how: s.lift ? 'المركبة الناظمية لقوة الجر أكبر من مركبة الثقل: الجسم ينفصل عن المستوي ولا يبقى رد فعل، فلا تصلح المعادلات بعد ذلك.' : s.moving ? `${EXACT} زاوية قوة الجر غيرت R: ${Fy ? 'R أصغر من P·cosα' : 'هنا β أو F معدومة فيبقى R = P·cosα'}.` : 'القوة المحركة لا تتجاوز الاحتكاك الأعظمي: a = 0.',
  }
}

const rc: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), on = !p.mode, R = p.R * 1e3, C = p.C * 1e-6, s = f.rc(R, C, p.E, t, on), I0 = p.E / R, e = `e^{-${over(n(t), n(s.tau))}}`, r = `${ex(p.R)}\\times10^{3}`, c = `${ex(p.C)}\\times10^{-6}`
  return {
    eqs: [
      { t: 'قانون جمع التوترات', s: on ? 'u_R+u_C=E' : 'u_R+u_C=0' },
      { t: 'المعادلة التفاضلية', s: on ? '\\frac{du_C}{dt}+\\frac{1}{RC}\\,u_C=\\frac{E}{RC}' : '\\frac{du_C}{dt}+\\frac{1}{RC}\\,u_C=0' },
      { t: 'ثابت الزمن', s: '\\tau=R\\,C' },
      { t: 'التوتر', s: on ? 'u_C=E\\left(1-e^{-t/\\tau}\\right)' : 'u_C=E\\,e^{-t/\\tau}' },
      { t: 'التيار', s: on ? 'i=C\\,\\frac{du_C}{dt}=\\frac{E}{R}\\,e^{-t/\\tau}' : 'i=C\\,\\frac{du_C}{dt}=-\\frac{E}{R}\\,e^{-t/\\tau}' },
      { t: 'الشحنة والطاقة', s: 'q=C\\,u_C\\quad E_C=\\tfrac12 C\\,u_C^2' },
    ],
    steps: [
      { t: 'ثابت الزمن', f: '\\tau=R\\,C', n: `${r}\\times${c}`, v: s.tau, u: 's', key: '\\tau' },
      { t: 'مدة الشحن أو التفريغ العملية', f: 't=5\\,\\tau', n: `5\\times${n(s.tau)}`, v: 5 * s.tau, u: 's' },
      { t: 'الشدة العظمى', f: 'I_0=\\frac{E}{R}', n: `\\frac{${ex(p.E)}}{${r}}`, v: I0, u: 'A', to: [1e3, 'mA'] },
      { t: 'توتر المكثفة الآن', f: on ? 'u_C=E\\left(1-e^{-t/\\tau}\\right)' : 'u_C=E\\,e^{-t/\\tau}', n: on ? `${ex(p.E)}\\times\\left(1-${e}\\right)` : `${ex(p.E)}\\times ${e}`, v: s.uC, u: 'V', key: 'u_C(t)', ref: p.E },
      { t: 'توتر الناقل الأومي', f: on ? 'u_R=E-u_C' : 'u_R=-u_C', n: on ? `${ex(p.E)}-${n(s.uC)}` : `-${n(s.uC)}`, v: s.uR, u: 'V', ref: p.E },
      { t: 'شدة التيار الآن', f: 'i=\\frac{u_R}{R}', n: `\\frac{${n(s.uR)}}{${r}}`, v: s.i, u: 'A', to: [1e3, 'mA'], ref: I0 },
      { t: 'الشحنة', f: 'q=C\\,u_C', n: `${c}\\times${n(s.uC)}`, v: s.q, u: 'C', to: [1e3, 'mC'] },
      { t: 'الطاقة المخزنة', f: 'E_C=\\tfrac12 C\\,u_C^2', n: `0,5\\times${c}\\times${pw(n(s.uC))}`, v: s.W, u: 'J', to: [1e3, 'mJ'], key: 'E_C' },
    ],
    checks: [
      { t: 'قانون جمع التوترات', a: ['R\\,i+u_C', s.uR + s.uC], b: [on ? 'E' : '0', on ? p.E : 0], u: 'V', ref: p.E },
      { t: 'التيار من ميل المماس لمنحنى التوتر', a: ['C\\,\\frac{\\Delta u_C}{\\Delta t}', C * slope((u) => f.rc(R, C, p.E, u, on).uC, t, s.tau * 1e-3)], b: ['i', s.i], u: 'A' },
    ],
    how: EXACT,
  }
}

const rl: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), on = !p.mode, L = p.L / 1e3, T = t / 1e3, s = f.rl(p.R, L, p.E, T, on, p.r), Rt = p.R + p.r, e = `e^{-${over(n(T), n(s.tau))}}`, l = `${ex(p.L)}\\times10^{-3}`
  return {
    eqs: [
      { t: 'قانون جمع التوترات', s: on ? 'u_b+u_R=E\\quad u_b=L\\,\\frac{di}{dt}+r\\,i' : 'u_b+u_R=0\\quad u_b=L\\,\\frac{di}{dt}+r\\,i' },
      { t: 'المعادلة التفاضلية', s: `\\frac{di}{dt}+\\frac{R+r}{L}\\,i=${on ? '\\frac{E}{L}' : '0'}` },
      { t: 'ثابت الزمن والتيار الدائم', s: '\\tau=\\frac{L}{R+r}\\quad I_0=\\frac{E}{R+r}' },
      { t: 'الحل', s: on ? 'i(t)=I_0\\left(1-e^{-t/\\tau}\\right)' : 'i(t)=I_0\\,e^{-t/\\tau}' },
      { t: 'توتر الوشيعة', s: on ? 'u_b=E\\,e^{-t/\\tau}+r\\,i' : 'u_b=-E\\,e^{-t/\\tau}+r\\,i' },
      { t: 'الطاقة المخزنة', s: 'E_L=\\tfrac12 L\\,i^2' },
    ],
    steps: [
      { t: 'ثابت الزمن', f: '\\tau=\\frac{L}{R+r}', n: `\\frac{${l}}{${ex(p.R)}+${ex(p.r)}}`, v: s.tau, u: 's', to: [1e3, 'ms'], key: '\\tau' },
      { t: 'الشدة في النظام الدائم', f: 'I_0=\\frac{E}{R+r}', n: `\\frac{${ex(p.E)}}{${ex(p.R)}+${ex(p.r)}}`, v: s.I0, u: 'A', to: [1e3, 'mA'], key: 'I_0' },
      { t: 'شدة التيار الآن', f: on ? 'i=I_0\\left(1-e^{-t/\\tau}\\right)' : 'i=I_0\\,e^{-t/\\tau}', n: on ? `${n(s.I0)}\\times\\left(1-${e}\\right)` : `${n(s.I0)}\\times ${e}`, v: s.i, u: 'A', to: [1e3, 'mA'], key: 'i(t)', ref: s.I0 },
      { t: 'توتر الناقل الأومي', f: 'u_R=R\\,i', n: `${ex(p.R)}\\times${n(s.i)}`, v: s.uR, u: 'V' },
      { t: 'توتر الوشيعة', f: on ? 'u_b=E\\,e^{-t/\\tau}+r\\,i' : 'u_b=-E\\,e^{-t/\\tau}+r\\,i', n: `${on ? '' : '-'}${ex(p.E)}\\times ${e}+${ex(p.r)}\\times${n(s.i)}`, v: s.ub, u: 'V', ref: p.E },
      { t: 'الطاقة المخزنة', f: 'E_L=\\tfrac12 L\\,i^2', n: `0,5\\times${l}\\times${pw(n(s.i))}`, v: s.W, u: 'J', to: [1e3, 'mJ'] },
    ],
    checks: [
      { t: 'قانون جمع التوترات', a: ['u_b+u_R', s.ub + s.uR], b: [on ? 'E' : '0', on ? p.E : 0], u: 'V', ref: p.E },
      { t: 'توتر الوشيعة من ميل المماس لمنحنى التيار', a: ['L\\,\\frac{\\Delta i}{\\Delta t}+r\\,i', L * slope((u) => f.rl(p.R, L, p.E, u, on, p.r).i, T, s.tau * 1e-3) + p.r * s.i], b: ['u_b', s.ub], u: 'V', ref: (Rt * s.I0) / 10 },
    ],
    how: EXACT,
  }
}

const titration: Fn = (p, V, q) => {
  const n = (v: number) => mid(v, q + 2), s = titr(p), a = ACIDS[p.acid], acid = a.kind === 'acid', VE = (p.ca * p.va) / p.cb, ph = f.pH(s, V), Vt = p.va + V, h = 10 ** -ph, oh = f.PHYS.Kw / h, Ka = 10 ** -a.pKa
  const Ca = (p.ca * p.va) / Vt, Cb = (p.cb * V) / Vt, ion = acid ? (Ca * Ka) / (Ka + h) : (Ca * h) / (Ka + h), at = Math.abs(V - VE) < 1e-6 * VE, before = V < VE && !at, d = Math.abs(Cb - Ca), k = ex(a.pKa)
  /** الحساب باليد كما في البكالوريا، حسب المرحلة */
  const hand: Step = at ? a.strong ? { t: 'عند التكافؤ: محلول معتدل', f: 'pH=7', v: 7 }
      : acid ? { t: 'عند التكافؤ: محلول الأساس المرافق وحده', f: 'pH=\\tfrac12\\left(14+pK_a+\\log C\\right)', n: `0,5\\times(14+${k}+\\log(${n(Ca)}))`, v: 0.5 * (14 + a.pKa + Math.log10(Ca)) } : { t: 'عند التكافؤ: محلول الحمض المرافق وحده', f: 'pH=\\tfrac12\\left(pK_a-\\log C\\right)', n: `0,5\\times(${k}-\\log(${n(Ca)}))`, v: 0.5 * (a.pKa - Math.log10(Ca)) }
    : !before ? acid ? { t: 'بعد التكافؤ: الأساس القوي زائد', f: 'pH=14+\\log\\frac{C_bV-C_aV_a}{V_a+V}', n: `14+\\log\\left(\\frac{${ex(p.cb)}\\times${n(V)}-${ex(p.ca)}\\times${ex(p.va)}}{${ex(p.va)}+${n(V)}}\\right)`, v: 14 + Math.log10(d) } : { t: 'بعد التكافؤ: الحمض القوي زائد', f: 'pH=-\\log\\frac{C_bV-C_aV_a}{V_a+V}', n: `-\\log\\left(\\frac{${ex(p.cb)}\\times${n(V)}-${ex(p.ca)}\\times${ex(p.va)}}{${ex(p.va)}+${n(V)}}\\right)`, v: -Math.log10(d) }
    : a.strong ? { t: 'قبل التكافؤ: الحمض القوي زائد', f: 'pH=-\\log\\frac{C_aV_a-C_bV}{V_a+V}', n: `-\\log\\left(\\frac{${ex(p.ca)}\\times${ex(p.va)}-${ex(p.cb)}\\times${n(V)}}{${ex(p.va)}+${n(V)}}\\right)`, v: -Math.log10(d) }
    : V === 0 ? acid ? { t: 'قبل الإضافة: الحمض الضعيف وحده', f: 'pH=\\tfrac12\\left(pK_a-\\log C_a\\right)', n: `0,5\\times(${k}-\\log(${ex(p.ca)}))`, v: 0.5 * (a.pKa - Math.log10(p.ca)) } : { t: 'قبل الإضافة: الأساس الضعيف وحده', f: 'pH=\\tfrac12\\left(14+pK_a+\\log C_a\\right)', n: `0,5\\times(14+${k}+\\log(${ex(p.ca)}))`, v: 0.5 * (14 + a.pKa + Math.log10(p.ca)) }
    : acid ? { t: 'قبل التكافؤ: مزيج الحمض وأساسه المرافق', f: 'pH=pK_a+\\log\\frac{[A^-]}{[AH]}=pK_a+\\log\\frac{V}{V_E-V}', n: `${k}+\\log\\left(\\frac{${n(V)}}{${mid(VE, 9)}-${n(V)}}\\right)`, v: a.pKa + Math.log10(V / (VE - V)) }
    : { t: 'قبل التكافؤ: مزيج الأساس وحمضه المرافق', f: 'pH=pK_a+\\log\\frac{[B]}{[BH^+]}=pK_a+\\log\\frac{V_E-V}{V}', n: `${k}+\\log\\left(\\frac{${mid(VE, 9)}-${n(V)}}{${n(V)}}\\right)`, v: a.pKa + Math.log10((VE - V) / V) }
  const near = Math.abs(V / VE - 1) < 0.05, I = INDICATORS[p.ind], pE = f.pH(s, VE)
  return {
    eqs: [
      { t: 'معادلة المعايرة', s: ['\\mathrm{H_3O^++OH^-\\rightarrow 2\\,H_2O}', '\\mathrm{CH_3COOH+OH^-\\rightarrow CH_3COO^-+H_2O}', '\\mathrm{HCOOH+OH^-\\rightarrow HCOO^-+H_2O}', '\\mathrm{NH_3+H_3O^+\\rightarrow NH_4^++H_2O}'][p.acid] },
      { t: 'علاقة التكافؤ', s: 'C_a\\,V_a=C_b\\,V_E' },
      { t: 'تعريف الـ pH والجداء الشاردي', s: 'pH=-\\log[\\mathrm{H_3O^+}]\\quad [\\mathrm{H_3O^+}][\\mathrm{OH^-}]=10^{-14}' },
      ...(a.strong ? [] : [{ t: 'ثابت الحموضة', s: acid ? 'K_a=\\frac{[A^-][\\mathrm{H_3O^+}]}{[AH]}\\quad pH=pK_a+\\log\\frac{[A^-]}{[AH]}' : 'K_a=\\frac{[B][\\mathrm{H_3O^+}]}{[BH^+]}\\quad pH=pK_a+\\log\\frac{[B]}{[BH^+]}' }]),
      { t: 'الحياد الكهربائي (المعادلة التي يحلها المخبر)', s: acid ? '[\\mathrm{H_3O^+}]+[\\mathrm{Na^+}]=[\\mathrm{OH^-}]+[A^-]' : '[\\mathrm{H_3O^+}]+[BH^+]=[\\mathrm{OH^-}]+[\\mathrm{Cl^-}]' },
      { t: 'الناقلية النوعية', s: '\\sigma=\\sum\\lambda_i\\,[X_i]' },
    ],
    steps: [
      { t: 'كمية المادة المعايرة', f: 'n_a=C_a\\,V_a', n: `${ex(p.ca)}\\times${ex(p.va)}\\times10^{-3}`, v: p.ca * p.va * 1e-3, u: 'mol', to: [1e3, 'mmol'] },
      { t: 'حجم التكافؤ', f: 'V_E=\\frac{C_a\\,V_a}{C_b}', n: `\\frac{${ex(p.ca)}\\times${ex(p.va)}}{${ex(p.cb)}}`, v: VE, u: 'mL', key: 'V_E' },
      { t: 'الكمية المضافة الآن', f: 'n_b=C_b\\,V', n: `${ex(p.cb)}\\times${n(V)}\\times10^{-3}`, v: p.cb * V * 1e-3, u: 'mol', to: [1e3, 'mmol'] },
      { ...hand, ref: 7, key: 'pH' },
      { t: 'تركيز شوارد الهيدرونيوم (من الـ pH المضبوط)', f: '[\\mathrm{H_3O^+}]=10^{-pH}', n: `10^{-${num(ph, q + 4)}}`, v: h, u: 'mol/L' },
      { t: 'تركيز شوارد الهيدروكسيد', f: '[\\mathrm{OH^-}]=\\frac{10^{-14}}{[\\mathrm{H_3O^+}]}', n: `\\frac{10^{-14}}{${n(h)}}`, v: oh, u: 'mol/L' },
      { t: 'الناقلية النوعية بعد التصحيح من التمديد', f: '\\sigma\\,\\frac{V_a+V}{V_a}', n: `(35\\times${n(h)}+19,9\\times${n(oh)}+${ex(LAM[p.acid])}\\times${n(ion)}+${acid ? '5,01' : '7,63'}\\times${n(Cb)})\\times\\frac{${n(Vt)}}{${ex(p.va)}}`, v: f.sigma(s, V, LAM[p.acid]), u: 'S/m' },
    ],
    checks: [
      { t: 'الحساب باليد مقارنا بالحل المضبوط', a: ['pH_{\\text{calcul}}', hand.v], b: ['pH', ph], ref: 7, why: near ? 'قرب التكافؤ يتغير الـ pH بسرعة كبيرة، فتبتعد علاقة الحساب باليد عن القيمة المضبوطة.' : 'علاقة الحساب باليد تهمل الشوارد الآتية من تفكك الماء ومن تفكك الحمض نفسه؛ الفرق يكون صغيرا كلما ابتعدنا عن بداية المعايرة وعن التكافؤ.' },
      { t: 'الحياد الكهربائي للمحلول', a: [acid ? '[\\mathrm{H_3O^+}]+[\\mathrm{Na^+}]' : '[\\mathrm{H_3O^+}]+[BH^+]', acid ? h + Cb : h + ion], b: [acid ? '[\\mathrm{OH^-}]+[A^-]' : '[\\mathrm{OH^-}]+[\\mathrm{Cl^-}]', acid ? oh + ion : oh + Cb], u: 'mol/L' },
    ],
    how: `الـ pH يحسب من معادلة الحياد الكهربائي بتنصيف المجال 60 مرة (خطأ أصغر من 10⁻¹³)، دون أي تقريب، ولذلك يصلح حتى عند التكافؤ (pH = ${pE.toFixed(2).replace('.', ',')}). الكاشف «${I.name}» مجاله ${String(I.lo).replace('.', ',')} – ${String(I.hi).replace('.', ',')}: ${pE >= I.lo && pE <= I.hi ? 'يضم pH التكافؤ، فهو مناسب.' : 'لا يضم pH التكافؤ.'}`,
  }
}

const nucleus: Fn = (p) => {
  const u = f.NUCLIDES[p.n], b = f.binding(u), N = u.A - u.Z, d7 = (v: number) => v.toFixed(7).replace('.', ',')
  return {
    eqs: [
      { t: 'تركيب النواة', s: `\\nuc{${u.A}}{${u.Z}}{${u.sym}}:\\quad Z=${u.Z}\\quad N=A-Z=${N}` },
      { t: 'النقص الكتلي', s: '\\Delta m=Z\\,m_p+(A-Z)\\,m_n-m' },
      { t: 'طاقة الربط', s: 'E_l=\\Delta m\\cdot c^2\\quad 1\\,\\mathrm u=931,5\\,\\mathrm{MeV}/c^2' },
      { t: 'طاقة الربط لكل نكليون', s: '\\frac{E_l}{A}' },
    ],
    steps: [
      { t: 'كتلة النواة: كتلة الذرة ناقص كتلة الإلكترونات', f: 'm=m_{at}-Z\\,m_e', n: `${ex(+u.atomic.toFixed(6))}-${u.Z}\\times0,00054858`, v: b.m, u: 'u', sig: 8 },
      { t: 'كتلة النكليونات متفرقة', f: 'Z\\,m_p+N\\,m_n', n: `${u.Z}\\times1,007276+${N}\\times1,008665`, v: u.Z * f.PHYS.mp + N * f.PHYS.mn, u: 'u', sig: 8 },
      { t: 'النقص الكتلي', f: '\\Delta m=Z\\,m_p+N\\,m_n-m', n: `${d7(u.Z * f.PHYS.mp + N * f.PHYS.mn)}-${d7(b.m)}`, v: b.dm, u: 'u', sig: 4, ref: 0.1 },
      { t: 'طاقة الربط', f: 'E_l=\\Delta m\\times931,5', n: `${mid(b.dm, 8)}\\times931,5`, v: b.El, u: 'MeV', sig: 4 },
      { t: 'طاقة الربط بالجول', f: 'E_l\\times1,602\\times10^{-13}', n: `${mid(b.El, 7)}\\times1,602\\times10^{-13}`, v: b.El * 1.602e-13, u: 'J' },
      { t: 'طاقة الربط لكل نكليون', f: '\\frac{E_l}{A}', n: `\\frac{${mid(b.El, 7)}}{${u.A}}`, v: b.perNucleon, u: 'MeV/nucl\\acute{e}on', sig: 4 },
    ],
    checks: [{ t: 'طاقة الربط بوحدات الجملة الدولية', a: ['\\Delta m\\,(\\mathrm{kg})\\times c^2', (b.dm * 1.66054e-27 * f.PHYS.c ** 2) / 1.602e-13], b: ['\\Delta m\\times931,5', b.El], u: 'MeV', why: 'الفرق آت من تقريب الثوابت 931,5 و c و 1 u فقط.' }],
    how: 'النقص الكتلي فرق بين عددين متقاربين جدا: نحتفظ بستة أرقام على الأقل بعد الفاصلة في الكتل، وإلا ضاعت النتيجة كلها عند الطرح.',
  }
}

const decay: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), i = ISOTOPES[p.iso], day = i.unit === 'يوم', U = day ? 'j' : 'ans', sec = day ? 86400 : 31557600, T = t * i.half, lam = Math.LN2 / i.half, ls = lam / sec, N = f.remaining(N_DECAY, 1, t), sim = alive(p.seed, t)
  return {
    eqs: [
      { t: 'قانون التناقص', s: 'N(t)=N_0\\,e^{-\\lambda t}' },
      { t: 'المعادلة التفاضلية', s: '\\frac{dN}{dt}+\\lambda\\,N=0' },
      { t: 'نصف العمر وثابت التفكك', s: '\\lambda=\\frac{\\ln 2}{t_{1/2}}\\quad\\tau=\\frac{1}{\\lambda}' },
      { t: 'الأنوية المتفككة والنشاط', s: "N_d=N_0-N\\quad A=\\lambda\\,N=A_0\\,e^{-\\lambda t}" },
      { t: 'التأريخ', s: 't=\\frac{t_{1/2}}{\\ln 2}\\,\\ln\\frac{N_0}{N}' },
    ],
    steps: [
      { t: 'ثابت التفكك', f: '\\lambda=\\frac{\\ln 2}{t_{1/2}}', n: `\\frac{\\ln 2}{${ex(i.half)}}`, v: lam, u: `${U}^{-1}` },
      { t: 'ثابت التفكك بوحدة الجملة الدولية', f: '\\lambda=\\frac{\\ln 2}{t_{1/2}\\,(\\mathrm s)}', n: `\\frac{\\ln 2}{${ex(i.half)}\\times${sec}}`, v: ls, u: 's^{-1}', key: '\\lambda' },
      { t: 'الزمن المنقضي', f: `t=${num(t, 4)}\\;t_{1/2}`, n: `${n(t)}\\times${ex(i.half)}`, v: T, u: U },
      { t: 'الأنوية المتبقية حسب القانون', f: 'N=N_0\\,e^{-\\lambda t}', n: `${N_DECAY}\\times e^{-${n(lam)}\\times${n(T)}}`, v: N, key: 'N(t)' },
      { t: 'الأنوية المتفككة', f: 'N_d=N_0-N', n: `${N_DECAY}-${n(N)}`, v: N_DECAY - N, ref: N_DECAY },
      { t: 'النشاط الآن', f: 'A=\\lambda\\,N', n: `${n(ls)}\\times${n(N)}`, v: ls * N, u: 'Bq', key: 'A(t)' },
    ],
    checks: [
      { t: 'بنصف العمر بدل الأسية', a: ['N_0/2^{\\,t/t_{1/2}}', N_DECAY / 2 ** t], b: ['N_0\\,e^{-\\lambda t}', N_DECAY * Math.exp(-lam * T)] },
      { t: 'العدد في المشهد العشوائي مقارنا بالقانون', a: ['N_{\\text{sim}}', sim], b: ['N_0\\,e^{-\\lambda t}', N], ref: N_DECAY, why: `التفكك عشوائي: الفرق المنتظر من رتبة ${Math.max(1, Math.round(Math.sqrt((N * (N_DECAY - N)) / N_DECAY)))} نواة مع 400 نواة، ويصغر نسبيا كلما كبر العدد.` },
    ],
    how: 'القانون صيغة مضبوطة. أما أنوية المشهد فلكل واحدة لحظة تفكك مسحوبة عشوائيا بنفس الاحتمال، ورقم المحاولة يغير السحب.',
  }
}

const fission: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), g = Math.min(Math.floor(t), FGEN - 1), xs = Array.from({ length: g + 1 }, (_, i) => fissions(p.k, i)), tot = xs.reduce((a, b) => a + b, 0), ideal = p.k === 1 ? g + 1 : (p.k ** (g + 1) - 1) / (p.k - 1)
  return {
    eqs: [
      { t: 'تفاعل الانشطار', s: '\\nuc{235}{92}{U}+\\nuc{1}{0}{n}\\rightarrow\\nuc{140}{56}{Ba}+\\nuc{93}{36}{Kr}+3\\,\\nuc{1}{0}{n}' },
      { t: 'الطاقة المحررة من انشطار واحد', s: 'E_{lib}=(m_i-m_f)\\,c^2=172\\,\\mathrm{MeV}' },
      { t: 'عدد الانشطارات في الجيل g', s: 'N_g=k^{\\,g}' },
      { t: 'المجموع', s: 'N_{tot}=1+k+k^2+\\dots+k^{\\,g}' },
      { t: 'الشرط', s: 'k<1\\;:\\;\\text{sous-critique}\\quad k=1\\;:\\;\\text{critique}\\quad k>1\\;:\\;\\text{sur-critique}' },
    ],
    steps: [
      { t: `الجيل الحالي g = ${g}`, f: 'N_g=k^{\\,g}', n: `${ex(p.k)}^{${g}}`, v: p.k ** g, key: 'N_g', int: true },
      { t: 'المجموع في المشهد (كل جيل مقرب إلى عدد صحيح)', f: 'N_{tot}', n: xs.join('+'), v: tot, sig: 6, int: true },
      { t: 'الطاقة المحررة', f: 'E=N_{tot}\\times172', n: `${tot}\\times172`, v: tot * 172, u: 'MeV' },
      { t: 'بالجول', f: 'E\\times1,602\\times10^{-13}', n: `${tot * 172}\\times1,602\\times10^{-13}`, v: tot * 172 * 1.602e-13, u: 'J' },
      { t: 'للمقارنة: طاقة انشطار 1 g من اليورانيوم 235', f: 'E=\\frac{m}{M}\\,N_A\\,E_{lib}', n: '\\frac{1}{235}\\times6,022\\times10^{23}\\times172\\times1,602\\times10^{-13}', v: (6.022e23 / 235) * 172 * 1.602e-13, u: 'J' },
    ],
    checks: [{ t: 'المجموع بصيغة المتتالية الهندسية', a: ['N_{tot}', tot], b: [p.k === 1 ? 'g+1' : '\\frac{k^{\\,g+1}-1}{k-1}', ideal], ref: 1, why: 'المشهد يقرب عدد الانشطارات في كل جيل إلى عدد صحيح (لا يوجد نصف انشطار)، لذلك يظهر فرق صغير.' }],
    how: `العد مضبوط داخل النموذج: ${n(p.k)} انشطار جديد في المتوسط بعد كل انشطار، والمشهد يتوقف عند ستة أجيال.`,
  }
}

/** الحل التحليلي لمعادلة سرعة الأسترة، للتحقق من الحل العددي خطوة خطوة */
export const esterExact = (p: P, t: number) => {
  const s = est(p), { na, nb } = p, K = s.al.K
  if (p.w) { if (Math.abs(na - nb) < 1e-9) return { x: (na * na * s.k * t) / (1 + na * s.k * t) }; const E = Math.exp(-s.k * (nb - na) * t); return { x: (na * nb * (1 - E)) / (nb - na * E) } }
  const A = 1 - 1 / K, S = na + nb, d = Math.sqrt(S * S - 4 * A * na * nb), x1 = (S - d) / (2 * A), x2 = (S + d) / (2 * A), E = Math.exp(-s.k * d * t)
  return { x: (x1 * x2 * (1 - E)) / (x2 - x1 * E) }
}
const ester: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), s = est(p), K = s.al.K, x = f.sample(s.tab, s.T, t), { na, nb } = p, S = K * (na + nb), dis = S * S - 4 * (K - 1) * K * na * nb, open = na - x > 1e-6 && nb - x > 1e-6
  return {
    eqs: [
      { t: 'معادلة الأسترة', s: '\\mathrm{CH_3COOH+R{-}OH\\rightleftharpoons CH_3COOR+H_2O}' },
      { t: 'كسر التفاعل', s: 'Q_r=\\frac{n_{ester}\\,n_{eau}}{n_{acide}\\,n_{alcool}}=\\frac{x^2}{(n_A-x)(n_B-x)}' },
      { t: 'عند التوازن', s: 'K=\\frac{x_f^2}{(n_A-x_f)(n_B-x_f)}' },
      ...(p.w ? [] : [{ t: 'معادلة الدرجة الثانية التي نحلها', s: '(K-1)\\,x_f^2-K(n_A+n_B)\\,x_f+K\\,n_A\\,n_B=0' }]),
      { t: 'المردود', s: 'r=\\frac{x}{x_{max}}\\times100' },
      { t: 'السرعة في هذا النموذج', s: '\\frac{dx}{dt}=k\\left[(n_A-x)(n_B-x)-\\frac{x^2}{K}\\right]' },
    ],
    steps: [
      { t: 'التقدم الأعظمي', f: 'x_{max}=\\min(n_A\\,;\\,n_B)', v: s.xmax, u: 'mol' },
      ...(p.w ? [{ t: 'نزع الماء يمنع التفاعل العكسي: التفاعل تام', f: 'x_f=x_{max}', v: s.xf, u: 'mol', key: 'x_f' }] : [
        { t: 'مميز معادلة التوازن من الدرجة الثانية', f: '\\Delta=\\left[K(n_A+n_B)\\right]^2-4(K-1)K\\,n_A\\,n_B', n: `(${ex(K)}\\times(${ex(na)}+${ex(nb)}))^2-4\\times(${ex(K)}-1)\\times${ex(K)}\\times${ex(na)}\\times${ex(nb)}`, v: dis, u: 'mol^2' },
        { t: 'التقدم عند التوازن', f: 'x_f=\\frac{K(n_A+n_B)-\\sqrt\\Delta}{2(K-1)}', n: `\\frac{${ex(K)}\\times(${ex(na)}+${ex(nb)})-\\sqrt{${mid(dis, 10)}}}{2\\times(${ex(K)}-1)}`, v: s.xf, u: 'mol', key: 'x_f' },
      ]),
      { t: 'المردود عند التوازن', f: 'r_f=\\frac{x_f}{x_{max}}\\times100', n: `\\frac{${n(s.xf)}}{${ex(s.xmax)}}\\times100`, v: (100 * s.xf) / s.xmax, u: '\\%', key: 'r_f' },
      { t: 'التقدم الآن (من المنحنى)', f: 'x(t)', v: x, u: 'mol', key: 'x(t)' },
      { t: 'المردود الآن', f: 'r=\\frac{x}{x_{max}}\\times100', n: `\\frac{${n(x)}}{${ex(s.xmax)}}\\times100`, v: (100 * x) / s.xmax, u: '\\%' },
      ...(!p.w && open ? [{ t: x < s.xf * 0.999 ? 'كسر التفاعل الآن: أصغر من K، فالتفاعل يتطور نحو الأستر' : 'كسر التفاعل الآن: بلغ K، توازن', f: 'Q_r=\\frac{x^2}{(n_A-x)(n_B-x)}', n: `\\frac{${pw(n(x))}}{(${ex(na)}-${n(x)})\\times(${ex(nb)}-${n(x)})}`, v: (x * x) / ((na - x) * (nb - x)) }] : []),
    ],
    checks: [
      ...(p.w ? [] : [{ t: 'التعويض في عبارة ثابت التوازن', a: ['\\frac{x_f^2}{(n_A-x_f)(n_B-x_f)}', s.xf ** 2 / ((na - s.xf) * (nb - s.xf))], b: ['K', K] } as Check]),
      { t: 'التقدم: الحل العددي مقارنا بالحل الرياضي المضبوط', a: ['x_{\\text{num}}', x], b: ['x_{\\text{exact}}', esterExact(p, t).x], u: 'mol', ref: s.xmax, why: 'الحل العددي يتقدم بخطوات زمنية قصيرة، ولكل خطوة خطأ صغير.' },
    ],
    how: 'التوازن محسوب من معادلة الدرجة الثانية مباشرة. أما تطور التقدم فمن حل عددي بـ 24000 خطوة (طريقة أولر) على 10 ساعات.',
  }
}

const pile: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), s = cell(p, t), I = p.I / 1e3, Q = I * t * 3600, i = `${ex(p.I)}\\times10^{-3}`
  return {
    eqs: [
      { t: 'عند المصعد، القطب السالب (أكسدة)', s: '\\mathrm{Zn\\rightarrow Zn^{2+}+2\\,e^-}' },
      { t: 'عند المهبط، القطب الموجب (إرجاع)', s: '\\mathrm{Cu^{2+}+2\\,e^-\\rightarrow Cu}' },
      { t: 'كمية الكهرباء', s: 'Q=I\\,\\Delta t=n(e^-)\\,F\\quad n(e^-)=2\\,x' },
      { t: 'التقدم', s: 'x=\\frac{I\\,\\Delta t}{2\\,F}' },
      { t: 'تغير الكتلتين', s: '\\Delta m(\\mathrm{Zn})=-x\\,M(\\mathrm{Zn})\\quad\\Delta m(\\mathrm{Cu})=x\\,M(\\mathrm{Cu})' },
      { t: 'كسر التفاعل', s: 'Q_r=\\frac{[\\mathrm{Zn^{2+}}]}{[\\mathrm{Cu^{2+}}]}' },
    ],
    steps: [
      { t: 'كمية الكهرباء', f: 'Q=I\\,\\Delta t', n: `${i}\\times${n(t)}\\times3600`, v: Q, u: 'C', key: 'Q' },
      { t: 'التقدم', f: 'x=\\frac{Q}{2\\,F}', n: `\\frac{${n(Q)}}{2\\times${F}}`, v: s.x, u: 'mol', to: [1e3, 'mmol'], key: 'x' },
      { t: 'كتلة الزنك المستهلكة', f: '\\Delta m(\\mathrm{Zn})=-x\\,M', n: `-${n(s.x)}\\times65,4`, v: s.dZn, u: 'g', key: '\\Delta m(\\mathrm{Zn})' },
      { t: 'كتلة النحاس المترسبة', f: '\\Delta m(\\mathrm{Cu})=x\\,M', n: `${n(s.x)}\\times63,5`, v: s.dCu, u: 'g' },
      { t: 'تركيز شوارد النحاس', f: '[\\mathrm{Cu^{2+}}]=c-\\frac{x}{V}', n: `${ex(p.c)}-\\frac{${n(s.x)}}{0,1}`, v: s.cu, u: 'mol/L', ref: p.c },
      { t: 'تركيز شوارد الزنك', f: '[\\mathrm{Zn^{2+}}]=c+\\frac{x}{V}', n: `${ex(p.c)}+\\frac{${n(s.x)}}{0,1}`, v: s.zn, u: 'mol/L' },
      ...(s.cu > 1e-3 * p.c ? [{ t: 'كسر التفاعل', f: 'Q_r=\\frac{[\\mathrm{Zn^{2+}}]}{[\\mathrm{Cu^{2+}}]}', n: `\\frac{${n(s.zn)}}{${mid(s.cu, 9)}}`, v: s.zn / s.cu }] : []),
      { t: 'مدة الاشتغال القصوى', f: '\\Delta t_{max}=\\frac{2\\,F\\,c\\,V}{I}', n: `\\frac{2\\times${F}\\times${ex(p.c)}\\times0,1}{${i}}`, v: s.end * 3600, u: 's', to: [1 / 3600, 'h'], key: '\\Delta t_{max}' },
    ],
    checks: [
      { t: 'كمية الكهرباء من كتلة النحاس', a: ['2F\\,\\frac{\\Delta m(\\mathrm{Cu})}{M}', (2 * F * s.dCu) / 63.5], b: ['I\\,\\Delta t', Q], u: 'C' },
      { t: 'انحفاظ الشوارد المعدنية', a: ['[\\mathrm{Zn^{2+}}]+[\\mathrm{Cu^{2+}}]', s.zn + s.cu], b: ['2\\,c', 2 * p.c], u: 'mol/L' },
    ],
    how: 'التيار ثابت طول المدة، فالتقدم دالة خطية للزمن ولا يوجد تقريب عددي.',
  }
}

const bohr: Fn = (p, _t, q) => {
  const n = (v: number) => mid(v, q + 2), Ei = f.levelE(p.i), Ef = f.levelE(p.f), dE = Ef - Ei, a = Math.abs(dE), none = p.i === p.f, J = a * 1.602e-19, nm = f.wavelength(dE || 1)
  return {
    eqs: [
      { t: 'طاقة المستوى n', s: 'E_n=-\\frac{13,6}{n^2}\\;(\\mathrm{eV})' },
      { t: 'طاقة الانتقال', s: "\\Delta E=E_{n'}-E_n" },
      { t: 'الفوتون', s: 'h\\,\\nu=\\frac{h\\,c}{\\lambda}=|\\Delta E|' },
      { t: 'طول الموجة', s: '\\lambda=\\frac{h\\,c}{|\\Delta E|}' },
    ],
    steps: [
      { t: 'طاقة المستوى الابتدائي', f: 'E_n=-\\frac{13,6}{n^2}', n: `-\\frac{13,6}{${p.i}^2}`, v: Ei, u: 'eV' },
      { t: 'طاقة المستوى النهائي', f: "E_{n'}=-\\frac{13,6}{n'^2}", n: `-\\frac{13,6}{${p.f}^2}`, v: Ef, u: 'eV' },
      ...(none ? [] : [
        { t: dE < 0 ? 'التغير سالب: إصدار فوتون' : 'التغير موجب: امتصاص فوتون', f: "\\Delta E=E_{n'}-E_n", n: `${n(Ef)}-(${n(Ei)})`, v: dE, u: 'eV', key: '\\Delta E', ref: 13.6 },
        { t: 'بالجول', f: '|\\Delta E|\\times1,602\\times10^{-19}', n: `${n(a)}\\times1,602\\times10^{-19}`, v: J, u: 'J' },
        { t: 'تواتر الفوتون', f: '\\nu=\\frac{|\\Delta E|}{h}', n: `\\frac{${n(J)}}{6,626\\times10^{-34}}`, v: J / f.PHYS.h, u: 'Hz' },
        { t: 'طول الموجة (hc = 1239,84 eV·nm)', f: '\\lambda=\\frac{h\\,c}{|\\Delta E|}', n: `\\frac{1239,84}{${n(a)}}`, v: nm, u: 'nm', key: '\\lambda' },
      ]),
    ],
    checks: none ? [] : [
      { t: 'طول الموجة بوحدات الجملة الدولية', a: ['h\\,c/|\\Delta E|', ((f.PHYS.h * f.PHYS.c) / J) * 1e9], b: ['\\lambda', nm], u: 'nm', why: 'الفرق من تقريب الثوابت h و c و e إلى أربعة أرقام.' },
      { t: 'علاقة ريدبرغ', a: ["1/\\left(R_H\\left|\\frac{1}{n'^2}-\\frac{1}{n^2}\\right|\\right)", 1e9 / (1.097e7 * Math.abs(1 / p.f ** 2 - 1 / p.i ** 2))], b: ['\\lambda', nm], u: 'nm', why: 'القيمة 13,6 eV مقربة إلى ثلاثة أرقام معنوية.' },
    ],
    how: none ? 'المستويان متساويان: لا انتقال ولا فوتون.' : 'حساب مباشر. دقة النتيجة محدودة بدقة القيمة 13,6 eV: ثلاثة أرقام معنوية تكفي.',
  }
}

/** عبارة المهتز المتخامد x/X و v/X حسب النظام، بالحروف وبالأرقام */
const swing = (w0: number, d: number, t: number, n: (v: number) => string): { kind: number; w: number; ab?: number[]; x: string; v: string; fx: string; fv: string } => {
  const D2 = w0 * w0 - d * d, T = n(t)
  if (d === 0) return { kind: 0, w: w0, x: `\\cos(${n(w0)}\\times${T})`, v: `-${n(w0)}\\times\\sin(${n(w0)}\\times${T})`, fx: '\\cos(\\omega_0 t)', fv: '-\\omega_0\\sin(\\omega_0 t)' }
  if (Math.abs(D2) < 1e-9 * w0 * w0) return { kind: 2, w: 0, x: `e^{-${n(d)}\\times${T}}\\times(1+${n(d)}\\times${T})`, v: `-${pw(n(w0))}\\times${T}\\times e^{-${n(d)}\\times${T}}`, fx: 'e^{-\\delta t}(1+\\delta t)', fv: '-\\omega_0^2\\,t\\,e^{-\\delta t}' }
  if (D2 > 0) { const w = Math.sqrt(D2); return { kind: 1, w, x: `e^{-${n(d)}\\times${T}}\\times\\left(\\cos(${n(w)}\\times${T})+\\frac{${n(d)}}{${n(w)}}\\times\\sin(${n(w)}\\times${T})\\right)`, v: `-\\frac{${pw(n(w0))}}{${n(w)}}\\times e^{-${n(d)}\\times${T}}\\times\\sin(${n(w)}\\times${T})`, fx: 'e^{-\\delta t}\\left(\\cos\\omega t+\\frac{\\delta}{\\omega}\\sin\\omega t\\right)', fv: '-\\frac{\\omega_0^2}{\\omega}\\,e^{-\\delta t}\\sin\\omega t' } }
  const s = Math.sqrt(-D2), a = d - s, b = d + s // جذران موجبان: e^{-at} و e^{-bt}
  return { kind: 2, w: 0, ab: [a, b], x: `\\frac{1}{${n(b)}-${n(a)}}\\times\\left(${n(b)}\\times e^{-${n(a)}\\times${T}}-${n(a)}\\times e^{-${n(b)}\\times${T}}\\right)`, v: `\\frac{${n(a)}\\times${n(b)}}{${n(b)}-${n(a)}}\\times\\left(e^{-${n(b)}\\times${T}}-e^{-${n(a)}\\times${T}}\\right)`, fx: '\\frac{b\\,e^{-at}-a\\,e^{-bt}}{b-a}', fv: '\\frac{ab\\left(e^{-bt}-e^{-at}\\right)}{b-a}' }
}
/** النظام اللادوري: a و b هما الأسان في الحل */
const roots = (w: { ab?: number[] }, d: number, w0: number, n: (v: number) => string): Step[] => (w.ab ?? []).map((v, i) => ({ t: i ? 'الأس الثاني في الحل' : 'الأس الأول في الحل', f: `${i ? 'b' : 'a'}=\\delta${i ? '+' : '-'}\\sqrt{\\delta^2-\\omega_0^2}`, n: `${n(d)}${i ? '+' : '-'}\\sqrt{${pw(n(d))}-${pw(n(w0))}}`, v, u: 's^{-1}', ref: d }))
const REG = ['دوري', 'شبه دوري', 'لا دوري']
const spring: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), s = spr(p, t), d = p.h / (2 * p.m), w = swing(s.w0, d, t, n), X = p.X / 100, x = `${ex(p.X)}\\times10^{-2}`, acc = -(p.k * s.x + p.h * s.v) / p.m, E0 = 0.5 * p.k * X * X
  return {
    eqs: [
      { t: 'القانون الثاني لنيوتن', s: p.h ? '-k\\,x-h\\,\\frac{dx}{dt}=m\\,\\frac{d^2x}{dt^2}' : '-k\\,x=m\\,\\frac{d^2x}{dt^2}' },
      { t: 'المعادلة التفاضلية', s: p.h ? '\\frac{d^2x}{dt^2}+\\frac{h}{m}\\,\\frac{dx}{dt}+\\frac{k}{m}\\,x=0' : '\\frac{d^2x}{dt^2}+\\frac{k}{m}\\,x=0' },
      { t: 'النبض والدور الذاتي', s: '\\omega_0=\\sqrt{\\frac{k}{m}}\\quad T_0=2\\pi\\sqrt{\\frac{m}{k}}' },
      { t: `الحل (نظام ${REG[w.kind]}، متروك دون سرعة)`, s: `x(t)=X_m\\,${w.fx}` },
      ...(p.h ? [{ t: 'التخامد والاحتكاك الحرج', s: '\\delta=\\frac{h}{2m}\\quad h_c=2\\sqrt{k\\,m}' }] : []),
      { t: 'الطاقة', s: 'E=\\tfrac12 m\\,v^2+\\tfrac12 k\\,x^2' },
    ],
    steps: [
      { t: 'النبض الذاتي', f: '\\omega_0=\\sqrt{\\frac{k}{m}}', n: `\\sqrt{\\frac{${ex(p.k)}}{${ex(p.m)}}}`, v: s.w0, u: 'rad/s' },
      { t: 'الدور الذاتي', f: 'T_0=2\\pi\\sqrt{\\frac{m}{k}}', n: `2\\pi\\times\\sqrt{\\frac{${ex(p.m)}}{${ex(p.k)}}}`, v: s.T0, u: 's', key: 'T_0' },
      ...(p.h ? [
        { t: 'الاحتكاك الحرج', f: 'h_c=2\\sqrt{k\\,m}', n: `2\\times\\sqrt{${ex(p.k)}\\times${ex(p.m)}}`, v: s.crit, u: 'kg/s' },
        { t: 'معامل التخامد', f: '\\delta=\\frac{h}{2m}', n: `\\frac{${ex(p.h)}}{2\\times${ex(p.m)}}`, v: d, u: 's^{-1}' },
        ...(w.kind === 1 ? [{ t: 'شبه الدور', f: 'T=\\frac{2\\pi}{\\sqrt{\\omega_0^2-\\delta^2}}', n: `\\frac{2\\pi}{\\sqrt{${pw(n(s.w0))}-${pw(n(d))}}}`, v: (2 * Math.PI) / w.w, u: 's' }] : []),
        ...roots(w, d, s.w0, n),
      ] : []),
      { t: 'الموضع الآن', f: `x=X_m\\,${w.fx}`, n: `${x}\\times ${w.x}`, v: s.x, u: 'm', to: [100, 'cm'], key: 'x(t)', ref: X },
      { t: 'السرعة الآن', f: `v=X_m\\left(${w.fv}\\right)`, n: `${x}\\times\\left(${w.v}\\right)`, v: s.v, u: 'm/s', ref: X * s.w0 },
      { t: 'الطاقة الحركية', f: 'E_c=\\tfrac12 m\\,v^2', n: `0,5\\times${ex(p.m)}\\times${pw(n(s.v))}`, v: s.Ec, u: 'J', to: [1e3, 'mJ'] },
      { t: 'الطاقة الكامنة المرونية', f: 'E_{pe}=\\tfrac12 k\\,x^2', n: `0,5\\times${ex(p.k)}\\times${pw(n(s.x))}`, v: s.Ep, u: 'J', to: [1e3, 'mJ'] },
      { t: 'الطاقة الكلية', f: 'E=E_c+E_{pe}', n: `${n(s.Ec)}+${n(s.Ep)}`, v: s.Ec + s.Ep, u: 'J', to: [1e3, 'mJ'], key: 'E' },
    ],
    checks: [
      p.h ? { t: 'الطاقة الضائعة بالاحتكاك: القدرة', a: ['\\Delta E/\\Delta t', slope((u) => { const y = spr(p, u); return y.Ec + y.Ep }, t, s.T0 * 1e-5)], b: ['-h\\,v^2', -p.h * s.v ** 2], u: 'W', ref: (E0 / s.T0) * 0.2 } : { t: 'انحفاظ الطاقة', a: ['E_c+E_{pe}', s.Ec + s.Ep], b: ['\\tfrac12 k\\,X_m^2', E0], u: 'J' },
      { t: 'المعادلة التفاضلية بالأرقام', a: ['\\Delta v/\\Delta t', slope((u) => spr(p, u).v, t, s.T0 * 1e-5)], b: [p.h ? '-(k\\,x+h\\,v)/m' : '-(k/m)\\,x', acc], u: 'm/s^2', ref: X * s.w0 ** 2 * 0.05 },
    ],
    how: EXACT,
  }
}

const pendulum: Fn = (p, t, q) => {
  const n = (v: number) => mid(v, q + 2), s = pend(p, t), g = s.g, th0 = p.th * D, deg = s.th / D, borda = s.T0 * (1 + th0 ** 2 / 16 + (11 * th0 ** 4) / 3072), v = Math.sqrt(Math.max(0, 2 * g * p.L * (Math.cos(s.th) - Math.cos(th0)))), cs = `\\cos(${n(deg)}^\\circ)`, c0 = `\\cos(${ex(p.th)}^\\circ)`, small = p.th * Math.cos((2 * Math.PI * t) / s.T0)
  return {
    eqs: [
      { t: 'المعادلة التفاضلية', s: '\\frac{d^2\\theta}{dt^2}+\\frac{g}{\\ell}\\sin\\theta=0' },
      { t: 'من أجل الزوايا الصغيرة', s: '\\sin\\theta\\approx\\theta\\quad\\theta(t)=\\theta_0\\cos(\\omega_0 t)' },
      { t: 'النبض والدور الذاتي', s: '\\omega_0=\\sqrt{\\frac{g}{\\ell}}\\quad T_0=2\\pi\\sqrt{\\frac{\\ell}{g}}' },
      { t: 'تصحيح السعات الكبيرة (بوردا)', s: 'T\\approx T_0\\left(1+\\frac{\\theta_0^2}{16}+\\frac{11\\,\\theta_0^4}{3072}\\right)' },
      { t: 'انحفاظ الطاقة', s: 'v=\\sqrt{2\\,g\\,\\ell\\,(\\cos\\theta-\\cos\\theta_0)}' },
      { t: 'توتر الخيط', s: 'T_f=m\\,g\\cos\\theta+\\frac{m\\,v^2}{\\ell}' },
    ],
    steps: [
      { t: 'الدور الذاتي (زوايا صغيرة)', f: 'T_0=2\\pi\\sqrt{\\frac{\\ell}{g}}', n: `2\\pi\\times\\sqrt{\\frac{${ex(p.L)}}{${ex(g)}}}`, v: s.T0, u: 's', sig: 4, key: 'T_0' },
      { t: 'السعة بالراديان', f: '\\theta_0\\times\\frac{\\pi}{180}', n: `${ex(p.th)}\\times\\frac{\\pi}{180}`, v: th0, u: 'rad' },
      { t: 'الدور الحقيقي بعلاقة بوردا', f: 'T=T_0\\left(1+\\frac{\\theta_0^2}{16}+\\frac{11\\,\\theta_0^4}{3072}\\right)', n: `${n(s.T0)}\\times\\left(1+\\frac{${pw(n(th0))}}{16}+\\frac{11\\times${pw(n(th0), 4)}}{3072}\\right)`, v: borda, u: 's', sig: 4 },
      { t: 'الزاوية الآن (من الحل العددي)', f: '\\theta(t)', v: deg, u: '^\\circ', key: '\\theta(t)', ref: p.th },
      { t: 'لو كانت الزوايا صغيرة', f: '\\theta=\\theta_0\\cos\\left(\\frac{2\\pi\\,t}{T_0}\\right)', n: `${ex(p.th)}\\times\\cos\\left(\\frac{2\\pi\\times${mid(t, q + 3)}}{${mid(s.T0, q + 3)}}\\right)`, v: small, u: '^\\circ', ref: p.th },
      { t: 'السرعة من انحفاظ الطاقة', f: 'v=\\sqrt{2\\,g\\,\\ell\\,(\\cos\\theta-\\cos\\theta_0)}', n: `\\sqrt{2\\times${ex(g)}\\times${ex(p.L)}\\times|\\cos(${mid(deg, 9)}^\\circ)-${c0}|}`, v, u: 'm/s', key: 'v', ref: Math.sqrt(2 * g * p.L * (1 - Math.cos(th0))) },
      { t: 'توتر الخيط', f: 'T_f=m\\,g\\cos\\theta+\\frac{m\\,v^2}{\\ell}', n: `${ex(p.m)}\\times${ex(g)}\\times ${cs}+\\frac{${ex(p.m)}\\times${pw(n(v))}}{${ex(p.L)}}`, v: p.m * g * Math.cos(s.th) + (p.m * v * v) / p.L, u: 'N', key: 'T_f' },
    ],
    checks: [
      { t: 'السرعة: الحل العددي مقارنا بانحفاظ الطاقة', a: ['\\ell\\,|\\dot\\theta|', Math.abs(s.v)], b: ['v', v], u: 'm/s', ref: Math.sqrt(2 * g * p.L * (1 - Math.cos(th0))) * 0.1 },
      { t: 'الدور: علاقة بوردا مقارنة بالقيمة المضبوطة', a: ['T_{\\text{Borda}}', borda], b: ['T', s.T], u: 's', why: 'علاقة بوردا متوقفة عند θ₀⁴: الفرق ينمو مع السعة.' },
    ],
    at: [['T/4', s.T / 4], ['T/2', s.T / 2], ['T', s.T]],
    how: 'المعادلة غير خطية ولا حل لها بدوال بسيطة: المخبر يحلها بطريقة رونج–كوتا من الرتبة الرابعة بـ 1200 خطوة في كل دورة. الدور من المتوسط الحسابي الهندسي (15 رقما معنويا).',
  }
}

const rlc: Fn = (p, tm, q) => {
  const n = (v: number) => mid(v, q + 2), L = p.L / 1e3, C = p.C / 1e6, t = tm / 1e3, s = osc(p, tm), w0 = 1 / Math.sqrt(L * C), d = p.R / (2 * L), w = swing(w0, d, t, n), l = `${ex(p.L)}\\times10^{-3}`, c = `${ex(p.C)}\\times10^{-6}`, E0 = 0.5 * C * p.E ** 2
  return {
    eqs: [
      { t: 'قانون جمع التوترات', s: p.R ? 'u_L+u_R+u_C=0' : 'u_L+u_C=0' },
      { t: 'المعادلة التفاضلية', s: p.R ? '\\frac{d^2u_C}{dt^2}+\\frac{R}{L}\\,\\frac{du_C}{dt}+\\frac{1}{LC}\\,u_C=0' : '\\frac{d^2u_C}{dt^2}+\\frac{1}{LC}\\,u_C=0' },
      { t: 'النبض والدور الذاتي', s: '\\omega_0=\\frac{1}{\\sqrt{LC}}\\quad T_0=2\\pi\\sqrt{LC}' },
      { t: `الحل (نظام ${REG[w.kind]})`, s: `u_C(t)=E\\,${w.fx}` },
      ...(p.R ? [{ t: 'التخامد والمقاومة الحرجة', s: '\\delta=\\frac{R}{2L}\\quad R_c=2\\sqrt{\\frac{L}{C}}' }] : []),
      { t: 'التيار والطاقة', s: 'i=C\\,\\frac{du_C}{dt}\\quad E=\\tfrac12 C\\,u_C^2+\\tfrac12 L\\,i^2' },
    ],
    steps: [
      { t: 'النبض الذاتي', f: '\\omega_0=\\frac{1}{\\sqrt{LC}}', n: `\\frac{1}{\\sqrt{${l}\\times${c}}}`, v: w0, u: 'rad/s' },
      { t: 'الدور الذاتي', f: 'T_0=2\\pi\\sqrt{LC}', n: `2\\pi\\times\\sqrt{${l}\\times${c}}`, v: s.T0, u: 's', to: [1e3, 'ms'], key: 'T_0' },
      { t: 'المقاومة الحرجة', f: 'R_c=2\\sqrt{\\frac{L}{C}}', n: `2\\times\\sqrt{\\frac{${l}}{${c}}}`, v: s.Rc, u: '\\Omega', key: 'R_c' },
      ...(p.R ? [{ t: 'معامل التخامد', f: '\\delta=\\frac{R}{2L}', n: `\\frac{${ex(p.R)}}{2\\times${l}}`, v: d, u: 's^{-1}' }] : []),
      ...(w.kind === 1 ? [{ t: 'شبه الدور', f: 'T=\\frac{2\\pi}{\\sqrt{\\omega_0^2-\\delta^2}}', n: `\\frac{2\\pi}{\\sqrt{${pw(n(w0))}-${pw(n(d))}}}`, v: (2 * Math.PI) / w.w, u: 's', to: [1e3, 'ms'] as [number, string] }] : []),
      ...roots(w, d, w0, n),
      { t: 'توتر المكثفة الآن', f: `u_C=E\\,${w.fx}`, n: `${ex(p.E)}\\times ${w.x}`, v: s.uC, u: 'V', key: 'u_C(t)', ref: p.E },
      { t: 'شدة التيار الآن', f: `i=C\\,E\\left(${w.fv}\\right)`, n: `${c}\\times${ex(p.E)}\\times\\left(${w.v}\\right)`, v: s.i, u: 'A', to: [1e3, 'mA'], ref: C * p.E * w0 },
      { t: 'طاقة المكثفة', f: 'E_C=\\tfrac12 C\\,u_C^2', n: `0,5\\times${c}\\times${pw(n(s.uC))}`, v: s.WC, u: 'J', to: [1e3, 'mJ'] },
      { t: 'طاقة الوشيعة', f: 'E_L=\\tfrac12 L\\,i^2', n: `0,5\\times${l}\\times${pw(n(s.i))}`, v: s.WL, u: 'J', to: [1e3, 'mJ'] },
      { t: 'الطاقة الكلية', f: 'E=E_C+E_L', n: `${n(s.WC)}+${n(s.WL)}`, v: s.WC + s.WL, u: 'J', to: [1e3, 'mJ'], key: 'E' },
    ],
    checks: [
      p.R ? { t: 'الطاقة الضائعة بفعل جول: القدرة', a: ['\\Delta E/\\Delta t', slope((u) => { const y = osc(p, u * 1e3); return y.WC + y.WL }, t, s.T0 * 1e-5)], b: ['-R\\,i^2', -p.R * s.i ** 2], u: 'W', ref: (E0 / s.T0) * 0.2 } : { t: 'انحفاظ الطاقة', a: ['E_C+E_L', s.WC + s.WL], b: ['\\tfrac12 C\\,E^2', E0], u: 'J' },
      { t: 'قانون جمع التوترات', a: ['L\\,\\frac{\\Delta i}{\\Delta t}', L * slope((u) => osc(p, u * 1e3).i, t, s.T0 * 1e-5)], b: [p.R ? '-(R\\,i+u_C)' : '-u_C', -(p.R * s.i + s.uC)], u: 'V', ref: p.E * 0.05 },
    ],
    how: EXACT,
  }
}

/** المعادلة التي تلخص كل محاكاة */
export const MAIN: Record<string, string> = {
  kinetics: 'x=x_{max}\\left(1-e^{-kt}\\right)', satellite: 'T=2\\pi\\sqrt{\\frac{r^3}{GM}}', fall: 'm\\frac{dv}{dt}=P-\\Pi-kv', projectile: 'z=-\\frac{g\\,x^2}{2v_0^2\\cos^2\\alpha}+x\\tan\\alpha+h', incline: 'a=\\frac{mg\\sin\\alpha+F\\cos\\beta-f}{m}',
  rc: 'u_C=E\\left(1-e^{-t/RC}\\right)', rl: 'i=\\frac{E}{R+r}\\left(1-e^{-t/\\tau}\\right)', titration: 'C_aV_a=C_bV_E', nucleus: 'E_l=\\Delta m\\cdot c^2', decay: 'N=N_0\\,e^{-\\lambda t}', fission: 'N_g=k^{\\,g}', ester: 'K=\\frac{x_f^2}{(n_A-x_f)(n_B-x_f)}',
  pile: 'Q=I\\,\\Delta t=2xF', bohr: '\\lambda=\\frac{hc}{|\\Delta E|}', spring: 'T_0=2\\pi\\sqrt{\\frac{m}{k}}', pendulum: 'T_0=2\\pi\\sqrt{\\frac{\\ell}{g}}', rlc: 'T_0=2\\pi\\sqrt{LC}',
}
export const CALC: Record<string, Fn> = { kinetics, satellite, fall, projectile, incline, rc, rl, titration, nucleus, decay, fission, ester, pile, bohr, spring, pendulum, rlc }
/** الفرق النسبي بين طريقتين، بالنسبة المئوية */
export const gap = (c: Check) => (100 * Math.abs(c.a[1] - c.b[1])) / Math.max(Math.abs(c.a[1]), Math.abs(c.b[1]), c.ref ?? 0, 1e-300)
