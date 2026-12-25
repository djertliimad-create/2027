const SUP: Record<string, string> = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }
/** عدد الأرقام المعنوية الذي اختاره التلميذ في المخبر */
export const digits = { n: 3 }
/** عدد بأرقام معنوية، بالفاصلة العشرية وقوى العشرة كما في الكتاب المدرسي */
export function fmt(v: number, s?: number): string {
  const sig = s === undefined || s > 3 ? Math.max(s ?? 0, digits.n) : s
  v = +v.toPrecision(12)
  if (!isFinite(v)) return '∞'
  if (Math.abs(v) < 1e-30) return '0'
  const a = Math.abs(v)
  if (a >= 1e5 || a < 1e-3) {
    const [m, e] = v.toExponential(sig - 1).split('e')
    return `${m.replace('.', ',').replace('-', '−')}×10${[...String(+e)].map((c) => SUP[c]).join('')}`
  }
  const d = Math.max(0, sig - 1 - Math.floor(Math.log10(a)))
  return v.toFixed(d).replace('.', ',').replace('-', '−')
}
/** الـ pH: رقمان بعد الفاصلة، أو أكثر حسب الدقة المختارة */
export const fmtPH = (v: number) => v.toFixed(Math.max(2, digits.n - 1)).replace('.', ',')
/** يحذف بقايا الحساب العشري: قيمة مهملة أمام المرجع تصبح صفرا */
export const nz = (v: number, ref: number) => (Math.abs(v) < Math.abs(ref) * 1e-9 ? 0 : v)
/** قيمة حقل الإدخال: كما كُتبت، حتى 6 أرقام */
export const full = (v: number) => (v !== 0 && (Math.abs(v) >= 1e6 || Math.abs(v) < 1e-3) ? short(v) : String(+v.toPrecision(6)).replace('.', ',').replace('-', '−'))
/** قيمة وسم على محور أو مزلاج: بلا أصفار زائدة */
export function short(v: number): string {
  if (Math.abs(v) < 1e-12) return '0'
  const a = Math.abs(v)
  if (a >= 1e5 || a < 1e-3) return fmt(v, 2).replace(',0×', '×')
  return String(+v.toPrecision(4)).replace('.', ',').replace('-', '−')
}
export function ticks(min: number, max: number, n = 5): number[] {
  const span = max - min || 1, raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 2.5, 5, 10].map((s) => s * p).find((s) => s >= raw * 0.999)!
  const out: number[] = []
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-6 ? 0 : v)
  return out
}
