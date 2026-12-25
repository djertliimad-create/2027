const AR = /[\u0600-\u06ff]/
/** مقطع لاتيني أو رقمي كامل (قيمة مع وحدتها، صيغة…) داخل جملة عربية */
const RUN = /[\p{Script=Latin}\p{Script=Greek}\p{N}√∞−](?:[^\u0600-\u06ff\n]*[\p{Script=Latin}\p{Script=Greek}\p{N}%°½⁺⁻ΩµΔ)])?[⁺⁻]*/gu
/** يعزل المقاطع اللاتينية حتى لا ينقلب ترتيبها: «25 °C» و«e⁻» تبقى كما كُتبت. */
export function bidi(s: string, force = false): string {
  if (!force && !AR.test(s)) return s
  return s.replace(RUN, (m) => {
    // قوس إغلاق بلا فتح يعود إلى الجملة العربية
    const extra = m.endsWith(')') && !m.includes('(') ? 1 : 0, x = extra ? m.slice(0, -1).trimEnd() : m
    return `\u2066${x}\u2069${m.slice(x.length)}`
  })
}
/** للنصوص داخل الرسوم (اتجاهها من اليسار): الجملة العربية كاملة من اليمين */
export const bidiLine = (s: string) => (AR.test(s) ? `\u2067${bidi(s)}\u2069` : s)
export const isArabic = (s: string) => AR.test(s)
