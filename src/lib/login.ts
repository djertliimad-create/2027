/** المعرّف: بريد إلكتروني أو رقم هاتف. الشكل الموحد نفسه في المتصفح والخادم */
export type Login = { kind: 'email' | 'phone'; login: string }
const latin = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
export function parseLogin(raw: string): Login | null {
  const s = latin(raw.trim().replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ''))
  if (s.includes('@')) { const e = s.toLowerCase(); return e.length <= 120 && /^[^\s@,;:<>"]+@[^\s@.]+(\.[^\s@.]+)+$/.test(e) ? { kind: 'email', login: e } : null }
  let p = s.replace(/[\s().\-/]/g, '').replace(/^00/, '+')
  if (/^0[5-7]\d{8}$/.test(p)) p = '+213' + p.slice(1)
  else if (/^213[5-7]\d{8}$/.test(p)) p = '+' + p
  else if (/^\+2130[5-7]\d{8}$/.test(p)) p = '+213' + p.slice(5)
  if (p.startsWith('+213') && !/^\+213[5-7]\d{8}$/.test(p)) return null
  return /^\+[1-9]\d{7,14}$/.test(p) ? { kind: 'phone', login: p } : null
}
const enc = (s: string) => new TextEncoder().encode(s)
export const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, '0')).join('')
/** كلمة السر لا تغادر الجهاز: نرسل مفتاحا مشتقا منها ببطء متعمد (PBKDF2، 600 ألف دورة)، والخادم يضيف ملحا ويجزّئه من جديد */
export async function stretch(login: string, password: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', enc(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc('majal:' + login), iterations: 600_000 }, k, 256))
}
export function weakPassword(pw: string, login = ''): string | null {
  if (pw.length < 8) return 'كلمة السر قصيرة: 8 أحرف أو أكثر.'
  if (/^(.)\1+$/.test(pw) || '01234567890123456789'.includes(pw) || '98765432109876543210'.includes(pw)) return 'كلمة السر سهلة جدا. أضف حروفا وأرقاما مختلفة.'
  const l = parseLogin(login)?.login
  if (l && (pw === l || pw === l.split('@')[0] || l.endsWith(pw.replace(/^0/, '')))) return 'لا تستعمل بريدك أو رقمك كلمة سر.'
  return null
}
