/** كتابة الأعداد في الحلول المحسوبة، وشكل خطوة الحساب والتحقق. تستعملها المخابر والأوراق الحية */

export interface Eq { t: string; s: string }
/** f: الصيغة بالحروف، n: التعويض بالأرقام، v: القيمة بالوحدة u، to: تحويل للعرض، key: نتيجة رئيسية، ref: رتبة المقدار حين يمر من الصفر، int: عدد يُعدّ (بلا أصفار بعد الفاصلة) */
export interface Step { t: string; f: string; n?: string; v: number; u?: string; to?: [number, string]; key?: string; ref?: number; sig?: number; int?: true; /** قيمة تُقرأ من بيان */ read?: true }
/** نتيجة واحدة بطريقتين. why: سبب الفرق المنتظر حين تكون إحدى الطريقتين تقريبا */
export interface Check { t: string; a: [string, number]; b: [string, number]; u?: string; ref?: number; why?: string }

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
/** قيمة معطاة: تكتب كما هي بلا تقريب */
export const ex = (v: number) => String(+v.toPrecision(7)).replace('.', ',')
/** الفرق النسبي بين طريقتين، بالنسبة المئوية */
export const gap = (c: Check) => (100 * Math.abs(c.a[1] - c.b[1])) / Math.max(Math.abs(c.a[1]), Math.abs(c.b[1]), c.ref ?? 0, 1e-300)
