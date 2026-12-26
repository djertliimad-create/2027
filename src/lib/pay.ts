/** الاشتراك بالمال: العروض وطريقة الدفع. القيم يكتبها صاحب التطبيق في صفحة #admin، ويستعمل هذا الملف التطبيق والخادم معا */
export interface Plan { t: string; days: number; /** بالدينار. 0: لم يُحدد بعد */ price: number }
export interface Pay { plans: Plan[]; /** صاحب الحساب كما يظهر عند الدفع */ name: string; /** 20 رقما، لتطبيق بريدي موب */ rip: string; ccp: string; /** رابط أو رقم لمن عنده سؤال */ contact: string; note: string }
/** حالة الطلب: 0 ينتظر، 1 مقبول، 2 مرفوض */
export interface Order { id: string; plan: string; days: number; price: number; way: Way; ref: string; state: 0 | 1 | 2; at: number }
export type Way = 'rip' | 'ccp'
export const WAYS: Record<Way, string> = { rip: 'بريدي موب (BaridiMob)', ccp: 'حوالة إلى الحساب البريدي (CCP)' }
export const PAY: Pay = { plans: [{ t: 'شهر', days: 30, price: 0 }, { t: '3 أشهر', days: 90, price: 0 }, { t: 'السنة الدراسية', days: 300, price: 0 }], name: '', rip: '', ccp: '', contact: '', note: '' }

const DIGITS = '٠١٢٣٤٥٦٧٨٩', latin = (s: string) => s.replace(/[٠-٩]/g, (c) => String(DIGITS.indexOf(c)))
const line = (v: unknown, max: number) => latin(String(v ?? '')).replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max)
const whole = (v: unknown, min: number, max: number) => { const n = Math.round(Number(latin(String(v ?? '')).replace(/[\s\u00a0\u202f]/g, ''))); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min }
/** يقبل الأشكال المعروفة فقط، ويحذف الفراغات من أرقام الحسابات */
export function tidyPay(v: unknown): Pay {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<Record<keyof Pay, unknown>>
  const plans = (Array.isArray(o.plans) ? o.plans : PAY.plans).slice(0, 4).filter((p) => p && typeof p === 'object').map((p) => ({ t: line(p.t, 40).replace(/\n/g, ' '), days: whole(p.days, 1, 400), price: whole(p.price, 0, 1_000_000) })).filter((p) => p.t)
  return { plans: plans.length ? plans : PAY.plans, name: line(o.name, 60).replace(/\n/g, ' '), rip: line(o.rip, 40).replace(/\D/g, ''), ccp: line(o.ccp, 40).replace(/\n/g, ' '), contact: line(o.contact, 160).replace(/\s/g, ' '), note: line(o.note, 600) }
}
/** أخطاء الكتابة التي تضيع المال: رقم حساب ناقص، أو رابط غير آمن */
export const badPay = (p: Pay) => (p.rip && p.rip.length !== 20 ? 'rip' : p.ccp && p.ccp.replace(/\D/g, '').length < 5 ? 'ccp' : /^[a-z]+:/i.test(p.contact) && !/^https:\/\/[^\s"'<>]+$/i.test(p.contact) ? 'contact' : null)
export const ways = (p: Pay) => (['rip', 'ccp'] as const).filter((w) => p[w])
/** هل يستطيع التلميذ أن يدفع الآن؟ */
export const selling = (p: Pay) => ways(p).length > 0 && p.plans.some((x) => x.price > 0)
/** رقم العملية كما في الوصل: حروف لاتينية وأرقام فقط، حتى لا يُستعمل الوصل مرتين بكتابتين مختلفتين */
export const cleanRef = (v: unknown) => { const s = latin(String(v ?? '')).toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 40); return s.length >= 4 && /\d{3}/.test(s) ? s : null }
export const dzd = (n: number) => `${String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f')} دج`
/** 007 99999 0012345678 90 */
export const spaced = (rip: string) => rip.replace(/^(\d{3})(\d{5})(\d{10})(\d{2})$/, '$1 $2 $3 $4')
