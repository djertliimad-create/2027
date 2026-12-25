/** أدوات الحساب: آلة حاسبة تقرأ الكتابة العادية، ومحول وحدات، وكتل مولية، وثوابت */
import { fmt } from './format'

export interface Const { k: string; tex: string; name: string; use: number; exact: number; unit: string; note?: string }
/** use: القيمة المستعملة في التمارين. exact: القيمة المرجعية (CODATA 2022، والنظام الدولي 2019) */
export const CONSTS: Const[] = [
  { k: 'c', tex: 'c', name: 'سرعة الضوء في الفراغ', use: 3e8, exact: 299792458, unit: 'm/s' },
  { k: 'G', tex: 'G', name: 'ثابت الجذب العام', use: 6.67e-11, exact: 6.6743e-11, unit: 'N*m^2/kg^2' },
  { k: 'g', tex: 'g', name: 'شدة الجاذبية على سطح الأرض', use: 9.8, exact: 9.80665, unit: 'm/s^2', note: 'تأخذ التمارين غالبا $9,8$ أو $10$' },
  { k: 'NA', tex: 'N_A', name: 'ثابت أفوغادرو', use: 6.02e23, exact: 6.02214076e23, unit: 'mol^{-1}' },
  { k: 'F', tex: 'F', name: 'ثابت فاراداي', use: 96500, exact: 96485.33, unit: 'C/mol' },
  { k: 'R', tex: 'R', name: 'ثابت الغازات المثالية', use: 8.314, exact: 8.314463, unit: 'J/(mol*K)' },
  { k: 'VM', tex: 'V_M', name: 'الحجم المولي في الشروط النظامية', use: 22.4, exact: 22.41397, unit: 'L/mol', note: '$0\\,{}^\\circ\\mathrm C$ و $1\\,\\mathrm{atm}$' },
  { k: 'qe', tex: 'e', name: 'الشحنة العنصرية', use: 1.6e-19, exact: 1.602176634e-19, unit: 'C' },
  { k: 'h', tex: 'h', name: 'ثابت بلانك', use: 6.62e-34, exact: 6.62607015e-34, unit: 'J*s' },
  { k: 'u', tex: 'u', name: 'وحدة الكتل الذرية', use: 1.66e-27, exact: 1.660539e-27, unit: 'kg', note: '$1\\,\\mathrm u=931,5\\,\\mathrm{MeV}/c^2$' },
  { k: 'mp', tex: 'm_p', name: 'كتلة البروتون', use: 1.67262e-27, exact: 1.672622e-27, unit: 'kg', note: '$1,00728\\,\\mathrm u$' },
  { k: 'mn', tex: 'm_n', name: 'كتلة النترون', use: 1.67493e-27, exact: 1.674928e-27, unit: 'kg', note: '$1,00866\\,\\mathrm u$' },
  { k: 'me', tex: 'm_e', name: 'كتلة الإلكترون', use: 9.11e-31, exact: 9.109384e-31, unit: 'kg', note: '$0,00055\\,\\mathrm u$' },
]
const FN: Record<string, (x: number, deg: boolean) => number> = {
  sin: (x, d) => Math.sin(d ? (x * Math.PI) / 180 : x), cos: (x, d) => Math.cos(d ? (x * Math.PI) / 180 : x), tan: (x, d) => Math.tan(d ? (x * Math.PI) / 180 : x),
  asin: (x, d) => Math.asin(x) * (d ? 180 / Math.PI : 1), acos: (x, d) => Math.acos(x) * (d ? 180 / Math.PI : 1), atan: (x, d) => Math.atan(x) * (d ? 180 / Math.PI : 1),
  ln: (x) => Math.log(x), log: (x) => Math.log10(x), exp: (x) => Math.exp(x), sqrt: (x) => Math.sqrt(x), abs: (x) => Math.abs(x),
}
export class CalcError extends Error { constructor(m: string, public at: number) { super(m) } }
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', AR = '٠١٢٣٤٥٦٧٨٩'
/** يحسب ما يكتبه التلميذ: 6,67*10^-11*5,97*10^24/(6,4*10^6)^2 ، sqrt(2) ، sin(30) ، ln2/5730 ، NA. الزوايا بالدرجة أو بالراديان */
export function calc(src: string, o: { deg?: boolean; ans?: number } = {}): number {
  const s = src.replace(/[٠-٩]/g, (c) => String(AR.indexOf(c))).replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^(${[...m].map((c) => (c === '⁻' ? '-' : SUP.indexOf(c))).join('')})`).replace(/[×·∙]/g, '*').replace(/[÷:]/g, '/').replace(/[−–]/g, '-').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/٫/g, ','); let i = 0
  const ws = () => { while (/\s/.test(s[i] ?? '')) i++ }, fail = (m: string): never => { throw new CalcError(m, i) }
  const eat = (c: string) => { ws(); if (s[i] === c) { i++; return true } return false }
  const start = () => { ws(); return i < s.length && /[\d.,(a-zA-Z]/.test(s[i]) }
  function atom(): number {
    ws(); const t = s.slice(i), n = /^(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?/.exec(t)
    if (n) { i += n[0].length; return +n[0].replace(',', '.') }
    if (eat('(')) { const v = sum(); if (!eat(')')) fail('قوس لم يُغلق'); return v }
    const w = /^[a-zA-Z]+/.exec(t)?.[0]; if (!w) return fail(t ? `رمز غير مفهوم: ${t[0]}` : 'العبارة ناقصة')
    const f = Object.keys(FN).filter((k) => w.toLowerCase().startsWith(k)).sort((a, b) => b.length - a.length)[0]
    if (f) { i += f.length; let p = 1; if (/^\^\(?-1\)?/.test(s.slice(i)) && ['sin', 'cos', 'tan'].includes(f)) { i += /^\^\(?-1\)?/.exec(s.slice(i))![0].length; return FN['a' + f](arg(), !!o.deg) } if (/^\^\d/.test(s.slice(i))) { p = +s[i + 1]; i += 2 } return FN[f](arg(), !!o.deg) ** p }
    if (/^ans/i.test(w)) { i += 3; return o.ans ?? fail('لا توجد نتيجة سابقة') }
    if (/^pi/i.test(w)) { i += 2; return Math.PI }
    const k = CONSTS.map((c) => c.k).filter((x) => w.startsWith(x)).sort((a, b) => b.length - a.length)[0]
    if (w[0] === 'e' && !k) { i++; return Math.E }
    if (k) { i += k.length; return CONSTS.find((c) => c.k === k)!.use }
    return fail(`رمز غير معروف: ${w}`)
  }
  const arg = (): number => { ws(); if (s[i] === '(') return atom(); let v = atom(); while (eat('^')) v **= expo(); return v }
  const expo = (): number => { ws(); return eat('-') ? -pow() : eat('+') ? pow() : pow() }
  function pow(): number { const v = atom(); if (eat('^')) return v ** expo(); return v }
  function unary(): number { return eat('-') ? -unary() : eat('+') ? unary() : pow() }
  function prod(): number { let v = unary(); for (;;) { if (eat('*')) v *= unary(); else if (eat('/')) v /= unary(); else if (start()) v *= pow(); else return v } }
  function sum(): number { let v = prod(); for (;;) { if (eat('+')) v += prod(); else if (eat('-')) v -= prod(); else return v } }
  ws(); if (!s.trim()) fail('اكتب عبارة لحسابها')
  const v = sum(); ws(); if (i < s.length) fail(s[i] === ')' ? 'قوس زائد' : `رمز غير مفهوم: ${s[i]}`)
  if (Number.isNaN(v)) fail('القيمة خارج مجال التعريف'); if (!Number.isFinite(v)) fail('قسمة على صفر أو عدد كبير جدا')
  return v
}
/** النتيجة بعدد أرقام معنوية، وكتابتها العلمية */
export const sci = (v: number, n: number) => { if (!v) return '0'; const [m, e] = v.toExponential(n - 1).split('e'); return `${m.replace('.', ',').replace('-', '−')}×10${[...String(+e)].map((c) => (c === '-' ? '⁻' : SUP[+c])).join('')}` }
export const sig = (v: number, n: number) => { const a = Math.abs(v); if (!v) return '0'; if (a >= 1e6 || a < 1e-3) return sci(v, n); const d = Math.max(0, n - 1 - Math.floor(Math.log10(+a.toPrecision(n)))); return (+v.toPrecision(n)).toFixed(d).replace('.', ',').replace('-', '−') }

/** 1,60000×10⁻¹³ تصبح 1,6×10⁻¹³ */
export const trim = (s: string) => (s.includes(',') ? s.replace(/,?0+(?=×|$)/, '') : s)
export interface Dim { name: string; /** المعامل نحو الوحدة الدولية، ثم إزاحة إن وُجدت */ units: [string, number, number?][]; note?: string }
const eV = 1.6e-19
export const DIMS: Dim[] = [
  { name: 'الطاقة', units: [['J', 1], ['kJ', 1e3], ['MeV', eV * 1e6], ['eV', eV], ['kWh', 3.6e6], ['u*c^2', 931.5 * eV * 1e6]], note: 'بالقيم المستعملة في التمارين: $1\\,\\mathrm{eV}=1,6\\times10^{-19}\\,\\mathrm J$، والكتلة $1\\,\\mathrm u$ تكافئ $931,5\\,\\mathrm{MeV}$.' },
  { name: 'الكتلة', units: [['kg', 1], ['g', 1e-3], ['mg', 1e-6], ['t', 1e3], ['u', 1.66e-27]] },
  { name: 'الطول', units: [['m', 1], ['km', 1e3], ['cm', 1e-2], ['mm', 1e-3], ['\\mu m', 1e-6], ['nm', 1e-9], ['fm', 1e-15]] },
  { name: 'الزمن', units: [['s', 1], ['ms', 1e-3], ['min', 60], ['h', 3600], ['jour', 86400], ['an', 365.25 * 86400]], note: '$1\\,\\mathrm{an}=365,25$ يوما. بعض التمارين تأخذ $365$ يوما.' },
  { name: 'الحجم', units: [['m^3', 1], ['L', 1e-3], ['mL', 1e-6], ['cm^3', 1e-6]] },
  { name: 'السرعة', units: [['m/s', 1], ['km/h', 1 / 3.6], ['km/s', 1e3]] },
  { name: 'التركيز', units: [['mol/L', 1e3], ['mmol/L', 1], ['mol/m^3', 1]] },
  { name: 'الضغط', units: [['Pa', 1], ['hPa', 100], ['bar', 1e5], ['atm', 101325]] },
  { name: 'الحرارة', units: [['K', 1], ['{}^\\circ C', 1, 273.15]], note: 'بعض التمارين تأخذ $273$ بدل $273,15$.' },
  { name: 'الزاوية', units: [['rad', 1], ['{}^\\circ', Math.PI / 180], ['tr', 2 * Math.PI]] },
  { name: 'السعة', units: [['F', 1], ['mF', 1e-3], ['\\mu F', 1e-6], ['nF', 1e-9], ['pF', 1e-12]] },
  { name: 'الذاتية', units: [['H', 1], ['mH', 1e-3], ['\\mu H', 1e-6]] },
  { name: 'الشحنة', units: [['C', 1], ['mC', 1e-3], ['\\mu C', 1e-6], ['mA*h', 3.6]] },
  { name: 'النشاط', units: [['Bq', 1], ['kBq', 1e3], ['MBq', 1e6], ['Ci', 3.7e10]] },
  { name: 'الناقلية النوعية', units: [['S/m', 1], ['mS/m', 1e-3], ['mS/cm', 0.1]] },
]
export const convert = (d: Dim, v: number, from: number, to: number) => { const [, a, b = 0] = d.units[from], [, c, e = 0] = d.units[to]; return ((v * a + b) - e) / c }

/** كتل مولية بـ g/mol كما في التمارين */
export const ATOMS: Record<string, number> = { H: 1, He: 4, Li: 6.9, Be: 9, B: 10.8, C: 12, N: 14, O: 16, F: 19, Ne: 20.2, Na: 23, Mg: 24.3, Al: 27, Si: 28.1, P: 31, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40, Ti: 47.9, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 58.7, Cu: 63.5, Zn: 65.4, Br: 80, Ag: 108, Sn: 118.7, I: 127, Ba: 137, Pt: 195, Au: 197, Hg: 200.6, Pb: 207, U: 238 }
/** C6H8O6، Ca(OH)2، CuSO4.5H2O، CH3COO- : عدد كل ذرة، ثم الكتلة المولية */
export function molar(src: string): { M: number; atoms: [string, number][] } | string {
  const s = src.replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))).replace(/\s|_|\{|\}/g, '').replace(/\[|\]/g, '').replace(/\^?\d*[+-]$/, '').replace(/[·*]/g, '.')
  if (!s) return 'اكتب صيغة، مثل C6H8O6'
  const all = new Map<string, number>()
  for (const part of s.split('.')) {
    const k = /^\d+/.exec(part)?.[0] ?? '', t = part.slice(k.length), st: Map<string, number>[] = [new Map()]; let i = 0
    const n = () => { const m = /^\d+/.exec(t.slice(i)); if (m) i += m[0].length; return m ? +m[0] : 1 }
    while (i < t.length) {
      if (t[i] === '(') { st.push(new Map()); i++; continue }
      if (t[i] === ')') { if (st.length < 2) return 'قوس زائد'; i++; const c = n(), g = st.pop()!; g.forEach((v, a) => st.at(-1)!.set(a, (st.at(-1)!.get(a) ?? 0) + v * c)); continue }
      const a = /^[A-Z][a-z]?/.exec(t.slice(i))?.[0], b = a && (ATOMS[a] ? a : ATOMS[a[0]] ? a[0] : ''); if (!b) return a ? `العنصر ${a} غير موجود في الجدول` : `اكتب رموز العناصر بحرف كبير: ${t.slice(i, i + 2)}`
      i += b.length; st.at(-1)!.set(b, (st.at(-1)!.get(b) ?? 0) + n())
    }
    if (st.length > 1) return 'قوس لم يُغلق'
    st[0].forEach((v, a) => all.set(a, (all.get(a) ?? 0) + v * (+k || 1)))
  }
  const atoms = [...all]; return atoms.length ? { M: +atoms.reduce((x, [a, v]) => x + ATOMS[a] * v, 0).toFixed(2), atoms } : 'اكتب صيغة، مثل C6H8O6'
}
export const atomsTex = (xs: [string, number][]) => xs.map(([a, n]) => `${n === 1 ? '' : `${n}\\times`}${fmt(ATOMS[a], ATOMS[a] % 1 ? 3 : ATOMS[a] >= 100 ? 3 : 2).replace(/,0+$/, '')}`).join('+')
/** الناقلية النوعية المولية للشوارد عند 25 درجة، بـ mS·m²/mol */
export const LAMBDA: [string, number][] = [['H_3O^+', 35], ['OH^-', 19.9], ['Na^+', 5], ['K^+', 7.35], ['NH_4^+', 7.34], ['Ca^{2+}', 11.9], ['Zn^{2+}', 10.6], ['Cl^-', 7.63], ['I^-', 7.68], ['NO_3^-', 7.14], ['SO_4^{2-}', 16], ['CH_3COO^-', 4.09], ['HCOO^-', 5.46]]
export const PKA: [string, string, number][] = [['HNO_2', 'NO_2^-', 3.3], ['HCOOH', 'HCOO^-', 3.8], ['C_6H_5COOH', 'C_6H_5COO^-', 4.2], ['CH_3COOH', 'CH_3COO^-', 4.8], ['NH_4^+', 'NH_3', 9.2]]
export const DYES: [string, string, string, string][] = [['الهيليانتين', '3,1 – 4,4', 'أحمر', 'أصفر'], ['أزرق البروموتيمول', '6,0 – 7,6', 'أصفر', 'أزرق'], ['الفينول فتالين', '8,2 – 10', 'عديم اللون', 'وردي']]
